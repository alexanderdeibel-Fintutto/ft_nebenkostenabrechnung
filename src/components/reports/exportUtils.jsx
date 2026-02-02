import { jsPDF } from 'jspdf';

export const formatCurrency = (value) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(value);
};

export const formatPercent = (value) => {
  return `${value?.toFixed(2)}%`;
};

export const exportToPDF = async (scenario, config) => {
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

  // Header
  doc.setFontSize(22);
  doc.setTextColor(31, 41, 55);
  doc.text(config.title, 20, yPos);
  yPos += 10;

  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Erstellt am ${new Date().toLocaleDateString('de-DE')}`, 20, yPos);
  yPos += 5;
  doc.text(`Analysezeitraum: ${config.timePeriod} Jahre`, 20, yPos);
  yPos += 15;

  // Scenario Information
  doc.setFontSize(14);
  doc.setTextColor(31, 41, 55);
  doc.text('Szenario-Information', 20, yPos);
  yPos += 8;

  doc.setFontSize(10);
  doc.text(`Titel: ${scenario.title}`, 20, yPos);
  yPos += 6;
  if (scenario.property_address) {
    doc.text(`Adresse: ${scenario.property_address}`, 20, yPos);
    yPos += 6;
  }
  doc.text(`Kaufpreis: ${formatCurrency(scenario.inputs?.kaufpreis || 0)}`, 20, yPos);
  yPos += 10;

  // Overview Section
  if (config.includeOverview) {
    checkPageBreak(40);
    doc.setFontSize(14);
    doc.setTextColor(31, 41, 55);
    doc.text('Übersicht & Kernkennzahlen', 20, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.text(`Brutto-Rendite: ${formatPercent(scenario.results?.bruttoRendite_gesamt)}`, 20, yPos);
    yPos += 6;
    doc.text(`Netto-Rendite: ${formatPercent(scenario.results?.nettoRendite)}`, 20, yPos);
    yPos += 6;
    doc.text(`Eigenkapitalrendite: ${formatPercent(scenario.results?.eigenkapitalrendite)}`, 20, yPos);
    yPos += 6;
    doc.text(`Cashflow/Jahr: ${formatCurrency(scenario.results?.cashflow_jahr || 0)}`, 20, yPos);
    yPos += 6;
    doc.text(`Cashflow/Monat: ${formatCurrency(scenario.results?.cashflow_monatlich || 0)}`, 20, yPos);
    yPos += 10;
  }

  // Financing Section
  if (config.includeFinancing) {
    checkPageBreak(40);
    doc.setFontSize(14);
    doc.text('Finanzierungsanalyse', 20, yPos);
    yPos += 8;

    const darlehensbetrag = (scenario.inputs?.kaufpreis || 0) - (scenario.inputs?.eigenkapital || 0);
    doc.setFontSize(10);
    doc.text(`Darlehensbetrag: ${formatCurrency(darlehensbetrag)}`, 20, yPos);
    yPos += 6;
    doc.text(`Sollzins: ${formatPercent(scenario.inputs?.sollzins)}`, 20, yPos);
    yPos += 6;
    doc.text(`Tilgung: ${formatPercent(scenario.inputs?.tilgung)}`, 20, yPos);
    yPos += 6;
    doc.text(`Zinskosten/Jahr: ${formatCurrency(scenario.results?.zinskosten_jahr || 0)}`, 20, yPos);
    yPos += 6;
    doc.text(`Tilgung/Jahr: ${formatCurrency(scenario.results?.tilgung_jahr || 0)}`, 20, yPos);
    yPos += 10;
  }

  // Cashflow Section
  if (config.includeCashflow) {
    checkPageBreak(50);
    doc.setFontSize(14);
    doc.text('Cashflow-Analyse', 20, yPos);
    yPos += 8;

    doc.setFontSize(10);
    const jahresmiete = (scenario.inputs?.kaltmiete_monat || 0) * 12;
    const verwaltung = (scenario.inputs?.kaufpreis || 0) * (scenario.inputs?.verwaltungskosten_prozent || 0) / 100;
    const instandhaltung = (scenario.inputs?.kaufpreis || 0) * (scenario.inputs?.instandhaltung_prozent || 0) / 100;

    doc.text(`Einnahmen`, 20, yPos);
    yPos += 6;
    doc.text(`  Jahresmiete: ${formatCurrency(jahresmiete)}`, 25, yPos);
    yPos += 8;

    doc.text(`Ausgaben`, 20, yPos);
    yPos += 6;
    doc.text(`  Verwaltung: ${formatCurrency(verwaltung)}`, 25, yPos);
    yPos += 6;
    doc.text(`  Instandhaltung: ${formatCurrency(instandhaltung)}`, 25, yPos);
    yPos += 10;
  }

  // Sensitivity Section
  if (config.includeSensitivity) {
    checkPageBreak(40);
    doc.setFontSize(14);
    doc.text('Sensitivitätsanalyse', 20, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.text('Optimistisches Szenario: +15% Rendite', 20, yPos);
    yPos += 6;
    doc.text('Basisszenario: Aktuelle Kennzahlen', 20, yPos);
    yPos += 6;
    doc.text('Pessimistisches Szenario: -10% Rendite', 20, yPos);
    yPos += 10;
  }

  // NPV Section
  if (config.includeNPV) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.text('Kapitalwertanalyse (NPV)', 20, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.text(`Analysezeitraum: ${config.timePeriod} Jahre`, 20, yPos);
    yPos += 6;
    doc.text('Diskontierungssatz: 5%', 20, yPos);
    yPos += 6;
    doc.text('Berechnungen basieren auf prognostizierten Cashflows', 20, yPos);
    yPos += 10;
  }

  // Footer
  doc.setTextColor(107, 114, 128);
  doc.setFontSize(8);
  doc.text('FinTuttO Immobilienanalyse | tools.fintutto.de', 20, pageHeight - 10);
  doc.text(`Seite ${doc.internal.getCurrentPageInfo().pageNumber}`, pageWidth - 30, pageHeight - 10);

  // Save
  const filename = `${config.title.replace(/\s+/g, '-')}_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
};

export const exportToCSV = async (scenario, config) => {
  const rows = [];

  // Header
  rows.push(['FinTuttO Immobilienanalyse']);
  rows.push([config.title]);
  rows.push([`Erstellt am: ${new Date().toLocaleDateString('de-DE')}`]);
  rows.push([`Analysezeitraum: ${config.timePeriod} Jahre`]);
  rows.push([]);

  // Scenario Info
  rows.push(['Szenario-Information']);
  rows.push(['Titel', scenario.title]);
  if (scenario.property_address) {
    rows.push(['Adresse', scenario.property_address]);
  }
  rows.push(['Kaufpreis', scenario.inputs?.kaufpreis || 0]);
  rows.push([]);

  // Overview
  if (config.includeOverview) {
    rows.push(['Übersicht & Kennzahlen']);
    rows.push(['Kennzahl', 'Wert']);
    rows.push(['Brutto-Rendite (%)', scenario.results?.bruttoRendite_gesamt?.toFixed(2)]);
    rows.push(['Netto-Rendite (%)', scenario.results?.nettoRendite?.toFixed(2)]);
    rows.push(['Eigenkapitalrendite (%)', scenario.results?.eigenkapitalrendite?.toFixed(2)]);
    rows.push(['Cashflow/Jahr (€)', scenario.results?.cashflow_jahr || 0]);
    rows.push(['Cashflow/Monat (€)', scenario.results?.cashflow_monatlich || 0]);
    rows.push([]);
  }

  // Financing
  if (config.includeFinancing) {
    rows.push(['Finanzierungsanalyse']);
    const darlehensbetrag = (scenario.inputs?.kaufpreis || 0) - (scenario.inputs?.eigenkapital || 0);
    rows.push(['Darlehensbetrag (€)', darlehensbetrag]);
    rows.push(['Sollzins (%)', scenario.inputs?.sollzins]);
    rows.push(['Tilgung (%)', scenario.inputs?.tilgung]);
    rows.push(['Zinskosten/Jahr (€)', scenario.results?.zinskosten_jahr || 0]);
    rows.push(['Tilgung/Jahr (€)', scenario.results?.tilgung_jahr || 0]);
    rows.push([]);
  }

  // Cashflow Details
  if (config.includeCashflow) {
    rows.push(['Cashflow-Analyse']);
    rows.push(['Position', 'Betrag (€/Jahr)']);
    const jahresmiete = (scenario.inputs?.kaltmiete_monat || 0) * 12;
    const verwaltung = (scenario.inputs?.kaufpreis || 0) * (scenario.inputs?.verwaltungskosten_prozent || 0) / 100;
    const instandhaltung = (scenario.inputs?.kaufpreis || 0) * (scenario.inputs?.instandhaltung_prozent || 0) / 100;
    
    rows.push(['Jahresmiete', jahresmiete]);
    rows.push(['Verwaltungskosten', -verwaltung]);
    rows.push(['Instandhaltung', -instandhaltung]);
    rows.push([]);

    // Yearly projection
    rows.push(['Jahresprognose']);
    rows.push(['Jahr', 'Einnahmen (€)', 'Ausgaben (€)', 'Cashflow (€)']);
    for (let year = 1; year <= Math.min(config.timePeriod, 10); year++) {
      const income = jahresmiete * Math.pow(1.02, year - 1);
      const expenses = (verwaltung + instandhaltung) * Math.pow(1.015, year - 1);
      const cf = income - expenses - (scenario.results?.zinskosten_jahr || 0) - (scenario.results?.tilgung_jahr || 0);
      rows.push([year, income.toFixed(0), expenses.toFixed(0), cf.toFixed(0)]);
    }
    rows.push([]);
  }

  // Convert to CSV
  const csvContent = rows.map(row => row.join(';')).join('\n');
  
  // Download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  const filename = `${config.title.replace(/\s+/g, '-')}_${new Date().toISOString().split('T')[0]}.csv`;
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};