import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import jsPDF from 'npm:jspdf@4.0.0';
import html2canvas from 'npm:html2canvas@1.4.1';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { results, inputs } = body;

    if (!results || !inputs) {
      return Response.json({ error: 'Missing results or inputs' }, { status: 400 });
    }

    // Create PDF with jsPDF
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 20;

    // Set font
    pdf.setFont('Helvetica');

    // Header
    pdf.setFontSize(24);
    pdf.setTextColor(79, 70, 229); // Indigo
    pdf.text('🏠 Mietrendite-Analyse', 20, yPosition);
    yPosition += 15;

    // Date
    pdf.setFontSize(10);
    pdf.setTextColor(107, 114, 128); // Gray
    pdf.text(`Erstellt: ${new Date().toLocaleDateString('de-DE')}`, 20, yPosition);
    yPosition += 10;

    // Divider
    pdf.setDrawColor(229, 231, 235);
    pdf.line(20, yPosition, pageWidth - 20, yPosition);
    yPosition += 10;

    // Key Metrics Section
    pdf.setFontSize(14);
    pdf.setTextColor(17, 24, 39); // Dark Gray
    pdf.text('📊 Kennzahlen', 20, yPosition);
    yPosition += 10;

    // Create metrics table
    const metrics = [
      ['Brutto-Rendite', `${results.bruttoRendite.toFixed(2)}%`],
      ['Netto-Rendite', `${results.nettoRendite.toFixed(2)}%`],
      ['Kaufpreisfaktor', `${results.kaufpreisfaktor.toFixed(1)}x`],
      ['Cashflow/Monat', `${results.cashflowMonatlich.toLocaleString('de-DE')} €`],
      ['Kaufpreis', `${results.kaufpreis.toLocaleString('de-DE')} €`],
      ['Gesamtinvestition', `${results.gesamtinvestition.toLocaleString('de-DE')} €`],
      ['Jahresmiete', `${results.jahresMietEinnahmen.toLocaleString('de-DE')} €`]
    ];

    pdf.setFontSize(11);
    metrics.forEach((row, idx) => {
      pdf.setTextColor(idx % 2 === 0 ? 17, 24, 39 : 75, 85, 99);
      pdf.text(row[0], 20, yPosition);
      pdf.text(row[1], pageWidth - 60, yPosition, { align: 'right' });
      yPosition += 8;
    });

    yPosition += 5;

    // Costs Section
    if (yPosition > pageHeight - 50) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(14);
    pdf.setTextColor(17, 24, 39);
    pdf.text('💰 Kosten', 20, yPosition);
    yPosition += 10;

    const costs = [
      ['Kaufnebenkosten', `${results.kaufnebenkosten.toLocaleString('de-DE')} €`],
      ['Instandhaltung/Jahr', `${results.instandhaltung_jahrl.toLocaleString('de-DE')} €`],
      ['Verwaltung/Jahr', `${results.verwaltung_jahrl.toLocaleString('de-DE')} €`],
      ['Versicherung/Jahr', `${results.versicherung_jahrl.toLocaleString('de-DE')} €`],
      ['Gesamtkosten/Jahr', `${results.gesamtJahreskosten.toLocaleString('de-DE')} €`]
    ];

    pdf.setFontSize(11);
    costs.forEach((row, idx) => {
      pdf.setTextColor(idx % 2 === 0 ? 17, 24, 39 : 75, 85, 99);
      pdf.text(row[0], 20, yPosition);
      pdf.text(row[1], pageWidth - 60, yPosition, { align: 'right' });
      yPosition += 8;
    });

    yPosition += 5;

    // Financing Section (if applicable)
    if (inputs.darlehensumme && parseFloat(inputs.darlehensumme) > 0) {
      if (yPosition > pageHeight - 50) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(14);
      pdf.setTextColor(17, 24, 39);
      pdf.text('🏦 Finanzierung', 20, yPosition);
      yPosition += 10;

      const financing = [
        ['Eigenkapital', `${parseFloat(inputs.eigenkapital || 0).toLocaleString('de-DE')} €`],
        ['Darlehensumme', `${parseFloat(inputs.darlehensumme).toLocaleString('de-DE')} €`],
        ['Zinssatz', `${parseFloat(inputs.zinssatz || 0).toFixed(2)}%`],
        ['Laufzeit', `${parseFloat(inputs.laufzeitJahre || 30)} Jahre`],
        ['Eigenkapitalrendite', `${results.ekRendite.toFixed(2)}%`]
      ];

      pdf.setFontSize(11);
      financing.forEach((row, idx) => {
        pdf.setTextColor(idx % 2 === 0 ? 17, 24, 39 : 75, 85, 99);
        pdf.text(row[0], 20, yPosition);
        pdf.text(row[1], pageWidth - 60, yPosition, { align: 'right' });
        yPosition += 8;
      });
    }

    // Footer
    pdf.setFontSize(9);
    pdf.setTextColor(156, 163, 175); // Light Gray
    pdf.text('FinTuttO - Mietrendite-Rechner', 20, pageHeight - 10);
    pdf.text(`Seite 1`, pageWidth - 30, pageHeight - 10, { align: 'right' });

    // Generate PDF
    const pdfBytes = pdf.output('arraybuffer');

    return new Response(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename=mietrendite-analyse.pdf'
      }
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});