import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@4.0.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pdfType, data, title, design, isMobile } = await req.json();

    if (!['basic', 'visual', 'bank'].includes(pdfType)) {
      return Response.json({ error: 'Invalid PDF type' }, { status: 400 });
    }

    // Farben aus Design oder Defaults
    const primaryColor = design?.colors?.primary || '#6366f1';
    const [r, g, b] = hexToRgb(primaryColor);
    
    const doc = new jsPDF('p', 'mm', isMobile ? 'a4' : 'a4');
    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = isMobile ? 20 : 15;

    // Logo wenn vorhanden
    if (design?.logoUrl) {
      try {
        const imgResponse = await fetch(design.logoUrl);
        const imgBlob = await imgResponse.blob();
        const imgUrl = await blobToBase64(imgBlob);
        doc.addImage(imgUrl, 'PNG', isMobile ? 20 : 15, 8, 30, 15);
      } catch (e) {
        console.warn('Logo nicht ladbar:', e);
      }
    }

    // Deckblatt
    doc.setFillColor(r, g, b);
    doc.rect(0, isMobile ? 30 : 0, pageWidth, 80, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(isMobile ? 28 : 32);
    doc.text('Mietrendite-Analyse', pageWidth / 2, isMobile ? 55 : 30, { align: 'center' });
    doc.setFontSize(isMobile ? 12 : 14);
    doc.text(title || 'Immobilien-Bewertung', pageWidth / 2, isMobile ? 70 : 50, { align: 'center' });

    // Adresse
    doc.setFontSize(isMobile ? 10 : 11);
    doc.text(data.address || 'Keine Adresse', pageWidth / 2, isMobile ? 85 : 65, { align: 'center' });

    // Wasserzeichen
    if (design?.watermark?.enabled) {
      addWatermark(doc, design.watermark, pageWidth, pageHeight);
    }

    // Generiert am
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    doc.text(`Generiert am: ${new Date().toLocaleDateString('de-DE')}`, pageWidth / 2, pageHeight - 10, { align: 'center' });

    doc.addPage();
    yPosition = 15;
    doc.setTextColor(0, 0, 0);

    // BASIC CONTENT (immer)
    doc.setFontSize(16);
    doc.setTextColor(99, 102, 241);
    doc.text('Zusammenfassung', 15, yPosition);
    yPosition += 12;

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    
    const basicData = [
      ['Kaufpreis:', `${data.kaufpreis?.toLocaleString('de-DE')} €`],
      ['Monatliche Miete:', `${data.monatlicheMiete?.toLocaleString('de-DE')} €`],
      ['Brutto-Rendite:', `${data.bruttoRendite?.toFixed(2)} %`],
      ['Netto-Rendite (nach Kosten):', `${data.nettoRendite?.toFixed(2)} %`],
      ['Kaufpreis-Faktor:', `${data.kaufpreisfaktor?.toFixed(1)}x`]
    ];

    basicData.forEach(([label, value]) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 15;
      }
      doc.text(label, 15, yPosition);
      doc.setFont(undefined, 'bold');
      doc.text(value, 110, yPosition);
      doc.setFont(undefined, 'normal');
      yPosition += 8;
    });

    // VISUAL CONTENT (visual + bank)
    if (pdfType === 'visual' || pdfType === 'bank') {
      yPosition += 5;
      doc.setFontSize(16);
      doc.setTextColor(99, 102, 241);
      doc.text('Detaillierte Analyse', 15, yPosition);
      yPosition += 12;

      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);

      const detailedData = [
        ['Kaufnebenkosten:', `${data.kaufnebenkosten?.toLocaleString('de-DE')} € (${((data.kaufnebenkosten / data.kaufpreis) * 100).toFixed(1)}%)`],
        ['Gesamt-Investition:', `${data.gesamtInvestition?.toLocaleString('de-DE')} €`],
        ['Jährliche Miete:', `${(data.monatlicheMiete * 12)?.toLocaleString('de-DE')} €`],
        ['Jährliche Kosten:', `${data.jährlicheKosten?.toLocaleString('de-DE')} €`],
        ['Jährlicher Cashflow:', `${data.jährlichCashflow?.toLocaleString('de-DE')} €`]
      ];

      detailedData.forEach(([label, value]) => {
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = 15;
        }
        doc.text(label, 15, yPosition);
        doc.setFont(undefined, 'bold');
        doc.text(value, 110, yPosition);
        doc.setFont(undefined, 'normal');
        yPosition += 8;
      });
    }

    // BANK PAKET CONTENT (nur bank)
    if (pdfType === 'bank') {
      yPosition += 10;
      
      // 10-Jahres-Prognose
      doc.addPage();
      yPosition = 15;
      doc.setFontSize(16);
      doc.setTextColor(99, 102, 241);
      doc.text('10-Jahres-Prognose', 15, yPosition);
      yPosition += 10;

      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);

      // Einfache Tabelle
      const headers = ['Jahr', 'Mieteinnahmen', 'Kosten', 'Cashflow', 'Restverschuldung'];
      const colWidth = 30;
      let xPos = 15;

      // Header
      doc.setFont(undefined, 'bold');
      doc.setFillColor(99, 102, 241);
      doc.setTextColor(255, 255, 255);
      headers.forEach(h => {
        doc.text(h, xPos, yPosition, { maxWidth: colWidth - 2 });
        xPos += colWidth;
      });

      yPosition += 8;
      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'normal');
      doc.setFillColor(240, 240, 240);

      // Daten (Years 0, 5, 10 für Platz)
      if (data.prognose) {
        [0, 5, 9].forEach((year, idx) => {
          const p = data.prognose[year];
          if (p) {
            if (idx % 2 === 0) doc.rect(15, yPosition - 6, pageWidth - 30, 8, 'F');
            
            xPos = 15;
            doc.text(`Jahr ${year}`, xPos, yPosition);
            xPos += colWidth;
            doc.text(p.mieteinnahmen?.toLocaleString('de-DE') || '-', xPos, yPosition);
            xPos += colWidth;
            doc.text(p.kosten?.toLocaleString('de-DE') || '-', xPos, yPosition);
            xPos += colWidth;
            doc.text(p.cashflow?.toLocaleString('de-DE') || '-', xPos, yPosition);
            xPos += colWidth;
            doc.text(p.restverschuldung?.toLocaleString('de-DE') || '-', xPos, yPosition);
            yPosition += 8;
          }
        });
      }

      // Steuer-Info
      yPosition += 10;
      doc.setFontSize(14);
      doc.setTextColor(99, 102, 241);
      doc.text('Steuerliche Analyse', 15, yPosition);
      yPosition += 8;

      doc.setFontSize(11);
      doc.setTextColor(0, 0, 0);
      if (data.steuer) {
        doc.text(`AfA pro Jahr: ${data.steuer.afaProJahr?.toLocaleString('de-DE')} €`, 15, yPosition);
        yPosition += 7;
        doc.text(`Steuerersparnis: ${data.steuer.steuerersparnis?.toLocaleString('de-DE')} €/Jahr`, 15, yPosition);
        yPosition += 7;
        doc.text(`Cashflow nach Steuern: ${data.steuer.cashflowNachSteuern?.toLocaleString('de-DE')} €/Jahr`, 15, yPosition);
      }

      // Bank-Anschreiben Template
      doc.addPage();
      yPosition = 15;
      doc.setFontSize(12);
      doc.text('Checkliste für Bankgespräch', 15, yPosition);
      yPosition += 10;

      const checklist = [
        '☐ Aktuelle Kontoauszüge (letzte 3 Monate)',
        '☐ Steuererklärung (letzte 2 Jahre)',
        '☐ Nachweis über Eigenkapital',
        '☐ Diese Analyse-Dokumentation',
        '☐ Exposé der Immobilie',
        '☐ Aktuelle Schritte zum Finanzierungsantrag'
      ];

      doc.setFontSize(11);
      checklist.forEach(item => {
        doc.text(item, 15, yPosition);
        yPosition += 7;
      });
    }

    // Generate PDF
    const pdfBytes = doc.output('arraybuffer');
    const buffer = new Uint8Array(pdfBytes);

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Mietrendite-${pdfType}-${Date.now()}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF Generation Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

// Helper: Hex zu RGB
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [99, 102, 241];
}

// Helper: Blob zu Base64
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Helper: Wasserzeichen hinzufügen
function addWatermark(doc, watermark, pageWidth, pageHeight) {
  const originalAlpha = doc.globalAlpha;
  doc.setTextColor(200, 200, 200);
  doc.setFont(undefined, 'bold');
  doc.setFontSize(100);
  
  const text = watermark.text || 'ENTWURF';
  const angle = watermark.angle || 45;
  const opacity = watermark.opacity || 0.15;
  
  // Mehrmals für bessere Abdeckung
  const positions = [
    [pageWidth / 2, pageHeight / 3],
    [pageWidth / 2, (pageHeight * 2) / 3]
  ];
  
  positions.forEach(([x, y]) => {
    doc.setDrawColor(200, 200, 200);
    doc.setFont(undefined, 'bold');
    doc.setFontSize(80);
    doc.setTextColor(200, 200, 200, Math.round(opacity * 255));
    
    // Save state
    const originalState = doc.state;
    
    // Rotate text
    doc.text(text, x, y, {
      align: 'center',
      angle: angle,
      maxWidth: pageWidth * 0.8
    });
  });
}