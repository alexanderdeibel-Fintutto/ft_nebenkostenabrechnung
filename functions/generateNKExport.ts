import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

/**
 * Generiert verschiedene Export-Formate für NK-Abrechnung
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { statement_id, format } = await req.json();

    // format: 'excel', 'pdf', 'sepxml', 'individual_pdfs'

    const { data: statement } = await supabase
      .from('operating_cost_statements')
      .select('*')
      .eq('id', statement_id)
      .single();

    const { data: results } = await supabase
      .from('operating_cost_tenant_results')
      .select('*')
      .eq('statement_id', statement_id);

    if (format === 'excel') {
      // Erstelle Excel mit allen Daten
      const csvContent = generateExcelCSV(statement, results);
      return new Response(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="NK-Abrechnung-${statement_id}.csv"`
        }
      });
    }

    if (format === 'sepxml') {
      // Erstelle SEPA-XML für Banktransfers
      const sepXml = generateSEPAXML(statement, results, user.email);
      return new Response(sepXml, {
        headers: {
          'Content-Type': 'application/xml',
          'Content-Disposition': `attachment; filename="SEPA-${statement_id}.xml"`
        }
      });
    }

    return Response.json({
      success: true,
      message: `Export in Format ${format} vorbereitet`
    });

  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function generateExcelCSV(statement, results) {
  const lines = [
    ['Nebenkostenabrechnung'],
    [`Periode: ${statement.period_start} - ${statement.period_end}`],
    [],
    ['Einheit', 'Mieter', 'Gesamtkosten', 'Vorauszahlungen', 'Nachzahlung', 'Neue Vorauszahlung']
  ];

  results.forEach(result => {
    lines.push([
      result.unit_id || '',
      result.tenant_id || 'Leerstand',
      (result.total_costs || 0).toFixed(2),
      (result.total_prepayments || 0).toFixed(2),
      (result.result || 0).toFixed(2),
      (result.suggested_new_prepayment || 0).toFixed(2)
    ]);
  });

  lines.push([]);
  lines.push(['GESAMT', '', statement.total_costs.toFixed(2), statement.total_prepayments.toFixed(2), statement.total_result.toFixed(2)]);

  return lines.map(line => line.join(',')).join('\n');
}

function generateSEPAXML(statement, results, creatorEmail) {
  // Vereinfachte SEPA-XML für Debtor Direct Debits
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.008.003.02">
  <CstmrDrctDbtInitn>
    <GrpHdr>
      <MsgId>${statement.id}</MsgId>
      <CreDtTm>${new Date().toISOString()}</CreDtTm>
      <NbOfTxns>${results.length}</NbOfTxns>
      <CtrlSum>${results.reduce((s, r) => s + (r.result || 0), 0).toFixed(2)}</CtrlSum>
      <InitgPty>
        <Nm>Hausverwaltung</Nm>
        <ContactDetails>
          <EmailAdr>${creatorEmail}</EmailAdr>
        </ContactDetails>
      </InitgPty>
    </GrpHdr>
    <PmtInfo>
      <PmtInfoId>${statement.id}-001</PmtInfoId>
      <PmtMtd>DD</PmtMtd>`;

  results.forEach((result, idx) => {
    if (result.result > 0) { // Nur Nachzahlungen
      xml += `
      <DrctDbtTxnInf>
        <PmtId>
          <InstrId>${statement.id}-${idx}</InstrId>
        </PmtId>
        <InstdAmt Ccy="EUR">${result.result.toFixed(2)}</InstdAmt>
        <Dbtr>
          <Nm>Einheit ${result.unit_id}</Nm>
        </Dbtr>
      </DrctDbtTxnInf>`;
    }
  });

  xml += `
    </PmtInfo>
  </CstmrDrctDbtInitn>
</Document>`;

  return xml;
}