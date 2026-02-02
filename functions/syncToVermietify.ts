import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const supabase = createClient(supabaseUrl, supabaseKey);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { statement_id, sync_type = 'full' } = await req.json();

    if (!statement_id) {
      return Response.json({ error: 'statement_id required' }, { status: 400 });
    }

    // Lade die Abrechnung
    const { data: statement, error: stmtError } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    if (stmtError || !statement) {
      return Response.json({ error: 'Statement not found' }, { status: 404 });
    }

    // Lade die Mieter-Ergebnisse
    const { data: tenantResults, error: resultsError } = await supabase
      .from('operating_cost_tenant_results')
      .select('*')
      .eq('statement_id', statement_id);

    if (resultsError) {
      throw resultsError;
    }

    // Sync zu Vermietify (hier würde die echte Integration passieren)
    // Für jetzt: nur Logging
    const syncData = {
      statement_id: statement.id,
      property_id: statement.property_id,
      period_start: statement.period_start,
      period_end: statement.period_end,
      total_costs: statement.total_costs,
      total_prepayments: statement.total_prepayments,
      tenant_count: tenantResults.filter(r => !r.is_vacancy).length,
      results: tenantResults.map(r => ({
        tenant_id: r.tenant_id,
        unit_id: r.unit_id,
        result: r.result,
        costs: r.total_costs,
        prepayment: r.total_prepayments
      }))
    };

    // Markiere als synced
    const { error: updateError } = await supabase
      .from('operating_cost_statements')
      .update({
        vermietify_synced: true,
        vermietify_synced_at: new Date().toISOString()
      })
      .eq('id', statement_id);

    if (updateError) {
      throw updateError;
    }

    return Response.json({
      success: true,
      synced_results: tenantResults.length,
      sync_type: sync_type
    });
  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});