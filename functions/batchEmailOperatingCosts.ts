import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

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

    const {
      statement_id,
      tenant_results_ids,
      include_payment_info = true,
      custom_message = ''
    } = await req.json();

    if (!statement_id || !tenant_results_ids?.length) {
      return Response.json({
        error: 'statement_id and tenant_results_ids required'
      }, { status: 400 });
    }

    // Fetch statement & results
    const { data: statement } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    if (!statement) {
      return Response.json({ error: 'Statement not found' }, { status: 404 });
    }

    // Fetch tenant results with tenant email
    const { data: results } = await supabase
      .from('operating_cost_tenant_results')
      .select(`
        *,
        tenants (email, first_name, last_name),
        units (name)
      `)
      .in('id', tenant_results_ids);

    if (!results?.length) {
      return Response.json({
        error: 'No tenant results found'
      }, { status: 404 });
    }

    let sentCount = 0;
    let failedCount = 0;
    const errors = [];

    // Send emails in batches
    for (const result of results) {
      try {
        const tenantEmail = result.tenants?.email;
        if (!tenantEmail) {
          failedCount++;
          errors.push(`Keine Email für ${result.units?.name}`);
          continue;
        }

        const resultAmount = result.result >= 0
          ? `**Nachzahlung: €${result.result.toFixed(2)}**`
          : `**Guthaben: €${Math.abs(result.result).toFixed(2)}**`;

        const emailBody = `
Lieber ${result.tenants?.first_name},

anbei erhalten Sie Ihre NK-Abrechnung für den Zeitraum ${statement.period_start} bis ${statement.period_end}.

**Ihre Ergebnis:**
${resultAmount}

Geleistete Vorauszahlungen: €${result.total_prepayments?.toFixed(2) || '0.00'}
Betriebskosten: €${result.total_costs?.toFixed(2) || '0.00'}

${include_payment_info ? `
**Zahlungsinfo:**
- Bei Nachzahlung: Überweisen Sie bitte bis zum 15.02.2026
- Bei Guthaben: Auszahlung erfolgt bis 31.01.2026
- Kontoverbindung: [siehe Abrechnung]
` : ''}

${custom_message ? `\n${custom_message}\n` : ''}

Mit freundlichen Grüßen,
Ihre Hausverwaltung
        `.trim();

        await base44.integrations.Core.SendEmail({
          to: tenantEmail,
          subject: `NK-Abrechnung ${statement.accounting_year} - Wohnung ${result.units?.name}`,
          body: emailBody
        });

        sentCount++;

        // Log in audit
        await supabase
          .from('audit_logs')
          .insert({
            user_id: user.id,
            action: 'send_operating_cost_email',
            resource: 'tenant_result',
            resource_id: result.id,
            status: 'success'
          });
      } catch (error) {
        failedCount++;
        errors.push(`${result.units?.name}: ${error.message}`);
        console.error(`Failed to send email to ${result.tenants?.email}:`, error);
      }
    }

    return Response.json({
      success: true,
      sent: sentCount,
      failed: failedCount,
      total: results.length,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Batch email error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});