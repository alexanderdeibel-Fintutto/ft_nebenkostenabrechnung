import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

/**
 * Auto-Prefill von Objektdaten, Verträgen und Smart Defaults
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { property_id } = await req.json();

    // Lade Objektdaten
    const property = await base44.entities.Property.get(property_id);
    if (!property) {
      return Response.json({ error: 'Property not found' }, { status: 404 });
    }

    // Lade alle Einheiten
    const units = await base44.entities.Unit.filter({ property_id });
    const totalSqm = units.reduce((sum, u) => sum + (u.area || 0), 0);

    // Lade aktuelle Mietverträge
    const contracts = await base44.entities.LeaseContract.filter({
      property_id,
      status: 'active'
    });

    // Lade letzte Abrechnung vom Vorjahr für Defaults
    const { data: previousStatements } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('property_id', property_id)
      .order('created_at', { ascending: false })
      .limit(1);

    const previousStatement = previousStatements?.[0];

    // Lade Kostenarten vom Vorjahr
    let previousCosts = [];
    if (previousStatement) {
      const { data: costs } = await supabase
        .from('operating_cost_items')
        .select('*')
        .eq('statement_id', previousStatement.id);
      previousCosts = costs || [];
    }

    // Berechne Smart Defaults
    const currentYear = new Date().getFullYear();
    const periodStart = `${currentYear}-01-01`;
    const periodEnd = `${currentYear}-12-31`;

    const totalPersons = contracts.reduce((sum, c) => sum + (c.number_of_persons || 1), 0);

    // Gruppiere Verträge nach Einheit
    const selectedUnits = [...new Set(contracts.map(c => c.unit_id))];

    return Response.json({
      success: true,
      prefilled_data: {
        property_id,
        property_name: property.name,
        period_start: periodStart,
        period_end: periodEnd,
        selected_units: selectedUnits,
        total_sqm: totalSqm,
        total_persons: totalPersons,
        contracts: contracts.map(c => ({
          id: c.id,
          unit_id: c.unit_id,
          tenant_id: c.tenant_id,
          days: 365,
          number_of_persons: c.number_of_persons || 1,
          utility_prepayment: c.utility_prepayment || 0,
          heating_prepayment: c.heating_prepayment || 0,
          other_costs: c.other_costs || 0
        }))
      },
      previous_costs: previousCosts.map(c => ({
        name: c.name,
        total_amount: c.total_amount,
        allocation_key: c.allocation_key,
        is_heating_cost: c.is_heating_cost
      })),
      smart_defaults: {
        heating_base_percentage: previousStatement?.draft_data?.heating_data?.base_percentage || 30,
        heating_consumption_percentage: previousStatement?.draft_data?.heating_data?.consumption_percentage || 70
      }
    });

  } catch (error) {
    console.error('Prefill error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});