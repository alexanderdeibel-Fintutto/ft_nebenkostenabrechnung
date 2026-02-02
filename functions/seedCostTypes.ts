import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const BETRKV_COSTS = [
  { betrkv: "§2 Nr. 1", name: "Grundsteuer", category: "oeffentliche_abgaben", sub_category: "Grundsteuer", key: "sqm", perSqm: 0.15, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 2", name: "Wasserversorgung", category: "wasser_abwasser", sub_category: "Wasser", key: "persons", perSqm: 0.25, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 3", name: "Abwasser", category: "wasser_abwasser", sub_category: "Abwasser", key: "persons", perSqm: 0.20, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 4a", name: "Heizung (Betrieb)", category: "heizung", sub_category: "Heizung Betrieb", key: "consumption", perSqm: 1.20, allocatable: true, heating: true, baseCost: 30, consumptionCost: 70 },
  { betrkv: "§2 Nr. 4b", name: "Heizung (Wartung)", category: "heizung", sub_category: "Heizung Wartung", key: "sqm", perSqm: 0.08, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 5a", name: "Warmwasser (Betrieb)", category: "warmwasser", sub_category: "Warmwasser Betrieb", key: "consumption", perSqm: 0.35, allocatable: true, heating: true, baseCost: 30, consumptionCost: 70 },
  { betrkv: "§2 Nr. 5b", name: "Warmwasser (Wartung)", category: "warmwasser", sub_category: "Warmwasser Wartung", key: "sqm", perSqm: 0.05, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 6", name: "Aufzug", category: "gebaeudetechnik", sub_category: "Aufzug", key: "sqm", perSqm: 0.15, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 7", name: "Straßenreinigung", category: "reinigung", sub_category: "Außenflächen", key: "sqm", perSqm: 0.05, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 8", name: "Müllabfuhr", category: "entsorgung", sub_category: "Müll", key: "persons", perSqm: 0.20, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 9", name: "Gebäudereinigung", category: "reinigung", sub_category: "Gebäudereinigung", key: "sqm", perSqm: 0.12, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 10", name: "Gartenpflege", category: "aussenanlagen", sub_category: "Garten", key: "sqm", perSqm: 0.08, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 11", name: "Allgemeinstrom", category: "strom", sub_category: "Allgemeinstrom", key: "sqm", perSqm: 0.06, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 12", name: "Schornsteinfeger", category: "gebaeudetechnik", sub_category: "Schornstein", key: "sqm", perSqm: 0.03, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 13", name: "Versicherungen", category: "versicherungen", sub_category: "Gebäude", key: "sqm", perSqm: 0.18, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 14", name: "Hausverwaltung", category: "personal", sub_category: "Hauswart", key: "sqm", perSqm: 0.25, allocatable: true, heating: false },
  { betrkv: "§2 Nr. 15", name: "Kabelanschluss", category: "medien", sub_category: "TV/Internet", key: "units", allocatable: true, heating: false },
  { betrkv: "§2 Nr. 16", name: "Waschraum", category: "gemeinschaftsraeume", sub_category: "Waschmaschinen", key: "persons", allocatable: true, heating: false },
  { betrkv: "§2 Nr. 17", name: "Sonstige", category: "sonstige", sub_category: "Sonstiges", key: "sqm", allocatable: true, heating: false }
];

const NON_ALLOCATABLE = [
  { name: "Instandhaltung", category: "nicht_umlagefaehig", sub_category: "Instandhaltung", allocatable: false, warning: "Diese Kosten können nicht auf Mieter umgelegt werden" },
  { name: "Instandsetzung", category: "nicht_umlagefaehig", sub_category: "Instandsetzung", allocatable: false, warning: "Diese Kosten können nicht auf Mieter umgelegt werden" },
  { name: "Verwaltungskosten", category: "nicht_umlagefaehig", sub_category: "Verwaltung", allocatable: false, warning: "Diese Kosten können nicht auf Mieter umgelegt werden" },
  { name: "Bankgebühren", category: "nicht_umlagefaehig", sub_category: "Bankgebühren", allocatable: false, warning: "Diese Kosten können nicht auf Mieter umgelegt werden" },
  { name: "Mietausfallversicherung", category: "nicht_umlagefaehig", sub_category: "Versicherung", allocatable: false, warning: "Diese Kosten können nicht auf Mieter umgelegt werden" }
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create BetrKV costs
    const betrkVData = BETRKV_COSTS.map((cost, idx) => ({
      name: cost.name,
      betrkv_number: cost.betrkv,
      category: cost.category,
      sub_category: cost.sub_category,
      default_allocation_key: cost.key,
      is_allocatable: cost.allocatable,
      is_heating_cost: cost.heating || false,
      typical_cost_per_sqm: cost.perSqm,
      is_system: true,
      sort_order: idx + 1,
      base_cost_percentage: cost.baseCost || null,
      consumption_cost_percentage: cost.consumptionCost || null
    }));

    // Create non-allocatable costs
    const nonAllocatableData = NON_ALLOCATABLE.map((cost, idx) => ({
      name: cost.name,
      category: cost.category,
      sub_category: cost.sub_category,
      default_allocation_key: null,
      is_allocatable: false,
      is_heating_cost: false,
      is_system: true,
      sort_order: 100 + idx,
      warning_message: cost.warning
    }));

    // Check if costs already exist
    const existingCosts = await base44.entities.CostType.list();
    
    if (existingCosts.length > 0) {
      return new Response(
        JSON.stringify({ message: 'CostTypes already initialized', count: existingCosts.length }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Insert all costs
    const allCosts = [...betrkVData, ...nonAllocatableData];
    const created = await base44.entities.CostType.bulkCreate(allCosts);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Created ${created.length} cost types`,
        betrkv_count: betrkVData.length,
        non_allocatable_count: nonAllocatableData.length
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Seed error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});