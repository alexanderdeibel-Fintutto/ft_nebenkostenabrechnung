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

    // Alle Properties des Users laden
    const { data: properties } = await supabase
      .from('buildings')
      .select('*')
      .eq('org_id', user.id)
      .order('name');

    // Alle Units laden
    const { data: units } = await supabase
      .from('units')
      .select('*')
      .eq('org_id', user.id)
      .order('name');

    // Alle Tenants laden
    const { data: tenants } = await supabase
      .from('tenants')
      .select('*')
      .eq('org_id', user.id)
      .order('last_name, first_name');

    // Alle Lease Contracts laden
    const { data: leaseContracts } = await supabase
      .from('lease_contracts')
      .select('*')
      .eq('org_id', user.id)
      .order('start_date', { ascending: false });

    // Kostentypen laden
    const { data: costTypes } = await supabase
      .from('cost_types')
      .select('*')
      .eq('org_id', user.id)
      .order('name');

    return Response.json({
      success: true,
      data: {
        properties: properties || [],
        units: units || [],
        tenants: tenants || [],
        leaseContracts: leaseContracts || [],
        costTypes: costTypes || []
      },
      loadedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Load central data error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});