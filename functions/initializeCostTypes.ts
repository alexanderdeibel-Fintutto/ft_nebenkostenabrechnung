/**
 * Initialisiert die Standard-Kostenarten (BetrKV)
 * Wird beim App-Start oder beim ersten Aufruf der NK-Abrechnung ausgeführt
 * Erstellt nur fehlende Einträge (idempotent)
 * Nutzt zentrale Supabase DB statt base44.entities
 */

import { supabase, loadCostTypes } from '@/components/services/supabaseClient';

const BETRKV_COSTS = [
  {
    name: 'Grundsteuer',
    betrkv_number: '§2 Nr. 1',
    category: 'oeffentliche_abgaben',
    sub_category: 'Grundsteuer',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 0.50,
    is_system: true,
    sort_order: 10
  },
  {
    name: 'Wasserversorgung',
    betrkv_number: '§2 Nr. 2',
    category: 'wasser_abwasser',
    sub_category: 'Wasserversorgung',
    default_allocation_key: 'persons',
    is_allocatable: true,
    typical_cost_per_sqm: 2.00,
    is_system: true,
    sort_order: 20
  },
  {
    name: 'Entwässerung/Abwasser',
    betrkv_number: '§2 Nr. 3',
    category: 'wasser_abwasser',
    sub_category: 'Entwässerung',
    default_allocation_key: 'persons',
    is_allocatable: true,
    typical_cost_per_sqm: 1.50,
    is_system: true,
    sort_order: 21
  },
  {
    name: 'Zentralheizung',
    betrkv_number: '§2 Nr. 4a',
    category: 'heizung',
    sub_category: 'Zentralheizung',
    default_allocation_key: 'consumption',
    is_allocatable: true,
    is_heating_cost: true,
    typical_cost_per_sqm: 12.00,
    is_system: true,
    sort_order: 30
  },
  {
    name: 'Warmwasser (Zentral)',
    betrkv_number: '§2 Nr. 5a',
    category: 'warmwasser',
    sub_category: 'Zentrale Warmwasserversorgung',
    default_allocation_key: 'consumption',
    is_allocatable: true,
    is_heating_cost: true,
    typical_cost_per_sqm: 3.00,
    is_system: true,
    sort_order: 40
  },
  {
    name: 'Aufzug',
    betrkv_number: '§2 Nr. 7',
    category: 'gebaeudetechnik',
    sub_category: 'Aufzug',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 1.50,
    is_system: true,
    sort_order: 50
  },
  {
    name: 'Straßenreinigung & Müllbeseitigung',
    betrkv_number: '§2 Nr. 8',
    category: 'entsorgung',
    sub_category: 'Straßenreinigung & Müll',
    default_allocation_key: 'persons',
    is_allocatable: true,
    typical_cost_per_sqm: 2.50,
    is_system: true,
    sort_order: 60
  },
  {
    name: 'Gebäudereinigung',
    betrkv_number: '§2 Nr. 9',
    category: 'reinigung',
    sub_category: 'Gebäudereinigung',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 0.80,
    is_system: true,
    sort_order: 70
  },
  {
    name: 'Gartenpflege',
    betrkv_number: '§2 Nr. 10',
    category: 'aussenanlagen',
    sub_category: 'Gartenpflege',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 0.60,
    is_system: true,
    sort_order: 80
  },
  {
    name: 'Allgemeinstrom/Beleuchtung',
    betrkv_number: '§2 Nr. 11',
    category: 'strom',
    sub_category: 'Allgemeinstrom',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 0.30,
    is_system: true,
    sort_order: 90
  },
  {
    name: 'Schornsteinfeger',
    betrkv_number: '§2 Nr. 12',
    category: 'wartung',
    sub_category: 'Schornsteinfeger',
    default_allocation_key: 'units',
    is_allocatable: true,
    typical_cost_per_sqm: 0.20,
    is_system: true,
    sort_order: 100
  },
  {
    name: 'Gebäudeversicherung',
    betrkv_number: '§2 Nr. 13',
    category: 'versicherungen',
    sub_category: 'Sach- und Haftpflichtversicherung',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 1.20,
    is_system: true,
    sort_order: 110
  },
  {
    name: 'Hauswart/Hausmeister',
    betrkv_number: '§2 Nr. 14',
    category: 'personal',
    sub_category: 'Hauswart',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 1.00,
    is_system: true,
    sort_order: 120
  },
  {
    name: 'Gemeinschaftsantenne/Kabel',
    betrkv_number: '§2 Nr. 15',
    category: 'medien',
    sub_category: 'Antenne/Kabelanschluss',
    default_allocation_key: 'units',
    is_allocatable: true,
    typical_cost_per_sqm: 0.40,
    is_system: true,
    sort_order: 130
  },
  {
    name: 'Sonstige Betriebskosten',
    betrkv_number: '§2 Nr. 17',
    category: 'sonstige',
    sub_category: 'Sonstige',
    default_allocation_key: 'sqm',
    is_allocatable: true,
    typical_cost_per_sqm: 0.50,
    is_system: true,
    sort_order: 140
  }
];

const NON_ALLOCATABLE_COSTS = [
  {
    name: 'Instandhaltung/Reparaturen',
    category: 'nicht_umlagefaehig',
    sub_category: 'Instandhaltung',
    is_allocatable: false,
    is_system: true,
    warning_message: 'Instandhaltungskosten sind nach BetrKV nicht auf Mieter umlegbar!',
    sort_order: 200
  },
  {
    name: 'Verwaltungskosten',
    category: 'nicht_umlagefaehig',
    sub_category: 'Verwaltung',
    is_allocatable: false,
    is_system: true,
    warning_message: 'Verwaltungskosten sind nach BetrKV nicht auf Mieter umlegbar!',
    sort_order: 201
  },
  {
    name: 'Mietausfallwagnis',
    category: 'nicht_umlagefaehig',
    sub_category: 'Mietausfallwagnis',
    is_allocatable: false,
    is_system: true,
    warning_message: 'Mietausfallwagnis ist nach BetrKV nicht auf Mieter umlegbar!',
    sort_order: 202
  }
];

export async function initializeCostTypes() {
  try {
    // Alle bestehenden CostTypes laden
    const existingCostTypes = await loadCostTypes();
    const existingNames = new Set(existingCostTypes.map(ct => ct.name));

    const allCostTypes = [...BETRKV_COSTS, ...NON_ALLOCATABLE_COSTS];
    let created = 0;
    let skipped = 0;

    for (const costType of allCostTypes) {
      try {
        if (existingNames.has(costType.name)) {
          skipped++;
          continue;
        }

        // In Supabase erstellen
        const { data, error } = await supabase
          .from('cost_types')
          .insert([costType])
          .select();

        if (error) {
          console.error(`Fehler bei CostType ${costType.name}:`, error);
          continue;
        }

        created++;
      } catch (error) {
        console.error(`Fehler bei CostType ${costType.name}:`, error);
      }
    }

    console.log(`CostTypes initialisiert: ${created} erstellt, ${skipped} übersprungen`);
    return { created, skipped, total: allCostTypes.length };
  } catch (error) {
    console.error('Fehler bei CostTypes Initialisierung:', error);
    return { created: 0, skipped: 0, error: error.message };
  }
}

export default initializeCostTypes;