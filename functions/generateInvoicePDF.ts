import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import jsPDF from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      invoice_number,
      amount,
      billing_period,
      due_date,
      plan_name = 'Premium'
    } = await req.json();

    if (!invoice_number || !amount) {
      return Response.json({ error: 'invoice_number and amount required' }, { status: 400 });
    }

    const doc = new jsPDF();

    // Header
    doc.setFontSize(16);
    doc.text('NK-Abrechnung', 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Rechnung', 20, 30);

    // Invoice Info
    doc.setTextColor(0);
    doc.setFontSize(11);
    doc.text(`Rechnungsnummer: ${invoice_number}`, 120, 30);
    doc.text(`Datum: ${new Date().toLocaleDateString('de-DE')}`, 120, 40);
    doc.text(`Fällig am: ${due_date}`, 120, 50);

    // Bill To
    doc.setFontSize(12);
    doc.text('Abrechnung an:', 20, 70);
    doc.setFontSize(10);
    doc.text(user.full_name, 20, 78);
    doc.text(user.email, 20, 85);

    // Line Items
    doc.setFontSize(11);
    doc.text('Leistung', 20, 110);
    doc.text('Zeitraum', 100, 110);
    doc.text('Betrag', 170, 110);

    doc.setDrawColor(200);
    doc.line(20, 113, 190, 113);

    doc.setFontSize(10);
    doc.text(plan_name + ' Abo', 20, 125);
    doc.text(billing_period || 'Monthly', 100, 125);
    doc.text(`€${amount.toFixed(2)}`, 170, 125);

    // Total
    doc.setDrawColor(200);
    doc.line(20, 135, 190, 135);
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text('Gesamtbetrag:', 120, 150);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(`€${amount.toFixed(2)}`, 170, 150);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('FinTuttO GmbH | Musterstraße 1 | 10115 Berlin | support@nk-abrechnung.de', 20, 270);
    doc.text('Steuernummer: DE123456789 | USt-IdNr: DE 123456789', 20, 276);

    const pdfBytes = doc.output('arraybuffer');

    // Upload to Base44 storage
    const uploadResponse = await base44.integrations.Core.UploadFile({
      file: pdfBytes
    });

    return Response.json({
      success: true,
      invoice_number: invoice_number,
      file_url: uploadResponse.file_url,
      amount: amount
    });
  } catch (error) {
    console.error('Invoice PDF error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});