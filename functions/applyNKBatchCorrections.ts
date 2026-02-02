import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

/**
 * Wendet Batch-Korrektionen auf mehrere Einheiten an
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { statement_id, corrections } = await req.json();

    // Lade Ergebnisse
    const { data: results } = await supabase
      .from('operating_cost_tenant_results')
      .select('*')
      .eq('statement_id', statement_id);

    if (!results) {
      return Response.json({ error: 'No results found' }, { status: 404 });
    }

    // Wende Korrektionen an
    const updates = [];
    results.forEach(result => {
      let corrected = { ...result };

      corrections.forEach(correction => {
        const field = correction.field;
        const value = parseFloat(correction.value);

        switch (correction.operation) {
          case 'set':
            corrected[field] = value;
            break;
          case 'add':
            corrected[field] = (corrected[field] || 0) + value;
            break;
          case 'multiply':
            corrected[field] = (corrected[field] || 0) * value;
            break;
          case 'percentage':
            corrected[field] = (corrected[field] || 0) * (1 + value / 100);
            break;
        }
      });

      // Berechne Ergebnis neu
      corrected.result = corrected.total_costs - corrected.total_prepayments;

      updates.push(corrected);
    });

    // Speichere aktualisierte Ergebnisse
    for (const update of updates) {
      await supabase
        .from('operating_cost_tenant_results')
        .update({
          total_prepayments: update.total_prepayments,
          heating_reading: update.heating_reading,
          direct_costs: update.direct_costs,
          result: update.result,
          vacancy_days: update.vacancy_days
        })
        .eq('id', update.id);
    }

    // Aktualisiere Abrechnung-Summen
    const newTotalCosts = updates.reduce((sum, r) => sum + r.total_costs, 0);
    const newTotalPrepayments = updates.reduce((sum, r) => sum + r.total_prepayments, 0);
    const newTotalResult = newTotalCosts - newTotalPrepayments;

    await supabase
      .from('operating_cost_statements')
      .update({
        total_costs: newTotalCosts,
        total_prepayments: newTotalPrepayments,
        total_result: newTotalResult
      })
      .eq('id', statement_id);

    return Response.json({
      success: true,
      units_affected: updates.length,
      corrections_applied: corrections.length
    });

  } catch (error) {
    console.error('Batch correction error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});