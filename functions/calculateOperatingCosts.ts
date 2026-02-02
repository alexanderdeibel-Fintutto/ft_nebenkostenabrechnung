import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { statement_id } = await req.json();

    if (!statement_id) {
      return new Response(
        JSON.stringify({ error: 'statement_id required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Load statement from Supabase
    const { data: statement, error: stmtError } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    if (stmtError || !statement) {
      return new Response(
        JSON.stringify({ error: 'Statement not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const draftData = JSON.parse(statement.draft_data || '{}');
    const periodStart = new Date(statement.period_start);
    const periodEnd = new Date(statement.period_end);
    const totalDays = Math.floor((periodEnd - periodStart) / (1000 * 60 * 60 * 24)) + 1;

    // Load all related data from Supabase
    const [{ data: costItems = [] }, { data: contracts = [] }, { data: units = [] }] = await Promise.all([
      supabase.from('operating_cost_items').select('*').eq('statement_id', statement_id),
      supabase.from('lease_contracts').select('*'),
      supabase.from('units').select('*')
    ]);

    // Get AI suggestions for allocation to improve accuracy
    const itemsNeedingSuggestion = costItems.filter(ci => 
      ci.allocation_key === 'sqm' && !ci.is_heating_cost && !ci.cost_type_id
    );

    if (itemsNeedingSuggestion.length > 0) {
      try {
        const aiResponse = await base44.functions.invoke('suggestCostAllocation', {
          property_id: statement.property_id,
          cost_items: costItems
        });

        // Apply AI suggestions with high confidence (≥75%)
        costItems = costItems.map(ci => {
          const suggestion = aiResponse.data.suggestions.find(s => s.name === ci.name || s.cost_name === ci.name);
          if (suggestion && suggestion.ai_confidence >= 75) {
            return { ...ci, allocation_key: suggestion.ai_suggested_allocation };
          }
          return ci;
        });
      } catch (err) {
        console.warn('AI allocation suggestion skipped:', err.message);
        // Continue with original allocation keys
      }
    }

    // Parse vacancy data from draft
    const vacancies = draftData.vacancies || [];
    const directCostAllocations = draftData.direct_costs || {};
    const heatingData = draftData.heating_data || { base_percentage: 30, consumption_percentage: 70, readings: {} };

    // Calculate per-unit/tenant results
    const tenantResults = [];
    let totalCosts = 0;
    let totalPrepayments = 0;

    // Process each contract
    const selectedContracts = draftData.contracts || [];
    
    for (const contract of selectedContracts) {
      const tenant = await base44.entities.Tenant.get(contract.tenant_id);
      const contractDays = contract.days || totalDays;
      const dayFactor = contractDays / totalDays;

      // Calculate costs for this contract
      let contractTotalCosts = 0;
      const costDetails = {};

      // Allocate costs by key (sqm, persons, units, consumption)
      const sqmBased = costItems.filter(item => item.allocation_key === 'sqm' && item.is_allocatable);
      const personBased = costItems.filter(item => item.allocation_key === 'persons' && item.is_allocatable);
      const unitBased = costItems.filter(item => item.allocation_key === 'units' && item.is_allocatable);
      const consumptionBased = costItems.filter(item => item.allocation_key === 'consumption' && item.is_allocatable);

      // Get unit data
      const unit = units.find(u => u.id === contract.unit_id);
      const unitSqm = unit?.area || 0;
      const totalSqm = statement.total_sqm || 100; // Fallback
      const persons = contract.number_of_persons || 1;
      const totalPersons = statement.total_persons || 1;

      // SQM-based costs
      sqmBased.forEach(item => {
        const costPerUnit = (item.total_amount * unitSqm) / totalSqm * dayFactor;
        contractTotalCosts += costPerUnit;
        costDetails[item.name] = { amount: costPerUnit, key: 'sqm' };
      });

      // Person-based costs
      personBased.forEach(item => {
        const costPerUnit = (item.total_amount * persons) / totalPersons * dayFactor;
        contractTotalCosts += costPerUnit;
        costDetails[item.name] = { amount: costPerUnit, key: 'persons' };
      });

      // Unit-based costs
      unitBased.forEach(item => {
        const unitCount = draftData.selected_units?.length || 1;
        const costPerUnit = (item.total_amount / unitCount) * dayFactor;
        contractTotalCosts += costPerUnit;
        costDetails[item.name] = { amount: costPerUnit, key: 'units' };
      });

      // Consumption-based (heating) costs
      const heatingItems = consumptionBased.filter(item => item.is_heating_cost);
      heatingItems.forEach(item => {
        const reading = heatingData.readings?.[contract.unit_id]?.[item.name] || 0;
        const consumption = reading / Object.values(heatingData.readings || {}).reduce((sum, r) => {
          return sum + (r[item.name] || 0);
        }, 1);

        // Split heating: base + consumption
        const baseCost = item.total_amount * (heatingData.base_percentage / 100) * dayFactor;
        const consumptionCost = item.total_amount * (heatingData.consumption_percentage / 100) * consumption;
        const totalHeatingCost = baseCost + consumptionCost;

        contractTotalCosts += totalHeatingCost;
        costDetails[item.name] = { 
          amount: totalHeatingCost, 
          key: 'consumption',
          base: baseCost,
          consumption: consumptionCost 
        };
      });

      // Direct costs (manually allocated)
      const directCosts = directCostAllocations[contract.id] || 0;
      contractTotalCosts += directCosts;
      if (directCosts > 0) {
        costDetails['Direktkosten'] = { amount: directCosts, key: 'direct' };
      }

      // Calculate prepayments
      const prepaymentMonths = Math.ceil(contractDays / 30.44); // Average days per month
      const monthlyPrepayment = (contract.utility_prepayment || 0) + (contract.heating_prepayment || 0) + (contract.other_costs || 0);
      const totalPrepayments = monthlyPrepayment * prepaymentMonths;

      // Calculate result
      const result = contractTotalCosts - totalPrepayments;

      // Suggested new prepayment
      const suggestedMonthly = contractTotalCosts / 12;

      tenantResults.push({
        statement_id,
        unit_id: contract.unit_id,
        lease_contract_id: contract.id,
        tenant_id: contract.tenant_id,
        is_vacancy: false,
        effective_start: contract.effective_start,
        effective_end: contract.effective_end,
        days_in_period: contractDays,
        day_factor: dayFactor,
        total_costs: Math.round(contractTotalCosts * 100) / 100,
        total_prepayments: Math.round(totalPrepayments * 100) / 100,
        result: Math.round(result * 100) / 100,
        cost_details: JSON.stringify(costDetails),
        suggested_new_prepayment: Math.round(suggestedMonthly * 100) / 100
      });

      totalCosts += contractTotalCosts;
      totalPrepayments += totalPrepayments;
    }

    // Process vacancies
    for (const vacancy of vacancies) {
      const vacancyDays = vacancy.days || totalDays;
      const dayFactor = vacancyDays / totalDays;

      let vacancyCosts = 0;
      const costDetails = {};

      // Only sqm-based and unit-based costs apply to vacancies
      const sqmBased = costItems.filter(item => item.allocation_key === 'sqm' && item.is_allocatable);
      const unitBased = costItems.filter(item => item.allocation_key === 'units' && item.is_allocatable);

      const unit = units.find(u => u.id === vacancy.unit_id);
      const unitSqm = unit?.area || 0;
      const totalSqm = statement.total_sqm || 100;
      const unitCount = draftData.selected_units?.length || 1;

      sqmBased.forEach(item => {
        const costPerUnit = (item.total_amount * unitSqm) / totalSqm * dayFactor;
        vacancyCosts += costPerUnit;
        costDetails[item.name] = { amount: costPerUnit, key: 'sqm' };
      });

      unitBased.forEach(item => {
        const costPerUnit = (item.total_amount / unitCount) * dayFactor;
        vacancyCosts += costPerUnit;
        costDetails[item.name] = { amount: costPerUnit, key: 'units' };
      });

      tenantResults.push({
        statement_id,
        unit_id: vacancy.unit_id,
        lease_contract_id: null,
        tenant_id: null,
        is_vacancy: true,
        effective_start: vacancy.vacancy_start,
        effective_end: vacancy.vacancy_end,
        days_in_period: vacancyDays,
        day_factor: dayFactor,
        total_costs: Math.round(vacancyCosts * 100) / 100,
        total_prepayments: 0,
        result: Math.round(vacancyCosts * 100) / 100,
        cost_details: JSON.stringify(costDetails),
        suggested_new_prepayment: 0
      });

      totalCosts += vacancyCosts;
    }

    // Create all tenant results in Supabase
    const { error: insertError } = await supabase
      .from('operating_cost_tenant_results')
      .insert(tenantResults);

    if (insertError) throw insertError;

    // Update statement in Supabase
    const totalResult = totalCosts - totalPrepayments;
    const { error: updateError } = await supabase
      .from('operating_cost_statements')
      .update({
        total_costs: Math.round(totalCosts * 100) / 100,
        total_prepayments: Math.round(totalPrepayments * 100) / 100,
        total_result: Math.round(totalResult * 100) / 100,
        status: 'calculated'
      })
      .eq('id', statement_id);

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({
        success: true,
        totals: {
          total_costs: Math.round(totalCosts * 100) / 100,
          total_prepayments: Math.round(totalPrepayments * 100) / 100,
          total_result: Math.round(totalResult * 100) / 100
        },
        results_count: tenantResults.length
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Calculation error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});