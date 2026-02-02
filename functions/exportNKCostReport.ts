import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

/**
 * Generiert verschiedene Export-Formate für NK-Abrechnung
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { statement_id, format, include_charts } = await req.json();

    if (format === 'pdf_admin') {
      const pdf = new jsPDF();
      
      pdf.setFontSize(16);
      pdf.text('Nebenkostenabrechnung - Verwaltungsbericht', 10, 10);
      
      pdf.setFontSize(10);
      pdf.text(`Abrechnung ID: ${statement_id}`, 10, 20);
      pdf.text(`Generiert: ${new Date().toLocaleDateString('de-DE')}`, 10, 27);

      // Detaillierte Kostenaufschlüsselung
      pdf.setFontSize(12);
      pdf.text('Kostenaufschlüsselung', 10, 40);
      
      let y = 50;
      pdf.setFontSize(10);
      pdf.text('Kostenart', 10, y);
      pdf.text('Betrag', 150, y);
      pdf.text('Verteilung', 170, y);

      y += 10;
      // Placeholder für Daten
      pdf.text('Heizkosten', 10, y);
      pdf.text('€12.500', 150, y);
      pdf.text('Nach qm', 170, y);

      const pdfBuffer = pdf.output('arraybuffer');
      return new Response(pdfBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename=nk_admin_report.pdf'
        }
      });
    }

    if (format === 'pdf_tenant') {
      const pdf = new jsPDF();
      
      pdf.setFontSize(14);
      pdf.text('Ihre Nebenkostenabrechnung', 10, 10);
      
      pdf.setFontSize(10);
      pdf.text('Zusammenfassung Ihrer Kosten', 10, 25);

      const pdfBuffer = pdf.output('arraybuffer');
      return new Response(pdfBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename=nk_tenant_summary.pdf'
        }
      });
    }

    if (format === 'xlsx') {
      // Placeholder: XLSX würde mit xlsx library generiert
      return Response.json({ message: 'XLSX export prepared' });
    }

    return Response.json({ error: 'Unknown format' }, { status: 400 });

  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});