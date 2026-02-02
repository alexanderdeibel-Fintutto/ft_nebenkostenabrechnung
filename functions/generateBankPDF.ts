import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@2.5.2';

/**
 * Zentrale PDF-Generierung für alle Rechner-Apps
 * Erstellt professionelles PDF für Bankgespräch
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const input = await req.json();

    // Validierung
    if (!input.objekt || !input.ergebnisse || !input.finanzierung) {
      return Response.json({
        error: 'objekt, ergebnisse und finanzierung sind erforderlich'
      }, { status: 400 });
    }

    // Helper Funktionen
    const formatEuro = (value) => {
      return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    };

    const sanitizeFilename = (text) => {
      return text.replace(/[^a-zA-Z0-9-_]/g, '_').substring(0, 50);
    };

    // PDF erstellen
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // === SEITE 1: Übersicht ===
    
    // Header mit Gradient-Effekt (simuliert durch Rechtecke)
    doc.setFillColor(79, 70, 229); // Indigo
    doc.rect(0, 0, pageWidth, 50, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text('Renditeanalyse', 20, 25);
    
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(input.objekt.adresse || 'Immobilie', 20, 35);
    doc.text(`Erstellt am: ${input.erstellt_am || new Date().toLocaleDateString('de-DE')}`, 20, 42);

    // Zurück zu schwarzer Schrift
    doc.setTextColor(0, 0, 0);

    // Objektdaten Box
    let yPos = 65;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, yPos, pageWidth - 30, 35, 3, 3, 'F');
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Objektdaten', 20, yPos + 8);
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Wohnfläche: ${input.objekt.wohnflaeche || 'N/A'} m²`, 20, yPos + 18);
    doc.text(`Baujahr: ${input.objekt.baujahr || 'N/A'}`, 20, yPos + 26);
    doc.text(`Kaufpreis: ${formatEuro(input.objekt.kaufpreis)}`, 105, yPos + 18);
    doc.text(`Gesamtinvestition: ${formatEuro(input.ergebnisse.gesamtinvestition || input.objekt.kaufpreis)}`, 105, yPos + 26);

    // Rendite-Kennzahlen (Hero)
    yPos = 115;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Rendite-Kennzahlen', 20, yPos);

    // Drei Spalten für Hauptkennzahlen
    yPos += 10;
    const colWidth = (pageWidth - 40) / 3;
    
    // Brutto-Rendite
    doc.setFillColor(220, 252, 231);
    doc.roundedRect(15, yPos, colWidth - 5, 25, 2, 2, 'F');
    doc.setFontSize(20);
    doc.setTextColor(34, 197, 94);
    doc.setFont(undefined, 'bold');
    doc.text(`${input.ergebnisse.brutto_rendite?.toFixed(2) || '0.00'}%`, 20, yPos + 15);
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.setFont(undefined, 'normal');
    doc.text('Brutto-Rendite', 20, yPos + 21);

    // Netto-Rendite
    const col2X = 15 + colWidth;
    doc.setFillColor(219, 234, 254);
    doc.roundedRect(col2X, yPos, colWidth - 5, 25, 2, 2, 'F');
    doc.setFontSize(20);
    doc.setTextColor(59, 130, 246);
    doc.setFont(undefined, 'bold');
    doc.text(`${input.ergebnisse.netto_rendite?.toFixed(2) || '0.00'}%`, col2X + 5, yPos + 15);
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.setFont(undefined, 'normal');
    doc.text('Netto-Rendite', col2X + 5, yPos + 21);

    // EK-Rendite
    const col3X = 15 + colWidth * 2;
    doc.setFillColor(243, 232, 255);
    doc.roundedRect(col3X, yPos, colWidth - 5, 25, 2, 2, 'F');
    doc.setFontSize(20);
    doc.setTextColor(168, 85, 247);
    doc.setFont(undefined, 'bold');
    doc.text(`${input.ergebnisse.ek_rendite?.toFixed(2) || '0.00'}%`, col3X + 5, yPos + 15);
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.setFont(undefined, 'normal');
    doc.text('EK-Rendite', col3X + 5, yPos + 21);

    // Weitere Kennzahlen
    doc.setTextColor(0, 0, 0);
    yPos += 40;
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Cashflow: ${formatEuro(input.ergebnisse.cashflow_monat || 0)}/Monat`, 20, yPos);
    doc.text(`Kaufpreisfaktor: ${input.ergebnisse.kaufpreisfaktor?.toFixed(1) || 'N/A'}`, 105, yPos);

    // Finanzierungsstruktur
    yPos += 15;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Finanzierung', 20, yPos);

    yPos += 5;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, yPos, pageWidth - 30, 30, 3, 3, 'F');

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Eigenkapital: ${formatEuro(input.finanzierung.eigenkapital)}`, 20, yPos + 10);
    doc.text(`Darlehen: ${formatEuro(input.finanzierung.darlehen)}`, 20, yPos + 18);
    doc.text(`Rate: ${formatEuro(input.finanzierung.rate_monat)}/Monat`, 20, yPos + 26);
    
    doc.text(`Zinssatz: ${input.finanzierung.zinssatz}%`, 105, yPos + 10);
    doc.text(`Tilgung: ${input.finanzierung.tilgung}%`, 105, yPos + 18);
    doc.text(`Zinsbindung: ${input.finanzierung.zinsbindung || 10} Jahre`, 105, yPos + 26);

    // === SEITE 2: Prognose (falls vorhanden) ===
    if (input.prognose?.jahresdetails) {
      doc.addPage();
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Prognose-Entwicklung', 20, 20);

      // Zusammenfassung
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      let py = 35;
      doc.text(`Endwert Immobilie: ${formatEuro(input.prognose.zusammenfassung?.endwert_immobilie || 0)}`, 20, py);
      py += 7;
      doc.text(`Restschuld: ${formatEuro(input.prognose.zusammenfassung?.restschuld_ende || 0)}`, 20, py);
      py += 7;
      doc.text(`Vermögen: ${formatEuro(input.prognose.zusammenfassung?.vermoegen_ende || 0)}`, 20, py);
      py += 7;
      doc.text(`Gesamtrendite p.a.: ${input.prognose.zusammenfassung?.gesamtrendite_pa?.toFixed(2) || '0.00'}%`, 20, py);

      // Tabelle (erste 10 Jahre)
      py += 15;
      const jahre = input.prognose.jahresdetails.slice(0, 10);
      
      doc.setFontSize(8);
      doc.setFont(undefined, 'bold');
      doc.text('Jahr', 20, py);
      doc.text('Miete', 40, py);
      doc.text('Cashflow', 70, py);
      doc.text('Immobilienwert', 105, py);
      doc.text('Restschuld', 145, py);
      
      py += 5;
      doc.setFont(undefined, 'normal');
      
      jahre.forEach((jahr) => {
        doc.text(jahr.jahr.toString(), 20, py);
        doc.text(formatEuro(jahr.miete), 40, py);
        doc.text(formatEuro(jahr.cashflow), 70, py);
        doc.text(formatEuro(jahr.immobilienwert), 105, py);
        doc.text(formatEuro(jahr.restschuld), 145, py);
        py += 5;
        
        if (py > 270) return; // Seitenende
      });
    }

    // === SEITE 3: Steuer (falls vorhanden) ===
    if (input.steuer) {
      doc.addPage();
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Steuerliche Betrachtung', 20, 20);

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      let sy = 35;
      
      doc.text(`AfA-Basis: ${formatEuro(input.steuer.afa_basis || 0)}`, 20, sy);
      sy += 7;
      doc.text(`AfA-Satz: ${input.steuer.afa_satz || 2.0}%`, 20, sy);
      sy += 7;
      doc.text(`AfA pro Jahr: ${formatEuro(input.steuer.afa_jahresbetrag || 0)}`, 20, sy);
      sy += 10;
      doc.text(`Steuerersparnis durch AfA: ${formatEuro(input.steuer.steuerersparnis_durch_afa || 0)}`, 20, sy);
      sy += 7;
      doc.text(`Cashflow nach Steuern: ${formatEuro(input.steuer.cashflow_nach_steuern_monat || 0)}/Monat`, 20, sy);
    }

    // Footer auf allen Seiten
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Erstellt mit FinTuttO Tools | ${input.erstellt_am || new Date().toLocaleDateString('de-DE')} | Seite ${i}/${pageCount}`,
        20, pageHeight - 10
      );
      doc.text(
        'Diese Berechnung dient nur zur Orientierung und ersetzt keine professionelle Beratung.',
        20, pageHeight - 5
      );
    }

    // PDF als ArrayBuffer
    const pdfBytes = doc.output('arraybuffer');
    const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
    
    // Dateiname
    const filename = `Renditeanalyse_${sanitizeFilename(input.objekt.adresse || 'Immobilie')}_${input.erstellt_am || new Date().toISOString().split('T')[0]}.pdf`;

    // In Storage hochladen (über Core.UploadFile)
    const uploadResult = await base44.integrations.Core.UploadFile({
      file: pdfBlob
    });

    return Response.json({
      success: true,
      pdf_url: uploadResult.file_url,
      pdf_filename: filename,
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 Tage
    });

  } catch (error) {
    console.error('PDF Generation Fehler:', error);
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
});