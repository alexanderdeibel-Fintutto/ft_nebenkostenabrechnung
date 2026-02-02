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

    const { statement_id, tenant_result_id } = await req.json();

    if (!statement_id) {
      return new Response(
        JSON.stringify({ error: 'statement_id required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Load statement and tenant result from Supabase
    const { data: statement, error: stmtError } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    if (stmtError || !statement) {
      return new Response(
        JSON.stringify({ error: 'Statement not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let tenantResult;
    if (tenant_result_id) {
      const { data } = await supabase
        .from('operating_cost_tenant_results')
        .select('*')
        .eq('id', tenant_result_id)
        .single();
      tenantResult = data;
    } else {
      const { data } = await supabase
        .from('operating_cost_tenant_results')
        .select('*')
        .eq('statement_id', statement_id)
        .limit(1);
      tenantResult = data?.[0];
    }

    if (!tenantResult) {
      return new Response(
        JSON.stringify({ error: 'No tenant result found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Load related data from Supabase
    const [{ data: unit }, { data: tenant }, { data: property }] = await Promise.all([
      supabase.from('units').select('*').eq('id', tenantResult.unit_id).single(),
      tenantResult.tenant_id 
        ? supabase.from('tenants').select('*').eq('id', tenantResult.tenant_id).single()
        : Promise.resolve({ data: null }),
      supabase.from('properties').select('*').eq('id', statement.property_id).single()
    ]);

    // Parse cost details
    const costDetails = JSON.parse(tenantResult.cost_details || '{}');

    // Generate HTML for PDF
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #4F46E5; padding-bottom: 20px; }
    .title { font-size: 24px; font-weight: bold; color: #4F46E5; }
    .subtitle { font-size: 14px; color: #666; margin-top: 5px; }
    .section { margin-bottom: 25px; }
    .section-title { font-size: 16px; font-weight: bold; color: #4F46E5; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
    th { text-align: left; padding: 10px; background-color: #f3f4f6; font-weight: bold; border-bottom: 2px solid #4F46E5; }
    td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
    .amount { text-align: right; }
    .summary-box { background-color: #f9fafb; border-left: 4px solid #4F46E5; padding: 15px; margin: 15px 0; }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .summary-row.total { font-weight: bold; font-size: 16px; border-top: 2px solid #4F46E5; padding-top: 8px; color: #4F46E5; }
    .summary-row.result { font-weight: bold; font-size: 18px; }
    .result-positive { color: #10b981; }
    .result-negative { color: #ef4444; }
    .info-box { background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px; font-size: 12px; color: #1e40af; }
    .footer { margin-top: 40px; font-size: 11px; color: #999; border-top: 1px solid #e5e7eb; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">NEBENKOSTENABRECHNUNG</div>
    <div class="subtitle">${property?.name || ''} | Abrechnungsjahr ${new Date(statement.period_start).getFullYear()}</div>
  </div>

  <div class="section">
    <div class="section-title">Abrechnungszeitraum</div>
    <table>
      <tr>
        <td><strong>Von:</strong></td>
        <td>${new Date(statement.period_start).toLocaleDateString('de-DE')}</td>
      </tr>
      <tr>
        <td><strong>Bis:</strong></td>
        <td>${new Date(statement.period_end).toLocaleDateString('de-DE')}</td>
      </tr>
      <tr>
        <td><strong>Tage:</strong></td>
        <td>${tenantResult.days_in_period}</td>
      </tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Mieteinheit & Mieter</div>
    <table>
      <tr>
        <td><strong>Einheit:</strong></td>
        <td>${unit?.name || 'Leerstand'}</td>
      </tr>
      <tr>
        <td><strong>Wohnfläche:</strong></td>
        <td>${unit?.area || 0} m²</td>
      </tr>
      ${tenant ? `
      <tr>
        <td><strong>Mieter:</strong></td>
        <td>${tenant.first_name} ${tenant.last_name}</td>
      </tr>
      ` : ''}
    </table>
  </div>

  <div class="section">
    <div class="section-title">Kostenaufschlüsselung</div>
    <table>
      <thead>
        <tr>
          <th>Kostenart</th>
          <th class="amount">Betrag (€)</th>
        </tr>
      </thead>
      <tbody>
        ${Object.entries(costDetails).map(([name, detail]) => `
        <tr>
          <td>${name}</td>
          <td class="amount">${parseFloat(detail.amount).toFixed(2)}</td>
        </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <div class="section">
    <div class="summary-box">
      <div class="summary-row">
        <span>Gesamte Betriebskosten:</span>
        <span>${tenantResult.total_costs.toFixed(2)} €</span>
      </div>
      <div class="summary-row">
        <span>Geleistete Vorauszahlungen:</span>
        <span>- ${tenantResult.total_prepayments.toFixed(2)} €</span>
      </div>
      <div class="summary-row total">
        <span>GESAMTERGEBNIS:</span>
        <span class="${tenantResult.result > 0 ? 'result-positive' : 'result-negative'}">
          ${tenantResult.result > 0 ? '+' : ''}${tenantResult.result.toFixed(2)} €
        </span>
      </div>
    </div>

    ${tenantResult.result > 0 ? `
    <div class="info-box">
      <strong>Nachzahlung erforderlich:</strong> Sie schulden ${tenantResult.result.toFixed(2)} € für den Abrechnungszeitraum.
    </div>
    ` : tenantResult.result < 0 ? `
    <div class="info-box">
      <strong>Guthaben:</strong> Ihnen werden ${Math.abs(tenantResult.result).toFixed(2)} € gutgeschrieben.
    </div>
    ` : ''}
  </div>

  ${tenantResult.suggested_new_prepayment ? `
  <div class="section">
    <div class="section-title">Neue Vorauszahlung</div>
    <div class="summary-box">
      <div class="summary-row">
        <span>Empfohlene monatliche Vorauszahlung:</span>
        <span><strong>${tenantResult.suggested_new_prepayment.toFixed(2)} €</strong></span>
      </div>
    </div>
  </div>
  ` : ''}

  <div class="footer">
    <p>Dieses Dokument wurde automatisch generiert. Bei Fragen kontaktieren Sie bitte die Hausverwaltung.</p>
    <p>Generiert am: ${new Date().toLocaleDateString('de-DE')} um ${new Date().toLocaleTimeString('de-DE')}</p>
  </div>
</body>
</html>
    `;

    // Generate PDF using Core integration
    const pdf = await base44.integrations.Core.GeneratePDF({
      html_content: html,
      filename: `NK_Abrechnung_${new Date(statement.period_start).getFullYear()}_${unit?.name || 'Leerstand'}.pdf`
    });

    return new Response(
      JSON.stringify({
        success: true,
        pdf_url: pdf.url,
        filename: pdf.filename
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('PDF generation error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});