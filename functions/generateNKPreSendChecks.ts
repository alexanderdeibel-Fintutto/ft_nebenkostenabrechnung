import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

/**
 * Sanity-Checks vor NK-Abrechnung Versand
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { statement_id } = await req.json();

    const { data: statement } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    const { data: results } = await supabase
      .from('operating_cost_tenant_results')
      .select('*')
      .eq('statement_id', statement_id);

    const issues = [];
    const warnings = [];

    // 1. Check: Keine Ergebnisse
    if (!results || results.length === 0) {
      issues.push('Keine Mieter-Ergebnisse vorhanden');
    }

    // 2. Check: Summen stimmen überein
    const calculatedTotal = results?.reduce((s, r) => s + r.total_costs, 0) || 0;
    if (Math.abs(calculatedTotal - (statement.total_costs || 0)) > 1) {
      issues.push('Summen stimmen nicht überein (möglicherweise Rundungsfehler)');
    }

    // 3. Check: Alle Mieter haben positive oder null Kosten
    results?.forEach(r => {
      if (r.total_costs < 0) {
        issues.push(`Negative Kosten für ${r.unit_id}`);
      }
    });

    // 4. Check: Extreme Abweichungen
    results?.forEach(r => {
      if (r.result > r.total_costs * 0.5) {
        warnings.push(`Hohe Nachzahlung für ${r.unit_id}: ${r.result.toFixed(2)} €`);
      }
      if (r.total_costs > statement.total_costs * 0.7) {
        warnings.push(`${r.unit_id} zahlt ${((r.total_costs / statement.total_costs) * 100).toFixed(0)}% der Gesamtkosten`);
      }
    });

    // 5. Check: Zeitraum vollständig
    if (!statement.period_start || !statement.period_end) {
      issues.push('Zeitraum nicht vollständig angegeben');
    }

    // 6. Check: Genehmigung erfolgt
    if (statement.status !== 'approved') {
      warnings.push('Abrechnung nicht durch Admin genehmigt');
    }

    const canSend = issues.length === 0;

    return Response.json({
      success: true,
      can_send: canSend,
      issues,
      warnings,
      ready_for_send: canSend && statement.status === 'approved'
    });

  } catch (error) {
    console.error('Pre-send check error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});