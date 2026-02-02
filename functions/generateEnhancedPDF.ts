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
      inputs,
      results,
      marketData,
      designConfig = {},
      format = 'download'
    } = await req.json();

    // Design-Konfiguration mit Defaults
    const design = {
      primaryColor: designConfig.primaryColor || '#a855f7',
      accentColor: designConfig.accentColor || '#f97316',
      logoUrl: designConfig.logoUrl || null,
      companyName: designConfig.companyName || 'FinTuttO',
      ...designConfig
    };

    // PDF erstellen mit jsPDF
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 10;

    // Hilfsfunktion für Seitenwechsel
    const newPageIfNeeded = (requiredHeight = 50) => {
      if (yPosition + requiredHeight > pageHeight - 10) {
        doc.addPage();
        yPosition = 10;
        addPageHeader();
      }
    };

    // Header auf jeder Seite
    const addPageHeader = () => {
      doc.setFillColor(parseInt(design.primaryColor.slice(1, 3), 16), parseInt(design.primaryColor.slice(3, 5), 16), parseInt(design.primaryColor.slice(5, 7), 16));
      doc.rect(0, 0, pageWidth, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text(design.companyName + ' - Mietrendite-Report', 10, 6);
    };

    addPageHeader();

    // Titel
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Mietrendite-Analyse', 10, yPosition + 5);
    yPosition += 15;

    // Datum und Adresse
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(`Analysiert am: ${new Date().toLocaleDateString('de-DE')}`, 10, yPosition);
    if (inputs.address) {
      doc.text(`Immobilie: ${inputs.address}`, 10, yPosition + 5);
    }
    yPosition += 12;

    // ===== KURZANALYSE =====
    newPageIfNeeded(40);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(parseInt(design.primaryColor.slice(1, 3), 16), parseInt(design.primaryColor.slice(3, 5), 16), parseInt(design.primaryColor.slice(5, 7), 16));
    doc.text('1. Kurzanalyse', 10, yPosition);
    yPosition += 8;

    // Schnelle Kennzahlen in Box
    doc.setDrawColor(168, 85, 247);
    doc.setFillColor(243, 232, 255);
    doc.rect(10, yPosition, pageWidth - 20, 35, 'FD');

    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(40, 40, 40);
    doc.text('Wichtigste Kennzahlen:', 15, yPosition + 5);

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    const quickFacts = [
      `Kaufpreis: ${(inputs.kaufpreis || 0).toLocaleString('de-DE')} €`,
      `Brutto-Rendite: ${(results?.bruttoRendite || 0).toFixed(2)}%`,
      `Netto-Rendite: ${(results?.nettoRendite || 0).toFixed(2)}%`,
      `Eigenkapitalrendite: ${(results?.eigenkapitalrendite || 0).toFixed(2)}%`
    ];

    quickFacts.forEach((fact, i) => {
      doc.text(fact, 15, yPosition + 10 + i * 5);
    });

    yPosition += 40;

    // ===== DETAILLIERTE RENDITEBERECHNUNG =====
    newPageIfNeeded(60);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(parseInt(design.primaryColor.slice(1, 3), 16), parseInt(design.primaryColor.slice(3, 5), 16), parseInt(design.primaryColor.slice(5, 7), 16));
    doc.text('2. Detaillierte Renditeberechnung', 10, yPosition);
    yPosition += 8;

    // Kaufkosten
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(40, 40, 40);
    doc.text('Kaufkosten:', 10, yPosition);
    yPosition += 5;

    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    const costItems = [
      ['Kaufpreis', inputs.kaufpreis],
      ['Makler & Notarkosten', inputs.nebenkosten_kauf],
      ['Grunderwerbsteuer', inputs.grunderwerbsteuer],
      ['Sonstige Kosten', inputs.renovierungskosten]
    ];

    costItems.forEach(([label, value]) => {
      doc.text(label + ':', 15, yPosition);
      doc.text((value || 0).toLocaleString('de-DE') + ' €', pageWidth - 30, yPosition, { align: 'right' });
      yPosition += 4;
    });

    yPosition += 3;
    doc.setFont(undefined, 'bold');
    doc.text('GESAMTINVESTITION:', 15, yPosition);
    doc.text(((inputs.kaufpreis + (inputs.nebenkosten_kauf || 0) + (inputs.grunderwerbsteuer || 0) + (inputs.renovierungskosten || 0)) || 0).toLocaleString('de-DE') + ' €', pageWidth - 30, yPosition, { align: 'right' });
    yPosition += 8;

    // Mieteinnahmen
    newPageIfNeeded(40);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(40, 40, 40);
    doc.text('Jährliche Mieteinnahmen:', 10, yPosition);
    yPosition += 5;

    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text(`Kaltmiete pro Monat: ${(inputs.miete_kalt || 0).toLocaleString('de-DE')} €`, 15, yPosition);
    doc.text(`Jährlich (Brutto): ${((inputs.miete_kalt || 0) * 12).toLocaleString('de-DE')} €`, 15, yPosition + 4);
    yPosition += 12;

    // Betriebskosten
    doc.setFont(undefined, 'bold');
    doc.setTextColor(40, 40, 40);
    doc.text('Jährliche Betriebskosten:', 10, yPosition);
    yPosition += 5;

    doc.setFont(undefined, 'normal');
    const opexItems = [
      ['Instandhaltung', inputs.instandhaltung_jaehrlich],
      ['Verwaltungskosten', inputs.verwaltungskosten],
      ['Versicherung', inputs.versicherung],
      ['Makler Mieter', inputs.makler_mieter]
    ];

    opexItems.forEach(([label, value]) => {
      doc.text(label + ':', 15, yPosition);
      doc.text((value || 0).toLocaleString('de-DE') + ' €', pageWidth - 30, yPosition, { align: 'right' });
      yPosition += 4;
    });

    // ===== FINANZIERUNGSDETAILS =====
    if (results?.finanzierung) {
      newPageIfNeeded(50);
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(parseInt(design.primaryColor.slice(1, 3), 16), parseInt(design.primaryColor.slice(3, 5), 16), parseInt(design.primaryColor.slice(5, 7), 16));
      doc.text('3. Finanzierungsdetails', 10, yPosition);
      yPosition += 8;

      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(40, 40, 40);

      const finItems = [
        ['Eigenkapital', results.finanzierung.eigenkapital],
        ['Kreditbetrag', results.finanzierung.kreditbetrag],
        ['Zinssatz (%)', results.finanzierung.sollzinssatz],
        ['Laufzeit (Jahre)', results.finanzierung.laufzeit],
        ['Monatliche Rate', results.finanzierung.monatlicheratenbetrag]
      ];

      finItems.forEach(([label, value]) => {
        doc.text(label + ':', 15, yPosition);
        doc.text(String(value || 0).toLocaleString('de-DE'), pageWidth - 30, yPosition, { align: 'right' });
        yPosition += 4;
      });
    }

    // ===== MARKTANALYSE =====
    if (marketData?.data) {
      newPageIfNeeded(50);
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(parseInt(design.primaryColor.slice(1, 3), 16), parseInt(design.primaryColor.slice(3, 5), 16), parseInt(design.primaryColor.slice(5, 7), 16));
      doc.text('4. Marktanalyse - ' + (marketData.region || 'Region'), 10, yPosition);
      yPosition += 8;

      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(40, 40, 40);

      doc.setFillColor(243, 232, 255);
      doc.rect(10, yPosition, pageWidth - 20, 25, 'FD');

      doc.text(`Ø Rendite in der Region: ${marketData.data.avgBrutoRendite}%`, 15, yPosition + 5);
      doc.text(`Ø Kaufpreis/m²: ${marketData.data.avgKaufpreis.toLocaleString('de-DE')} €`, 15, yPosition + 10);
      doc.text(`Leerstandsquote: ${marketData.data.leerstandsquote}%`, 15, yPosition + 15);
      doc.text(`Markttrend: ${marketData.data.trend === 'steigend' ? 'Steigend' : 'Stabil'} (+${marketData.data.priceChange}% YoY)`, 15, yPosition + 20);

      yPosition += 30;
    }

    // Footer
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(8);
    doc.text('Dieser Report wurde mit ' + design.companyName + ' erstellt.', 10, pageHeight - 5);

    // PDF als Blob oder zurückgeben für Download
    const pdfBlob = doc.output('arraybuffer');

    if (format === 'email') {
      // PDF für Email vorbereiten
      const fileName = `Mietrendite_${new Date().toISOString().slice(0, 10)}.pdf`;
      
      // File hochladen
      const uploadResponse = await base44.integrations.Core.UploadFile({
        file: Buffer.from(pdfBlob)
      });

      // Email versenden
      await base44.integrations.Core.SendEmail({
        to: user.email,
        subject: 'Ihre Mietrendite-Analyse von ' + design.companyName,
        body: `Liebe/r ${user.full_name},\n\nanbei finden Sie Ihre detaillierte Mietrendite-Analyse.\n\nBeste Grüße,\n${design.companyName}`
      });

      return Response.json({
        success: true,
        message: 'PDF wurde an ' + user.email + ' versendet',
        fileUrl: uploadResponse.file_url
      });
    }

    // Download format
    return new Response(pdfBlob, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename=Mietrendite_' + new Date().toISOString().slice(0, 10) + '.pdf'
      }
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});