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

    const { statement_id, tenant_result_ids, send_method = 'email' } = await req.json();

    if (!statement_id || !tenant_result_ids || tenant_result_ids.length === 0) {
      return new Response(
        JSON.stringify({ error: 'statement_id and tenant_result_ids required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Load statement and property from Supabase
    const [{ data: statement }, { data: property }] = await Promise.all([
      supabase.from('operating_cost_statements').select('*').eq('id', statement_id).single(),
      supabase.from('properties').select('*').eq('id', statement_id).single()
    ]);

    const results = [];
    const letterxpressOrders = [];

    for (const resultId of tenant_result_ids) {
      try {
        const { data: tenantResult } = await supabase
          .from('operating_cost_tenant_results')
          .select('*')
          .eq('id', resultId)
          .single();

        const { data: tenant } = tenantResult?.tenant_id 
          ? await supabase.from('tenants').select('*').eq('id', tenantResult.tenant_id).single()
          : { data: null };

        if (!tenant) {
          continue; // Skip vacancies
        }

        // Generate PDF
        const pdfResponse = await base44.functions.invoke('generateOperatingCostPDF', {
          statement_id,
          tenant_result_id: resultId
        });

        const pdfUrl = pdfResponse.data.pdf_url;

        // Send via Email
        if (send_method === 'email' || send_method === 'both') {
          try {
            await base44.integrations.Core.SendEmail({
              to: tenant.email,
              subject: `Nebenkostenabrechnung ${new Date(statement.period_start).getFullYear()} - ${property.name}`,
              body: `
Lieber ${tenant.first_name},

anbei erhalten Sie die Nebenkostenabrechnung für ${property.name} für das Jahr ${new Date(statement.period_start).getFullYear()}.

${tenantResult.result > 0 
  ? `Sie schulden noch ${tenantResult.result.toFixed(2)} €.` 
  : tenantResult.result < 0 
  ? `Ihnen wird ${Math.abs(tenantResult.result).toFixed(2)} € gutgeschrieben.`
  : 'Es besteht ein ausgeglichenes Verhältnis.'}

Die vollständige Abrechnung finden Sie im angehängten PDF-Dokument.

Mit freundlichen Grüßen,
Hausverwaltung ${property.name}
              `
            });

            results.push({
              tenant_id: tenant.id,
              method: 'email',
              status: 'sent',
              email: tenant.email
            });
          } catch (emailError) {
            console.error(`Email send error for ${tenant.email}:`, emailError);
            results.push({
              tenant_id: tenant.id,
              method: 'email',
              status: 'failed',
              error: emailError.message
            });
          }
        }

        // Send via LetterXpress
        if (send_method === 'letter' || send_method === 'both') {
          try {
            // Prepare LetterXpress data
            const letterxpressPayload = {
              recipient: {
                salutation: tenant.first_name ? 'Herr/Frau' : '',
                firstname: tenant.first_name || '',
                lastname: tenant.last_name || '',
                street: tenant.address || '',
                postal_code: tenant.postal_code || '',
                city: tenant.city || '',
                country: 'DE'
              },
              document: {
                title: `Nebenkostenabrechnung ${new Date(statement.period_start).getFullYear()}`,
                pdf_url: pdfUrl
              },
              print: 'color',
              dispatch: 'standard',
              envelope: 'window'
            };

            // Call LetterXpress API
            const letterxpressResponse = await fetch('https://api.letterxpress.de/v1/orders', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Deno.env.get('LETTERXPRESS_API_KEY')}`
              },
              body: JSON.stringify(letterxpressPayload)
            });

            if (!letterxpressResponse.ok) {
              throw new Error(`LetterXpress API error: ${letterxpressResponse.statusText}`);
            }

            const letterxpressData = await letterxpressResponse.json();

            results.push({
              tenant_id: tenant.id,
              method: 'letter',
              status: 'sent',
              letterxpress_order_id: letterxpressData.id,
              letterxpress_price: letterxpressData.price
            });

            letterxpressOrders.push(letterxpressData);
          } catch (letterError) {
            console.error(`LetterXpress error for ${tenant.last_name}:`, letterError);
            results.push({
              tenant_id: tenant.id,
              method: 'letter',
              status: 'failed',
              error: letterError.message
            });
          }
        }

        // Update tenant result in Supabase
        await supabase
          .from('operating_cost_tenant_results')
          .update({
            sent_via: send_method,
            sent_at: new Date().toISOString()
          })
          .eq('id', resultId);
      } catch (error) {
        console.error(`Error processing result ${resultId}:`, error);
        results.push({
          result_id: resultId,
          status: 'failed',
          error: error.message
        });
      }
    }

    // Calculate total costs
    let totalLetterxpressCosts = 0;
    letterxpressOrders.forEach(order => {
      totalLetterxpressCosts += order.price || 0;
    });

    return new Response(
      JSON.stringify({
        success: true,
        results,
        letterxpress_total_cost: totalLetterxpressCosts,
        letterxpress_orders: letterxpressOrders.length
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Send error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});