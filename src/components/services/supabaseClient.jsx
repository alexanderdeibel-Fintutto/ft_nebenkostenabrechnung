// ═══════════════════════════════════════════════════════════════════════════
// SUPABASE CLIENT - ZENTRALE VERBINDUNG FÜR FinTuttO
// ═══════════════════════════════════════════════════════════════════════════
// Diese Datei bietet den zentralen Zugriff auf Supabase für alle Views & Tabellen

import { createClient } from '@supabase/supabase-js';
import APP_CONFIG from '../config/appConfig';

const SUPABASE_URL = APP_CONFIG.supabase.url;
const SUPABASE_ANON_KEY = APP_CONFIG.supabase.anonKey;

if (!SUPABASE_ANON_KEY) {
  console.error('Error: supabaseKey is required. Please check APP_CONFIG.supabase.anonKey');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTION: Sichere Abfragen mit Fehlerbehandlung
// ═══════════════════════════════════════════════════════════════════════════

export async function safeQuery(queryFn, errorLabel = 'Query') {
  try {
    const { data, error } = await queryFn();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error(`${errorLabel} error:`, error);
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ZENTRALES DATENMODELL
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Gebäude mit Übersicht laden (Views)
 */
export async function loadBuildingsSummary(filters = {}) {
  return safeQuery(
    () => {
      let query = supabase.from('v_buildings_summary').select('*');
      
      if (filters.org_id) query = query.eq('org_id', filters.org_id);
      if (filters.status) query = query.eq('status', filters.status);
      
      return query.order('name');
    },
    'Load buildings'
  );
}

/**
 * Einheiten einer Immobilie mit Mieter laden
 */
export async function loadUnitsWithLease(buildingId) {
  return safeQuery(
    () => supabase
      .from('v_units_with_lease')
      .select('*')
      .eq('building_id', buildingId)
      .order('unit_number'),
    'Load units'
  );
}

/**
 * Aktive Mietverträge für ein Gebäude
 */
export async function loadActiveLeases(buildingId) {
  return safeQuery(
    () => supabase
      .from('v_active_leases')
      .select('*')
      .eq('building_id', buildingId)
      .order('created_at', { ascending: false }),
    'Load active leases'
  );
}

/**
 * Zähler mit letzter Ablesung
 */
export async function loadMetersWithReadings(buildingId, isActive = true) {
  return safeQuery(
    () => {
      let query = supabase.from('v_meters_with_readings').select('*');
      if (buildingId) query = query.eq('building_id', buildingId);
      if (isActive !== null) query = query.eq('is_active', isActive);
      return query.order('meter_type');
    },
    'Load meters'
  );
}

/**
 * NK-Abrechnungen Übersicht
 */
export async function loadOperatingCostSummary(buildingId) {
  return safeQuery(
    () => supabase
      .from('v_operating_cost_summary')
      .select('*')
      .eq('building_id', buildingId)
      .order('period_start', { ascending: false }),
    'Load operating cost summary'
  );
}

/**
 * Offene Aufgaben
 */
export async function loadOpenTasks(filters = {}) {
  return safeQuery(
    () => {
      let query = supabase.from('v_open_tasks').select('*');
      
      if (filters.org_id) query = query.eq('org_id', filters.org_id);
      if (filters.building_id) query = query.eq('building_id', filters.building_id);
      if (filters.status) query = query.eq('status', filters.status);
      
      return query
        .order('priority', { ascending: false })
        .order('due_date');
    },
    'Load tasks'
  );
}

/**
 * App-Preise dynamisch laden
 */
export async function loadAppPricing(appId) {
  return safeQuery(
    () => supabase
      .from('v_app_pricing')
      .select('*')
      .eq('app_id', appId)
      .eq('livemode', true)
      .order('sort_order'),
    'Load pricing'
  );
}

/**
 * FinTuttO Ökosystem - andere Apps
 */
export async function loadEcosystemApps(excludeAppId = null) {
  return safeQuery(
    () => {
      let query = supabase.from('v_fintutto_ecosystem').select('*');
      if (excludeAppId) query = query.neq('app_id', excludeAppId);
      return query.order('sort_order');
    },
    'Load ecosystem'
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// NK-ABRECHNUNG SPEZIFISCH
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Alle Kostenarten laden
 */
export async function loadCostTypes(filters = {}) {
  return safeQuery(
    () => {
      let query = supabase.from('cost_types').select('*');
      
      if (filters.is_system !== undefined) query = query.eq('is_system', filters.is_system);
      if (filters.category) query = query.eq('category', filters.category);
      
      return query.order('sort_order');
    },
    'Load cost types'
  );
}

/**
 * Kostenart einfügen (custom oder BetrKV)
 */
export async function createCostType(costType) {
  const { data, error } = await supabase
    .from('cost_types')
    .insert([costType])
    .select();
  
  if (error) {
    console.error('Create cost type error:', error);
    return null;
  }
  return data?.[0] || null;
}

/**
 * NK-Abrechnung laden
 */
export async function loadOperatingCostStatement(statementId) {
  return safeQuery(
    () => supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statementId)
      .single(),
    'Load statement'
  );
}

/**
 * NK-Abrechnung erstellen
 */
export async function createOperatingCostStatement(data) {
  const { data: result, error } = await supabase
    .from('operating_cost_statements')
    .insert([data])
    .select();
  
  if (error) {
    console.error('Create statement error:', error);
    return null;
  }
  return result?.[0] || null;
}

/**
 * NK-Abrechnung aktualisieren
 */
export async function updateOperatingCostStatement(statementId, data) {
  const { data: result, error } = await supabase
    .from('operating_cost_statements')
    .update(data)
    .eq('id', statementId)
    .select();
  
  if (error) {
    console.error('Update statement error:', error);
    return null;
  }
  return result?.[0] || null;
}

/**
 * Mieteranteile einer Abrechnung laden
 */
export async function loadOperatingCostTenantResults(statementId) {
  return safeQuery(
    () => supabase
      .from('operating_cost_tenant_results')
      .select('*')
      .eq('statement_id', statementId)
      .order('unit_id'),
    'Load tenant results'
  );
}

/**
 * Kostenpositionen einer Abrechnung laden
 */
export async function loadOperatingCostItems(statementId) {
  return safeQuery(
    () => supabase
      .from('operating_cost_items')
      .select('*')
      .eq('statement_id', statementId)
      .order('sort_order'),
    'Load cost items'
  );
}

export default supabase;