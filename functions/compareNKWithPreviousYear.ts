import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

/**
 * Vergleicht aktuelle NK-Abrechnung mit Vorjahr
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { statement_id, property_id } = await req.json();

    // Lade aktuelle Abrechnung
    const { data: currentStatement } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    if (!currentStatement) {
      return Response.json({ error: 'Statement not found' }, { status: 404 });
    }

    // Finde Abrechnung vom Vorjahr
    const previousYear = new Date(currentStatement.period_start);
    previousYear.setFullYear(previousYear.getFullYear() - 1);

    const { data: previousStatements } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('property_id', property_id)
      .gte('period_start', new Date(previousYear.getFullYear(), 0, 1).toISOString())
      .lt('period_start', new Date(previousYear.getFullYear() + 1, 0, 1).toISOString())
      .limit(1);

    if (!previousStatements || previousStatements.length === 0) {
      return Response.json({
        success: true,
        comparison: null,
        message: 'Keine Vorjahresabrechnung vorhanden'
      });
    }

    const previousStatement = previousStatements[0];

    const changes = [
      {
        label: 'Gesamtkosten',
        old_value: previousStatement.total_costs || 0,
        new_value: currentStatement.total_costs || 0,
        percentage_change: previousStatement.total_costs > 0 
          ? ((currentStatement.total_costs - previousStatement.total_costs) / previousStatement.total_costs) * 100
          : 0
      },
      {
        label: 'Durchschn. Vorauszahlung',
        old_value: previousStatement.total_prepayments || 0,
        new_value: currentStatement.total_prepayments || 0,
        percentage_change: previousStatement.total_prepayments > 0
          ? ((currentStatement.total_prepayments - previousStatement.total_prepayments) / previousStatement.total_prepayments) * 100
          : 0
      },
      {
        label: 'Durchschn. Nachzahlung',
        old_value: previousStatement.total_result || 0,
        new_value: currentStatement.total_result || 0,
        percentage_change: previousStatement.total_result !== 0
          ? ((currentStatement.total_result - previousStatement.total_result) / Math.abs(previousStatement.total_result)) * 100
          : 0
      }
    ];

    return Response.json({
      success: true,
      comparison: {
        previous_year: previousStatement.accounting_year,
        current_year: currentStatement.accounting_year,
        changes
      }
    });

  } catch (error) {
    console.error('Comparison error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});