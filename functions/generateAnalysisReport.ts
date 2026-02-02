import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@2.5.2';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(value);
};

const formatPercent = (value) => {
  return `${value?.toFixed(2)}%`;
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scenario, config } = await req.json();

    if (!scenario || !config) {
      return Response.json({ error: 'Missing scenario or config' }, { status: 400 });
    }

    // Generate PDF
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPos = 20;

    // Helper function to add new page if needed
    const checkPageBreak = (neededSpace = 20) => {
      if (yPos + neededSpace > pageHeight - 20) {
        doc.addPage();
        yPos = 20;
        return true;
      }
      return false;
    };

    // Header with logo
    doc.setFontSize(24);
    doc.setTextColor(139, 92, 246); // Purple
    doc.text('FinTuttO', 20, yPos);
    yPos += 12;

    doc.setFontSize(18);
    doc.setTextColor(31, 41, 55);
    doc.text(config.title, 20, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text(`Erstellt am ${new Date().toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}`, 20, yPos);
    yPos += 5;
    doc.text(`Analysezeitraum: ${config.timePeriod} Jahre`, 20, yPos);
    yPos += 15;

    // Scenario Information Box
    doc.setDrawColor(229, 231, 235);
    doc.setFillColor(249, 250, 251);
    doc.rect(20, yPos, pageWidth - 40, 30, 'FD');
    yPos += 8;

    doc.setFontSize(12);
    doc.setTextColor(31, 41, 55);
    doc.text('Szenario-Information', 25, yPos);
    yPos += 7;

    doc.setFontSize(10);
    doc.text(`Titel: ${scenario.title}`, 25, yPos);
    yPos += 5;
    if (scenario.property_address) {
      doc.text(`Adresse: ${scenario.property_address}`, 25, yPos);
      yPos += 5;
    }
    doc.text(`Kaufpreis: ${formatCurrency(scenario.inputs?.kaufpreis || 0)}`, 25, yPos);
    yPos += 15;

    // Overview Section
    if (config.includeOverview) {
      checkPageBreak(60);
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text('1. Übersicht & Kernkennzahlen', 20, yPos);
      yPos += 10;

      // Metrics table
      const metrics = [
        ['Brutto-Rendite', formatPercent(scenario.results?.bruttoRendite_gesamt), 'purple'],
        ['Netto-Rendite', formatPercent(scenario.results?.nettoRendite), 'orange'],
        ['Eigenkapitalrendite', formatPercent(scenario.results?.eigenkapitalrendite), 'blue'],
        ['Cashflow/Jahr', formatCurrency(scenario.results?.cashflow_jahr || 0), 'green'],
        ['Cashflow/Monat', formatCurrency(scenario.results?.cashflow_monatlich || 0), 'green']
      ];

      doc.setFontSize(10);
      metrics.forEach(([label, value, color]) => {
        doc.setTextColor(107, 114, 128);
        doc.text(label + ':', 25, yPos);
        
        // Color coding
        if (color === 'purple') doc.setTextColor(139, 92, 246);
        else if (color === 'orange') doc.setTextColor(249, 115, 22);
        else if (color === 'blue') doc.setTextColor(59, 130, 246);
        else if (color === 'green') doc.setTextColor(34, 197, 94);
        
        doc.setFont(undefined, 'bold');
        doc.text(value, 90, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 6;
      });
      yPos += 10;
    }

    // Financing Section
    if (config.includeFinancing) {
      checkPageBreak(50);
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text('2. Finanzierungsanalyse', 20, yPos);
      yPos += 10;

      const darlehensbetrag = (scenario.inputs?.kaufpreis || 0) - (scenario.inputs?.eigenkapital || 0);
      
      doc.setFontSize(10);
      doc.setTextColor(107, 114, 128);
      doc.text('Darlehensbetrag:', 25, yPos);
      doc.setTextColor(31, 41, 55);
      doc.text(formatCurrency(darlehensbetrag), 90, yPos);
      yPos += 6;

      doc.setTextColor(107, 114, 128);
      doc.text('Sollzins:', 25, yPos);
      doc.setTextColor(31, 41, 55);
      doc.text(formatPercent(scenario.inputs?.sollzins), 90, yPos);
      yPos += 6;

      doc.setTextColor(107, 114, 128);
      doc.text('Tilgung:', 25, yPos);
      doc.setTextColor(31, 41, 55);
      doc.text(formatPercent(scenario.inputs?.tilgung), 90, yPos);
      yPos += 6;

      doc.setTextColor(107, 114, 128);
      doc.text('Zinskosten/Jahr:', 25, yPos);
      doc.setTextColor(249, 115, 22);
      doc.text(formatCurrency(scenario.results?.zinskosten_jahr || 0), 90, yPos);
      yPos += 6;

      doc.setTextColor(107, 114, 128);
      doc.text('Tilgung/Jahr:', 25, yPos);
      doc.setTextColor(139, 92, 246);
      doc.text(formatCurrency(scenario.results?.tilgung_jahr || 0), 90, yPos);
      yPos += 15;
    }

    // Cashflow Section
    if (config.includeCashflow) {
      checkPageBreak(70);
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text('3. Cashflow-Analyse', 20, yPos);
      yPos += 10;

      const jahresmiete = (scenario.inputs?.kaltmiete_monat || 0) * 12;
      const verwaltung = (scenario.inputs?.kaufpreis || 0) * (scenario.inputs?.verwaltungskosten_prozent || 0) / 100;
      const instandhaltung = (scenario.inputs?.kaufpreis || 0) * (scenario.inputs?.instandhaltung_prozent || 0) / 100;

      doc.setFontSize(11);
      doc.setTextColor(34, 197, 94);
      doc.text('Einnahmen', 25, yPos);
      yPos += 7;

      doc.setFontSize(10);
      doc.setTextColor(107, 114, 128);
      doc.text('Jahresmiete:', 30, yPos);
      doc.setTextColor(31, 41, 55);
      doc.text(formatCurrency(jahresmiete), 90, yPos);
      yPos += 10;

      doc.setFontSize(11);
      doc.setTextColor(239, 68, 68);
      doc.text('Ausgaben', 25, yPos);
      yPos += 7;

      doc.setFontSize(10);
      doc.setTextColor(107, 114, 128);
      doc.text('Verwaltung:', 30, yPos);
      doc.setTextColor(31, 41, 55);
      doc.text(formatCurrency(verwaltung), 90, yPos);
      yPos += 6;

      doc.text('Instandhaltung:', 30, yPos);
      doc.text(formatCurrency(instandhaltung), 90, yPos);
      yPos += 15;
    }

    // Sensitivity Section
    if (config.includeSensitivity) {
      checkPageBreak(50);
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text('4. Sensitivitätsanalyse', 20, yPos);
      yPos += 10;

      doc.setFontSize(10);
      doc.setTextColor(34, 197, 94);
      doc.text('✓ Optimistisches Szenario:', 25, yPos);
      doc.setTextColor(107, 114, 128);
      doc.text('+15% höhere Rendite bei günstigen Bedingungen', 30, yPos + 5);
      yPos += 12;

      doc.setTextColor(59, 130, 246);
      doc.text('→ Basisszenario:', 25, yPos);
      doc.setTextColor(107, 114, 128);
      doc.text('Aktuelle Kennzahlen bei realistischen Annahmen', 30, yPos + 5);
      yPos += 12;

      doc.setTextColor(239, 68, 68);
      doc.text('✗ Pessimistisches Szenario:', 25, yPos);
      doc.setTextColor(107, 114, 128);
      doc.text('-10% niedrigere Rendite bei ungünstigen Bedingungen', 30, yPos + 5);
      yPos += 15;
    }

    // NPV Section
    if (config.includeNPV) {
      checkPageBreak(40);
      doc.setFontSize(14);
      doc.setTextColor(139, 92, 246);
      doc.text('5. Kapitalwertanalyse (NPV)', 20, yPos);
      yPos += 10;

      doc.setFontSize(10);
      doc.setTextColor(107, 114, 128);
      doc.text(`Analysezeitraum: ${config.timePeriod} Jahre`, 25, yPos);
      yPos += 6;
      doc.text('Diskontierungssatz: 5%', 25, yPos);
      yPos += 6;
      doc.text('Berechnungen basieren auf prognostizierten Cashflows', 25, yPos);
      yPos += 6;
      doc.text('und erwarteter Wertentwicklung der Immobilie.', 25, yPos);
      yPos += 15;
    }

    // Disclaimer
    checkPageBreak(30);
    doc.setFillColor(254, 243, 199);
    doc.rect(20, yPos, pageWidth - 40, 25, 'F');
    yPos += 6;

    doc.setFontSize(9);
    doc.setTextColor(161, 98, 7);
    doc.text('⚠ Wichtiger Hinweis:', 25, yPos);
    yPos += 5;
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('Diese Analyse dient ausschließlich zu Informationszwecken und stellt keine', 25, yPos);
    yPos += 4;
    doc.text('Anlageberatung dar. Bitte konsultieren Sie einen Finanzberater vor', 25, yPos);
    yPos += 4;
    doc.text('Investitionsentscheidungen.', 25, yPos);

    // Footer on all pages
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text('FinTuttO Immobilienanalyse | tools.fintutto.de | © 2026 FinTuttO', 20, pageHeight - 10);
      doc.text(`Seite ${i} von ${totalPages}`, pageWidth - 35, pageHeight - 10);
    }

    // Convert to buffer
    const pdfBuffer = doc.output('arraybuffer');

    // Upload to storage
    const filename = `report_${scenario.id || Date.now()}_${Date.now()}.pdf`;
    const uploadResult = await base44.asServiceRole.integrations.Core.UploadFile({
      file: new Uint8Array(pdfBuffer)
    });

    return Response.json({
      success: true,
      pdf_url: uploadResult.file_url,
      filename: filename
    });

  } catch (error) {
    console.error('Report generation error:', error);
    return Response.json({
      error: error.message,
      details: 'Failed to generate report'
    }, { status: 500 });
  }
});