/**
 * Supabase Sync Service
 * Helper-Funktionen für bidirektionale Synchronisation zwischen Base44 und Supabase
 */

import { base44 } from '@/api/base44Client';
import { supabase } from './supabaseClient';

/**
 * Lädt ein Objekt aus Supabase buildings und erstellt/aktualisiert Base44 Property
 */
export async function syncBuildingToProperty(buildingId) {
  try {
    const { data: building, error } = await supabase
      .from('buildings')
      .select('*')
      .eq('id', buildingId)
      .single();

    if (error) throw error;

    // Prüfe ob Property bereits existiert
    const properties = await base44.entities.Property.filter({ building_id: buildingId });
    
    const propertyData = {
      name: building.name,
      street: building.street,
      zip_code: building.zip_code,
      city: building.city,
      country: building.country || 'Deutschland',
      property_type: mapBuildingType(building.building_type),
      construction_year: building.construction_year,
      total_area: building.total_area,
      unit_count: building.unit_count || 1,
      purchase_price: building.purchase_price,
      purchase_date: building.purchase_date,
      status: building.status || 'active',
      building_id: buildingId,
      org_id: building.org_id,
      source_app: building.source_app || 'ft_calc_nebenkostenabrechnung',
      synced_to_supabase: true,
      supabase_sync_at: new Date().toISOString(),
      notes: building.metadata?.notes,
      image_url: building.metadata?.image_url
    };

    if (properties.length > 0) {
      // Update existing
      await base44.entities.Property.update(properties[0].id, propertyData);
      return { success: true, property_id: properties[0].id, action: 'updated' };
    } else {
      // Create new
      const property = await base44.entities.Property.create(propertyData);
      return { success: true, property_id: property.id, action: 'created' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lädt Einheiten aus Supabase units für ein Gebäude
 */
export async function syncUnitsForBuilding(buildingId) {
  try {
    const { data: units, error } = await supabase
      .from('units')
      .select('*')
      .eq('building_id', buildingId);

    if (error) throw error;

    // Hole zugehörige Property
    const properties = await base44.entities.Property.filter({ building_id: buildingId });
    if (properties.length === 0) {
      throw new Error('Property für building_id nicht gefunden - sync Building zuerst');
    }

    const propertyId = properties[0].id;
    const results = [];

    for (const unit of units) {
      const existingUnits = await base44.entities.Unit.filter({ 
        unit_id_supabase: unit.id 
      });

      const unitData = {
        property_id: propertyId,
        name: unit.unit_number,
        unit_type: unit.unit_type || 'wohnung',
        floor: unit.floor,
        area: unit.area,
        rooms: unit.rooms,
        cold_rent: unit.cold_rent,
        utilities_advance: unit.utilities_advance,
        heating_advance: unit.heating_advance,
        deposit: unit.deposit,
        status: mapUnitStatusFromSupabase(unit.status),
        building_id: buildingId,
        unit_id_supabase: unit.id,
        org_id: unit.org_id,
        source_app: unit.source_app || 'ft_calc_nebenkostenabrechnung',
        synced_to_supabase: true,
        supabase_sync_at: new Date().toISOString(),
        features: unit.metadata?.features,
        notes: unit.metadata?.notes
      };

      if (existingUnits.length > 0) {
        await base44.entities.Unit.update(existingUnits[0].id, unitData);
        results.push({ unit_id: existingUnits[0].id, action: 'updated' });
      } else {
        const newUnit = await base44.entities.Unit.create(unitData);
        results.push({ unit_id: newUnit.id, action: 'created' });
      }
    }

    return { success: true, units: results, total: units.length };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Lädt Daten für Berechnung aus Supabase
 */
export async function loadBuildingDataForCalculation(buildingId) {
  try {
    // Building
    const { data: building } = await supabase
      .from('buildings')
      .select('*')
      .eq('id', buildingId)
      .single();

    // Units
    const { data: units } = await supabase
      .from('v_units_with_lease')
      .select('*')
      .eq('building_id', buildingId);

    // Tenants
    const { data: tenants } = await supabase
      .from('tenants')
      .select('*')
      .eq('building_id', buildingId)
      .eq('status', 'active');

    // Lease Contracts
    const { data: contracts } = await supabase
      .from('v_active_leases')
      .select('*')
      .eq('building_id', buildingId);

    return {
      success: true,
      building,
      units: units || [],
      tenants: tenants || [],
      contracts: contracts || []
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Mapping Helpers
function mapBuildingType(type) {
  const mapping = {
    'multi_family': 'mehrfamilienhaus',
    'single_family': 'einfamilienhaus',
    'apartment': 'wohnung',
    'commercial': 'gewerbe',
    'mixed': 'gemischt'
  };
  return mapping[type] || 'mehrfamilienhaus';
}

function mapUnitStatusFromSupabase(status) {
  const mapping = {
    'rented': 'vermietet',
    'vacant': 'leer',
    'owner_occupied': 'eigennutzung',
    'under_renovation': 'renovierung'
  };
  return mapping[status] || 'leer';
}

export default {
  syncBuildingToProperty,
  syncUnitsForBuilding,
  loadBuildingDataForCalculation
};