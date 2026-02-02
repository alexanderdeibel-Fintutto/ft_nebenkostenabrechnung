import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

/**
 * Migriere Base44 Entities → Supabase Zentrale Tabellen
 * POST /functions/v1/migrateToSupabase
 * Body: { entityType: 'Property' | 'Unit' | 'Tenant' | 'LeaseContract', mode: 'dry-run' | 'execute' }
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    if (!supabaseUrl || !supabaseServiceKey) {
      return Response.json({ 
        error: 'Supabase credentials not configured',
        hint: 'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY'
      }, { status: 500 });
    }

    const { entityType, mode = 'dry-run', entityIds = [] } = await req.json();

    if (!['Property', 'Unit', 'Tenant', 'LeaseContract'].includes(entityType)) {
      return Response.json({ error: 'Invalid entityType' }, { status: 400 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const results = {
      entityType,
      mode,
      total: 0,
      migrated: 0,
      skipped: 0,
      failed: 0,
      errors: [],
      entities: []
    };

    // 1. Load Entities from Base44
    let entities = [];
    if (entityIds.length > 0) {
      // Spezifische Entities
      entities = await Promise.all(
        entityIds.map(id => base44.asServiceRole.entities[entityType].get(id))
      );
      entities = entities.filter(e => e !== null);
    } else {
      // Alle Entities
      entities = await base44.asServiceRole.entities[entityType].list();
    }

    results.total = entities.length;

    // 2. Migriere jede Entity
    for (const entity of entities) {
      try {
        // Skip bereits synchronisierte
        if (entity.synced_to_supabase && mode === 'execute') {
          results.skipped++;
          continue;
        }

        let migrationResult;
        switch (entityType) {
          case 'Property':
            migrationResult = await migrateProperty(supabase, base44, entity, mode);
            break;
          case 'Unit':
            migrationResult = await migrateUnit(supabase, base44, entity, mode);
            break;
          case 'Tenant':
            migrationResult = await migrateTenant(supabase, base44, entity, mode);
            break;
          case 'LeaseContract':
            migrationResult = await migrateLeaseContract(supabase, base44, entity, mode);
            break;
        }

        if (migrationResult.success) {
          results.migrated++;
          results.entities.push({
            id: entity.id,
            name: entity.name || `${entity.first_name} ${entity.last_name}`,
            building_id: migrationResult.building_id,
            supabase_id: migrationResult.supabase_id
          });
        } else {
          results.failed++;
          results.errors.push({
            entity_id: entity.id,
            error: migrationResult.error
          });
        }
      } catch (error) {
        results.failed++;
        results.errors.push({
          entity_id: entity.id,
          error: error.message
        });
      }
    }

    return Response.json({
      success: true,
      ...results,
      summary: `${results.migrated}/${results.total} migriert, ${results.skipped} übersprungen, ${results.failed} Fehler`
    });

  } catch (error) {
    console.error('Migration error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function migrateProperty(supabase, base44, property, mode) {
  try {
    const buildingData = {
      name: property.name,
      street: property.street || '',
      zip_code: property.zip_code || '',
      city: property.city,
      country: property.country || 'Deutschland',
      building_type: mapPropertyType(property.property_type),
      construction_year: property.construction_year,
      total_area: property.total_area,
      unit_count: property.unit_count || 1,
      purchase_price: property.purchase_price,
      purchase_date: property.purchase_date,
      status: property.status || 'active',
      source_app: 'ft_calc_nebenkostenabrechnung',
      source_entity_id: property.id,
      metadata: {
        image_url: property.image_url,
        notes: property.notes
      }
    };

    if (mode === 'dry-run') {
      return { 
        success: true, 
        action: 'would_create',
        data: buildingData 
      };
    }

    // Execute: Insert in Supabase
    const { data, error } = await supabase
      .from('buildings')
      .insert([buildingData])
      .select('id')
      .single();

    if (error) throw error;

    // Update Base44 Entity
    await base44.asServiceRole.entities.Property.update(property.id, {
      building_id: data.id,
      synced_to_supabase: true,
      supabase_sync_at: new Date().toISOString()
    });

    return { 
      success: true, 
      building_id: data.id,
      supabase_id: data.id 
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function migrateUnit(supabase, base44, unit, mode) {
  try {
    // Get building_id from Property
    let buildingId = unit.building_id;
    if (!buildingId && unit.property_id) {
      const property = await base44.asServiceRole.entities.Property.get(unit.property_id);
      buildingId = property?.building_id;
    }

    if (!buildingId) {
      throw new Error('building_id not found - migrate Property first');
    }

    const unitData = {
      building_id: buildingId,
      unit_number: unit.name,
      unit_type: unit.unit_type || 'wohnung',
      floor: unit.floor,
      area: unit.area,
      rooms: unit.rooms,
      cold_rent: unit.cold_rent,
      utilities_advance: unit.utilities_advance,
      heating_advance: unit.heating_advance,
      deposit: unit.deposit,
      status: mapUnitStatus(unit.status),
      source_app: 'ft_calc_nebenkostenabrechnung',
      source_entity_id: unit.id,
      metadata: {
        features: unit.features,
        notes: unit.notes
      }
    };

    if (mode === 'dry-run') {
      return { 
        success: true, 
        action: 'would_create',
        data: unitData,
        building_id: buildingId
      };
    }

    const { data, error } = await supabase
      .from('units')
      .insert([unitData])
      .select('id')
      .single();

    if (error) throw error;

    await base44.asServiceRole.entities.Unit.update(unit.id, {
      building_id: buildingId,
      unit_id_supabase: data.id,
      synced_to_supabase: true,
      supabase_sync_at: new Date().toISOString()
    });

    return { 
      success: true, 
      building_id: buildingId,
      supabase_id: data.id 
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function migrateTenant(supabase, base44, tenant, mode) {
  try {
    let buildingId = tenant.building_id;
    let unitIdSupabase = null;

    if (!buildingId && tenant.property_id) {
      const property = await base44.asServiceRole.entities.Property.get(tenant.property_id);
      buildingId = property?.building_id;
    }

    if (tenant.unit_id) {
      const unit = await base44.asServiceRole.entities.Unit.get(tenant.unit_id);
      unitIdSupabase = unit?.unit_id_supabase;
      buildingId = buildingId || unit?.building_id;
    }

    const tenantData = {
      first_name: tenant.first_name,
      last_name: tenant.last_name,
      email: tenant.email,
      phone: tenant.phone,
      building_id: buildingId,
      unit_id: unitIdSupabase,
      move_in_date: tenant.move_in_date,
      move_out_date: tenant.move_out_date,
      status: mapTenantStatus(tenant.status),
      source_app: 'ft_calc_nebenkostenabrechnung',
      source_entity_id: tenant.id,
      metadata: {
        contract_type: tenant.contract_type,
        cold_rent: tenant.cold_rent,
        utilities_advance: tenant.utilities_advance,
        deposit_amount: tenant.deposit_amount,
        deposit_paid: tenant.deposit_paid,
        notes: tenant.notes
      }
    };

    if (mode === 'dry-run') {
      return { 
        success: true, 
        action: 'would_create',
        data: tenantData,
        building_id: buildingId
      };
    }

    const { data, error } = await supabase
      .from('tenants')
      .insert([tenantData])
      .select('id')
      .single();

    if (error) throw error;

    await base44.asServiceRole.entities.Tenant.update(tenant.id, {
      building_id: buildingId,
      tenant_id_supabase: data.id,
      synced_to_supabase: true,
      supabase_sync_at: new Date().toISOString()
    });

    return { 
      success: true, 
      building_id: buildingId,
      supabase_id: data.id 
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function migrateLeaseContract(supabase, base44, contract, mode) {
  try {
    let buildingId = contract.building_id;
    let unitIdSupabase = null;
    let tenantIdSupabase = null;

    // Resolve unit
    if (contract.unit_id) {
      const unit = await base44.asServiceRole.entities.Unit.get(contract.unit_id);
      unitIdSupabase = unit?.unit_id_supabase;
      buildingId = buildingId || unit?.building_id;
    }

    // Resolve tenant
    if (contract.tenant_id) {
      const tenant = await base44.asServiceRole.entities.Tenant.get(contract.tenant_id);
      tenantIdSupabase = tenant?.tenant_id_supabase;
      buildingId = buildingId || tenant?.building_id;
    }

    if (!unitIdSupabase || !tenantIdSupabase) {
      throw new Error('Unit or Tenant not yet migrated');
    }

    const contractData = {
      unit_id: unitIdSupabase,
      tenant_id: tenantIdSupabase,
      building_id: buildingId,
      contract_number: contract.contract_number,
      start_date: contract.start_date,
      end_date: contract.end_date,
      is_indefinite: contract.is_indefinite ?? true,
      base_rent: contract.base_rent,
      utility_prepayment: contract.utility_prepayment || 0,
      heating_prepayment: contract.heating_prepayment || 0,
      deposit_amount: contract.deposit_amount,
      status: contract.status || 'active',
      source_app: 'ft_calc_nebenkostenabrechnung',
      source_entity_id: contract.id,
      metadata: {
        notice_period_months: contract.notice_period_months,
        number_of_persons: contract.number_of_persons,
        termination_date: contract.termination_date,
        notes: contract.notes
      }
    };

    if (mode === 'dry-run') {
      return { 
        success: true, 
        action: 'would_create',
        data: contractData,
        building_id: buildingId
      };
    }

    const { data, error } = await supabase
      .from('lease_contracts')
      .insert([contractData])
      .select('id')
      .single();

    if (error) throw error;

    await base44.asServiceRole.entities.LeaseContract.update(contract.id, {
      building_id: buildingId,
      contract_id_supabase: data.id,
      synced_to_supabase: true,
      supabase_sync_at: new Date().toISOString()
    });

    return { 
      success: true, 
      building_id: buildingId,
      supabase_id: data.id 
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Mapping Helpers
function mapPropertyType(type) {
  const mapping = {
    'mehrfamilienhaus': 'multi_family',
    'einfamilienhaus': 'single_family',
    'wohnung': 'apartment',
    'gewerbe': 'commercial',
    'gemischt': 'mixed'
  };
  return mapping[type] || 'other';
}

function mapUnitStatus(status) {
  const mapping = {
    'vermietet': 'rented',
    'leer': 'vacant',
    'eigennutzung': 'owner_occupied',
    'renovierung': 'under_renovation'
  };
  return mapping[status] || 'vacant';
}

function mapTenantStatus(status) {
  const mapping = {
    'aktiv': 'active',
    'gekuendigt': 'notice_given',
    'ausgezogen': 'moved_out'
  };
  return mapping[status] || 'active';
}