import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Erkennt Anomalien in NK-Abrechnung und flaggt verdächtige Ergebnisse
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { statement_id, tenant_results } = await req.json();

    const anomalies = [];
    const warnings = [];

    // 1. Prüfe Kostenverteilung: Eine Einheit sollte nicht >60% zahlen
    tenant_results.forEach(result => {
      const percentage = result.total_costs > 0 ? (result.total_costs / result.statement_total) * 100 : 0;
      if (percentage > 60) {
        anomalies.push({
          type: 'HIGH_PERCENTAGE',
          severity: 'warning',
          message: `Einheit ${result.unit_id} zahlt ${percentage.toFixed(1)}% der Gesamtkosten`,
          unit_id: result.unit_id,
          percentage
        });
      }
    });

    // 2. Prüfe Nachzahlungen: >30% Nachzahlung ist ungewöhnlich
    tenant_results.forEach(result => {
      if (result.result > 0) {
        const percentage = (result.result / result.total_costs) * 100;
        if (percentage > 30) {
          warnings.push({
            type: 'HIGH_REFUND',
            message: `Hohe Nachzahlung für Einheit ${result.unit_id}: ${result.result.toFixed(2)} €`,
            unit_id: result.unit_id,
            amount: result.result
          });
        }
      }
    });

    // 3. Prüfe Heizkosten-Anomalien (extrem niedrige Stände)
    const heatingValues = tenant_results
      .filter(r => r.cost_details?.Heizung)
      .map(r => r.cost_details.Heizung.consumption || 0);
    
    if (heatingValues.length > 0) {
      const avgHeating = heatingValues.reduce((a, b) => a + b, 0) / heatingValues.length;
      heatingValues.forEach((val, idx) => {
        if (val > 0 && val < avgHeating * 0.3) {
          anomalies.push({
            type: 'LOW_HEATING',
            severity: 'info',
            message: `Ungewöhnlich niedrige Heiznutzung`,
            value: val
          });
        }
      });
    }

    // 4. Prüfe auf fehlende Daten
    tenant_results.forEach(result => {
      if (!result.total_costs || result.total_costs === 0) {
        anomalies.push({
          type: 'MISSING_DATA',
          severity: 'error',
          message: `Keine Kosten für Einheit ${result.unit_id}`,
          unit_id: result.unit_id
        });
      }
    });

    // Berechne Qualitätsscore
    const qualityScore = Math.max(0, 100 - (anomalies.length * 10 + warnings.length * 3));

    return Response.json({
      success: true,
      anomalies,
      warnings,
      quality_score: qualityScore,
      requires_review: anomalies.some(a => a.severity === 'error') || qualityScore < 70
    });

  } catch (error) {
    console.error('Anomaly detection error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});