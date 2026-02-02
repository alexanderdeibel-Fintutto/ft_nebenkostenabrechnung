import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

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

    const { action, data, buildingId, unitId, tenantId } = await req.json();

    switch (action) {
      case 'create_building':
        return await createBuilding(user, data);
      case 'update_building':
        return await updateBuilding(user, buildingId, data);
      case 'create_unit':
        return await createUnit(user, data);
      case 'update_unit':
        return await updateUnit(user, unitId, data);
      case 'create_tenant':
        return await createTenant(user, data);
      case 'update_tenant':
        return await updateTenant(user, tenantId, data);
      case 'list_user_buildings':
        return await listUserBuildings(user);
      case 'link_existing_building':
        return await linkExistingBuilding(user, data);
      default:
        return Response.json({ error: 'Unknown action' }, { status: 400 });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function createBuilding(user, data) {
  const { name, street, zip_code, city, property_type, construction_year, total_area } = data;

  // Check for duplicate in Supabase
  const { data: existing } = await supabase
    .from('buildings')
    .select('id')
    .eq('address', `${street}, ${zip_code} ${city}`)
    .eq('org_id', user.email.split('@')[1])
    .limit(1);

  if (existing?.length > 0) {
    return Response.json({ 
      error: 'Building already exists', 
      building_id: existing[0].id 
    }, { status: 409 });
  }

  const { data: building, error } = await supabase
    .from('buildings')
    .insert([{
      name,
      address: `${street}, ${zip_code} ${city}`,
      street,
      zip_code,
      city,
      country: 'Deutschland',
      property_type: mapPropertyType(property_type),
      construction_year,
      total_area,
      org_id: user.email.split('@')[1],
      source_app: 'ft_calc_nebenkostenabrechnung',
      created_by: user.email,
      synced_from_apps: ['ft_calc_nebenkostenabrechnung']
    }])
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ 
    success: true, 
    building: building[0],
    message: 'Gebäude erstellt und in Supabase gespeichert'
  });
}

async function updateBuilding(user, buildingId, data) {
  const { error } = await supabase
    .from('buildings')
    .update({
      ...data,
      updated_at: new Date().toISOString()
    })
    .eq('id', buildingId)
    .eq('org_id', user.email.split('@')[1]);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ success: true, message: 'Gebäude aktualisiert' });
}

async function createUnit(user, data) {
  const { building_id, name, unit_type, floor, area, rooms, cold_rent, utilities_advance, heating_advance, deposit } = data;

  const { data: unit, error } = await supabase
    .from('units')
    .insert([{
      building_id,
      name,
      unit_type: mapUnitType(unit_type),
      floor,
      area,
      rooms,
      monthly_rent: cold_rent,
      utilities_advance,
      heating_advance,
      deposit,
      status: 'available',
      org_id: user.email.split('@')[1],
      source_app: 'ft_calc_nebenkostenabrechnung',
      created_by: user.email
    }])
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ 
    success: true, 
    unit: unit[0],
    message: 'Einheit erstellt'
  });
}

async function updateUnit(user, unitId, data) {
  const { error } = await supabase
    .from('units')
    .update({
      ...data,
      updated_at: new Date().toISOString()
    })
    .eq('id', unitId)
    .eq('org_id', user.email.split('@')[1]);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ success: true, message: 'Einheit aktualisiert' });
}

async function createTenant(user, data) {
  const { building_id, unit_id, first_name, last_name, email, phone, move_in_date } = data;

  const { data: tenant, error } = await supabase
    .from('tenants')
    .insert([{
      building_id,
      unit_id,
      first_name,
      last_name,
      email,
      phone,
      move_in_date,
      status: 'active',
      org_id: user.email.split('@')[1],
      source_app: 'ft_calc_nebenkostenabrechnung',
      created_by: user.email
    }])
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ 
    success: true, 
    tenant: tenant[0],
    message: 'Mieter erstellt'
  });
}

async function updateTenant(user, tenantId, data) {
  const { error } = await supabase
    .from('tenants')
    .update({
      ...data,
      updated_at: new Date().toISOString()
    })
    .eq('id', tenantId)
    .eq('org_id', user.email.split('@')[1]);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ success: true, message: 'Mieter aktualisiert' });
}

async function listUserBuildings(user) {
  const orgId = user.email.split('@')[1];

  const { data: buildings, error } = await supabase
    .from('buildings')
    .select(`
      *,
      units(
        *,
        tenants(*)
      )
    `)
    .eq('org_id', orgId)
    .order('created_at', { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ 
    success: true, 
    buildings: buildings || [],
    count: buildings?.length || 0
  });
}

async function linkExistingBuilding(user, data) {
  const { building_id } = data;
  const orgId = user.email.split('@')[1];

  // Check if building exists in Supabase
  const { data: building, error: fetchError } = await supabase
    .from('buildings')
    .select('*')
    .eq('id', building_id)
    .single();

  if (fetchError || !building) {
    return Response.json({ error: 'Building not found' }, { status: 404 });
  }

  // Link to NK-Abrechnung
  const { error: updateError } = await supabase
    .from('buildings')
    .update({
      synced_from_apps: building.synced_from_apps ? 
        [...new Set([...building.synced_from_apps, 'ft_calc_nebenkostenabrechnung'])] :
        ['ft_calc_nebenkostenabrechnung'],
      updated_at: new Date().toISOString()
    })
    .eq('id', building_id)
    .eq('org_id', orgId);

  if (updateError) {
    return Response.json({ error: updateError.message }, { status: 500 });
  }

  return Response.json({ 
    success: true, 
    message: 'Gebäude verknüpft'
  });
}

function mapPropertyType(type) {
  const mapping = {
    'mehrfamilienhaus': 'apartment_building',
    'einfamilienhaus': 'single_family',
    'wohnung': 'apartment',
    'gewerbe': 'commercial',
    'gemischt': 'mixed'
  };
  return mapping[type] || 'apartment_building';
}

function mapUnitType(type) {
  const mapping = {
    'wohnung': 'residential',
    'gewerbe': 'commercial',
    'garage': 'garage',
    'stellplatz': 'parking',
    'keller': 'storage',
    'sonstige': 'other'
  };
  return mapping[type] || 'residential';
}