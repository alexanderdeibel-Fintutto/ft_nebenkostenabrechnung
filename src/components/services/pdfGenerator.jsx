/**
 * PDF Generator für Mietrendite-Rechner
 * Erstellt professionelle PDF-Berichte
 */

import jsPDF from 'jspdf';

/**
 * Berechnung als PDF generieren
 */
export async function generateCalculationPdf({
  title,
  inputData,
  resultData
}) {
  const doc = new jsPDF();
  let yPos = 20;

  // Header mit Logo/Branding
  doc.setFontSize(24);
  doc.setTextColor(59, 130, 246); // Blue
  doc.text('FinTuttO Mietrendite-Rechner', 20, yPos);
  
  yPos += 15;
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Erstellt am ${new Date().toLocaleDateString('de-DE')}`, 20, yPos);
  
  yPos += 15;

  // Titel der Berechnung
  doc.setFontSize(18);
  doc.setTextColor(0);
  doc.text(title, 20, yPos);
  
  yPos += 15;

  // Trennlinie
  doc.setDrawColor(200);
  doc.line(20, yPos, 190, yPos);
  yPos += 10;

  // Eingabedaten
  doc.setFontSize(14);
  doc.setTextColor(59, 130, 246);
  doc.text('Eingabedaten', 20, yPos);
  yPos += 10;

  doc.setFontSize(10);
  doc.setTextColor(0);
  
  const inputEntries = [
    { label: 'Kaufpreis', value: formatCurrency(inputData.kaufpreis) },
    { label: 'Nebenkosten', value: formatCurrency(inputData.nebenkosten) },
    { label: 'Kaltmiete (mtl.)', value: formatCurrency(inputData.kaltmiete_monatlich) },
    { label: 'Hausgeld (mtl.)', value: formatCurrency(inputData.hausgeld_monatlich) },
    { label: 'Instandhaltung (mtl.)', value: formatCurrency(inputData.instandhaltung_monatlich) },
    { label: 'Sonstige Kosten (mtl.)', value: formatCurrency(inputData.sonstige_kosten_monatlich) },
    { label: 'Bundesland', value: inputData.bundesland || '-' }
  ];

  if (inputData.finanzierung_aktiviert) {
    inputEntries.push(
      { label: 'Eigenkapital', value: formatCurrency(inputData.eigenkapital) },
      { label: 'Darlehenssumme', value: formatCurrency(inputData.darlehenssumme) },
      { label: 'Zinssatz', value: formatPercent(inputData.zinssatz) },
      { label: 'Tilgung', value: formatPercent(inputData.tilgung) }
    );
  }

  inputEntries.forEach(entry => {
    doc.text(`${entry.label}:`, 25, yPos);
    doc.text(entry.value, 120, yPos, { align: 'right' });
    yPos += 7;
  });

  yPos += 5;

  // Neue Seite wenn nötig
  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  }

  // Trennlinie
  doc.setDrawColor(200);
  doc.line(20, yPos, 190, yPos);
  yPos += 10;

  // Ergebnisse
  doc.setFontSize(14);
  doc.setTextColor(59, 130, 246);
  doc.text('Ergebnisse', 20, yPos);
  yPos += 10;

  doc.setFontSize(10);
  doc.setTextColor(0);

  const resultEntries = [
    { label: 'Bruttomietrendite', value: formatPercent(resultData.bruttoRendite_gesamt), highlight: true },
    { label: 'Nettomietrendite', value: formatPercent(resultData.nettoRendite), highlight: true },
    { label: 'Jahres-Kaltmiete', value: formatCurrency(resultData.jahres_kaltmiete) },
    { label: 'Jährliche Kosten', value: formatCurrency(resultData.jaehrliche_kosten) },
    { label: 'Netto-Cashflow (Jahr)', value: formatCurrency(resultData.netto_cashflow) }
  ];

  if (inputData.finanzierung_aktiviert) {
    resultEntries.push(
      { label: 'Eigenkapitalrendite', value: formatPercent(resultData.eigenkapitalrendite), highlight: true },
      { label: 'Monatliche Rate', value: formatCurrency(resultData.monatliche_rate) },
      { label: 'Jährlicher Kapitaldienst', value: formatCurrency(resultData.jaehrlicher_kapitaldienst) },
      { label: 'Cashflow nach Finanzierung', value: formatCurrency(resultData.cashflow_nach_finanzierung) }
    );
  }

  resultEntries.forEach(entry => {
    if (entry.highlight) {
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
    } else {
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
    }
    
    doc.text(`${entry.label}:`, 25, yPos);
    doc.text(entry.value, 120, yPos, { align: 'right' });
    yPos += entry.highlight ? 9 : 7;
  });

  yPos += 10;

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `Seite ${i} von ${pageCount} • Erstellt mit FinTuttO Mietrendite-Rechner • www.fintutto.de`,
      105,
      285,
      { align: 'center' }
    );
  }

  // PDF als Blob zurückgeben
  return doc.output('blob');
}

function formatCurrency(value) {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(value);
}

function formatPercent(value) {
  if (value === null || value === undefined || isNaN(value)) return '-';
  return `${(value * 100).toFixed(2)}%`;
}

export default {
  generateCalculationPdf
};