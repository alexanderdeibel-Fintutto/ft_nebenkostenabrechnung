import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const supabase = createClient(supabaseUrl, supabaseKey);
const VERMIETIFY_API = 'https://api.vermietify.de/v1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      action = 'sync',
      statement_id,
      building_id,
      sync_type = 'properties'
    } = await req.json();

    const vermietifyToken = Deno.env.get('VERMIETIFY_API_KEY');
    if (!vermietifyToken) {
      return Response.json({
        error: 'VERMIETIFY_API_KEY not configured'
      }, { status: 400 });
    }

    if (action === 'sync') {
      if (sync_type === 'properties') {
        // Sync Properties from Vermietify
        const res = await fetch(`${VERMIETIFY_API}/properties`, {
          headers: { Authorization: `Bearer ${vermietifyToken}` }
        });
        const properties = await res.json();

        // Store in NK-Abrechnung
        for (const prop of properties) {
          await supabase
            .from('properties')
            .upsert({
              vermietify_id: prop.id,
              name: prop.name,
              street: prop.street,
              city: prop.city,
              total_area: prop.total_area,
              unit_count: prop.unit_count
            })
            .eq('vermietify_id', prop.id);
        }

        return Response.json({
          success: true,
          synced: properties.length,
          type: 'properties'
        });
      }

      if (sync_type === 'units') {
        // Sync Units from Vermietify
        const res = await fetch(`${VERMIETIFY_API}/units?building_id=${building_id}`, {
          headers: { Authorization: `Bearer ${vermietifyToken}` }
        });
        const units = await res.json();

        for (const unit of units) {
          await supabase
            .from('units')
            .upsert({
              vermietify_id: unit.id,
              property_id: building_id,
              name: unit.name,
              area: unit.area,
              rooms: unit.rooms
            })
            .eq('vermietify_id', unit.id);
        }

        return Response.json({
          success: true,
          synced: units.length,
          type: 'units'
        });
      }

      if (sync_type === 'leases') {
        // Sync Lease Contracts from Vermietify
        const res = await fetch(`${VERMIETIFY_API}/leases?building_id=${building_id}`, {
          headers: { Authorization: `Bearer ${vermietifyToken}` }
        });
        const leases = await res.json();

        for (const lease of leases) {
          await supabase
            .from('lease_contracts')
            .upsert({
              vermietify_id: lease.id,
              unit_id: lease.unit_id,
              tenant_id: lease.tenant_id,
              start_date: lease.start_date,
              end_date: lease.end_date,
              base_rent: lease.base_rent
            })
            .eq('vermietify_id', lease.id);
        }

        return Response.json({
          success: true,
          synced: leases.length,
          type: 'leases'
        });
      }
    }

    if (action === 'export') {
      // Export operating cost statement to Vermietify
      const { data: statement } = await supabase
        .from('operating_cost_statements')
        .select('*')
        .eq('id', statement_id)
        .single();

      if (!statement) {
        return Response.json({ error: 'Statement not found' }, { status: 404 });
      }

      const { data: results } = await supabase
        .from('operating_cost_tenant_results')
        .select('*')
        .eq('statement_id', statement_id);

      // Send to Vermietify API
      const exportRes = await fetch(`${VERMIETIFY_API}/operating-costs`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${vermietifyToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          building_id: statement.property_id,
          accounting_year: statement.accounting_year,
          period_start: statement.period_start,
          period_end: statement.period_end,
          results: results
        })
      });

      if (!exportRes.ok) {
        return Response.json({
          error: 'Export to Vermietify failed'
        }, { status: 400 });
      }

      // Log in audit
      await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          action: 'export_to_vermietify',
          resource: 'statement',
          resource_id: statement_id,
          status: 'success'
        });

      return Response.json({
        success: true,
        message: 'Statement exported to Vermietify'
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Vermietify sync error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});