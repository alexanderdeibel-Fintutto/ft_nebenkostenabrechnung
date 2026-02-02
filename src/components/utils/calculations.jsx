// ═══════════════════════════════════════════════════════════════════════════
// CALCULATIONS - FT_OCR_ZAEHLER
// Berechnungsfunktionen für alle Zählertypen und Verbrauchskosten
// ═══════════════════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════════════════
// STROMKOSTEN-BERECHNUNG
// ══════════════════════════════════════════════════════════════════════════

/**
 * Berechnet Stromkosten für Eintarif (ET) Zähler
 * @param {number} verbrauch - Verbrauch in kWh
 * @param {number} arbeitspreis - Arbeitspreis in ct/kWh
 * @param {number} grundpreis - Grundpreis in €/Jahr
 * @returns {object} Berechnungsergebnis mit Gesamtkosten, Arbeitskosten, Grundpreis
 */
export function calculateStromCostET(verbrauch, arbeitspreis, grundpreis = 0) {
  const arbeitskosten = (verbrauch * arbeitspreis) / 100; // ct -> €
  const gesamtkosten = arbeitskosten + grundpreis;
  
  return {
    verbrauch,
    arbeitskosten: parseFloat(arbeitskosten.toFixed(2)),
    grundpreis: parseFloat(grundpreis.toFixed(2)),
    gesamtkosten: parseFloat(gesamtkosten.toFixed(2)),
    durchschnittspreis: verbrauch > 0 ? parseFloat((gesamtkosten / verbrauch).toFixed(4)) : 0
  };
}

/**
 * Berechnet Stromkosten für Zweitarif (HT/NT) Zähler
 * @param {number} verbrauchHT - Verbrauch Hauptzeit in kWh
 * @param {number} verbrauchNT - Verbrauch Nebenzeit in kWh
 * @param {number} arbeitspreisHT - Arbeitspreis HT in ct/kWh
 * @param {number} arbeitspreisNT - Arbeitspreis NT in ct/kWh
 * @param {number} grundpreis - Grundpreis in €/Jahr
 * @returns {object} Detailliertes Berechnungsergebnis
 */
export function calculateStromCostHTNT(verbrauchHT, verbrauchNT, arbeitspreisHT, arbeitspreisNT, grundpreis = 0) {
  const arbeitskostenHT = (verbrauchHT * arbeitspreisHT) / 100;
  const arbeitskostenNT = (verbrauchNT * arbeitspreisNT) / 100;
  const gesamtVerbrauch = verbrauchHT + verbrauchNT;
  const gesamtArbeitskosten = arbeitskostenHT + arbeitskostenNT;
  const gesamtkosten = gesamtArbeitskosten + grundpreis;
  
  return {
    verbrauchHT,
    verbrauchNT,
    gesamtVerbrauch,
    arbeitskostenHT: parseFloat(arbeitskostenHT.toFixed(2)),
    arbeitskostenNT: parseFloat(arbeitskostenNT.toFixed(2)),
    gesamtArbeitskosten: parseFloat(gesamtArbeitskosten.toFixed(2)),
    grundpreis: parseFloat(grundpreis.toFixed(2)),
    gesamtkosten: parseFloat(gesamtkosten.toFixed(2)),
    durchschnittspreis: gesamtVerbrauch > 0 ? parseFloat((gesamtkosten / gesamtVerbrauch).toFixed(4)) : 0,
    htAnteil: gesamtVerbrauch > 0 ? parseFloat(((verbrauchHT / gesamtVerbrauch) * 100).toFixed(1)) : 0,
    ntAnteil: gesamtVerbrauch > 0 ? parseFloat(((verbrauchNT / gesamtVerbrauch) * 100).toFixed(1)) : 0
  };
}

// ══════════════════════════════════════════════════════════════════════════
// GASKOSTEN-BERECHNUNG (mit Zustandszahl + Brennwert)
// ══════════════════════════════════════════════════════════════════════════

/**
 * Berechnet Gaskosten mit korrekter Umrechnung m³ -> kWh
 * @param {number} verbrauchM3 - Verbrauch in m³
 * @param {number} zustandszahl - Zustandszahl (z.B. 0.95)
 * @param {number} brennwert - Brennwert in kWh/m³ (z.B. 10.3)
 * @param {number} arbeitspreis - Arbeitspreis in ct/kWh
 * @param {number} grundpreis - Grundpreis in €/Jahr
 * @returns {object} Berechnungsergebnis mit m³ und kWh
 */
export function calculateGasCost(verbrauchM3, zustandszahl = 0.95, brennwert = 10.3, arbeitspreis, grundpreis = 0) {
  // Formel: kWh = m³ × Zustandszahl × Brennwert
  const verbrauchKWh = verbrauchM3 * zustandszahl * brennwert;
  const arbeitskosten = (verbrauchKWh * arbeitspreis) / 100;
  const gesamtkosten = arbeitskosten + grundpreis;
  
  return {
    verbrauchM3,
    zustandszahl,
    brennwert,
    verbrauchKWh: parseFloat(verbrauchKWh.toFixed(2)),
    arbeitskosten: parseFloat(arbeitskosten.toFixed(2)),
    grundpreis: parseFloat(grundpreis.toFixed(2)),
    gesamtkosten: parseFloat(gesamtkosten.toFixed(2)),
    durchschnittspreisProKWh: verbrauchKWh > 0 ? parseFloat((gesamtkosten / verbrauchKWh).toFixed(4)) : 0,
    durchschnittspreisProM3: verbrauchM3 > 0 ? parseFloat((gesamtkosten / verbrauchM3).toFixed(4)) : 0
  };
}

// ══════════════════════════════════════════════════════════════════════════
// WASSERKOSTEN-BERECHNUNG (Frischwasser + Abwasser)
// ══════════════════════════════════════════════════════════════════════════

/**
 * Berechnet Wasserkosten inkl. Abwasser
 * @param {number} verbrauch - Verbrauch in m³
 * @param {number} frischwasserPreis - Frischwasser-Preis in €/m³
 * @param {number} abwasserPreis - Abwasser-Preis in €/m³
 * @param {number} grundpreis - Grundpreis in €/Jahr
 * @returns {object} Berechnungsergebnis
 */
export function calculateWaterCost(verbrauch, frischwasserPreis, abwasserPreis = 0, grundpreis = 0) {
  const frischwasserKosten = verbrauch * frischwasserPreis;
  const abwasserKosten = verbrauch * abwasserPreis;
  const arbeitskosten = frischwasserKosten + abwasserKosten;
  const gesamtkosten = arbeitskosten + grundpreis;
  
  return {
    verbrauch,
    frischwasserKosten: parseFloat(frischwasserKosten.toFixed(2)),
    abwasserKosten: parseFloat(abwasserKosten.toFixed(2)),
    arbeitskosten: parseFloat(arbeitskosten.toFixed(2)),
    grundpreis: parseFloat(grundpreis.toFixed(2)),
    gesamtkosten: parseFloat(gesamtkosten.toFixed(2)),
    durchschnittspreis: verbrauch > 0 ? parseFloat((gesamtkosten / verbrauch).toFixed(2)) : 0
  };
}

// ══════════════════════════════════════════════════════════════════════════
// WÄRMEPUMPEN-EFFIZIENZ (COP / JAZ)
// ══════════════════════════════════════════════════════════════════════════

/**
 * Berechnet COP (Coefficient of Performance) für Wärmepumpen
 * @param {number} waermeErzeugt - Erzeugte Wärme in kWh
 * @param {number} stromVerbrauch - Stromverbrauch in kWh
 * @returns {object} COP und weitere Kennzahlen
 */
export function calculateHeatPumpCOP(waermeErzeugt, stromVerbrauch) {
  const cop = stromVerbrauch > 0 ? waermeErzeugt / stromVerbrauch : 0;
  const effizienzProzent = cop > 0 ? ((cop - 1) / cop) * 100 : 0;
  
  return {
    waermeErzeugt,
    stromVerbrauch,
    cop: parseFloat(cop.toFixed(2)),
    effizienzProzent: parseFloat(effizienzProzent.toFixed(1)),
    bewertung: getCOPBewertung(cop)
  };
}

/**
 * Berechnet JAZ (Jahresarbeitszahl) für Wärmepumpen
 * @param {number} jahrWaerme - Jährliche Wärmeerzeugung in kWh
 * @param {number} jahrStrom - Jährlicher Stromverbrauch in kWh
 * @returns {object} JAZ und Kosteneffizienz
 */
export function calculateHeatPumpJAZ(jahrWaerme, jahrStrom) {
  const jaz = jahrStrom > 0 ? jahrWaerme / jahrStrom : 0;
  const effizienzProzent = jaz > 0 ? ((jaz - 1) / jaz) * 100 : 0;
  
  return {
    jahresWaerme: jahrWaerme,
    jahresStrom: jahrStrom,
    jaz: parseFloat(jaz.toFixed(2)),
    effizienzProzent: parseFloat(effizienzProzent.toFixed(1)),
    bewertung: getJAZBewertung(jaz)
  };
}

function getCOPBewertung(cop) {
  if (cop >= 4.5) return { text: 'Ausgezeichnet', color: 'green' };
  if (cop >= 4.0) return { text: 'Sehr gut', color: 'lightgreen' };
  if (cop >= 3.5) return { text: 'Gut', color: 'yellow' };
  if (cop >= 3.0) return { text: 'Befriedigend', color: 'orange' };
  return { text: 'Verbesserungsbedarf', color: 'red' };
}

function getJAZBewertung(jaz) {
  if (jaz >= 4.0) return { text: 'Ausgezeichnet', color: 'green' };
  if (jaz >= 3.5) return { text: 'Sehr gut', color: 'lightgreen' };
  if (jaz >= 3.0) return { text: 'Gut', color: 'yellow' };
  if (jaz >= 2.5) return { text: 'Befriedigend', color: 'orange' };
  return { text: 'Verbesserungsbedarf', color: 'red' };
}

// ══════════════════════════════════════════════════════════════════════════
// PHOTOVOLTAIK-ERTRAG (mit Eigenverbrauch)
// ══════════════════════════════════════════════════════════════════════════

/**
 * Berechnet PV-Ertrag und Wirtschaftlichkeit
 * @param {number} erzeugung - PV-Erzeugung in kWh
 * @param {number} eigenverbrauch - Eigenverbrauch in kWh
 * @param {number} strompreis - Strompreis in ct/kWh
 * @param {number} einspeiseverguetung - Einspeisevergütung in ct/kWh
 * @returns {object} Detaillierte Ertragsberechnung
 */
export function calculatePVYield(erzeugung, eigenverbrauch, strompreis, einspeiseverguetung) {
  const einspeisung = erzeugung - eigenverbrauch;
  
  // Ersparte Stromkosten durch Eigenverbrauch
  const ersparnis = (eigenverbrauch * strompreis) / 100;
  
  // Einnahmen durch Einspeisung
  const einspeiseEinnahmen = (einspeisung * einspeiseverguetung) / 100;
  
  // Gesamtertrag
  const gesamtertrag = ersparnis + einspeiseEinnahmen;
  
  // Eigenverbrauchsquote
  const eigenverbrauchsquote = erzeugung > 0 ? (eigenverbrauch / erzeugung) * 100 : 0;
  
  return {
    erzeugung,
    eigenverbrauch,
    einspeisung: parseFloat(einspeisung.toFixed(2)),
    eigenverbrauchsquote: parseFloat(eigenverbrauchsquote.toFixed(1)),
    ersparnis: parseFloat(ersparnis.toFixed(2)),
    einspeiseEinnahmen: parseFloat(einspeiseEinnahmen.toFixed(2)),
    gesamtertrag: parseFloat(gesamtertrag.toFixed(2)),
    durchschnittsertragProKWh: erzeugung > 0 ? parseFloat((gesamtertrag / erzeugung).toFixed(4)) : 0
  };
}

/**
 * Berechnet Autarkie-Grad und Eigenverbrauchsquote
 * @param {number} pvErzeugung - PV-Erzeugung in kWh
 * @param {number} gesamtverbrauch - Gesamt-Stromverbrauch in kWh
 * @param {number} eigenverbrauch - PV-Eigenverbrauch in kWh
 * @returns {object} Autarkie- und Eigenverbrauchskennzahlen
 */
export function calculatePVAutarkie(pvErzeugung, gesamtverbrauch, eigenverbrauch) {
  const autarkieGrad = gesamtverbrauch > 0 ? (eigenverbrauch / gesamtverbrauch) * 100 : 0;
  const eigenverbrauchsquote = pvErzeugung > 0 ? (eigenverbrauch / pvErzeugung) * 100 : 0;
  const netzbezug = gesamtverbrauch - eigenverbrauch;
  const einspeisung = pvErzeugung - eigenverbrauch;
  
  return {
    pvErzeugung,
    gesamtverbrauch,
    eigenverbrauch,
    autarkieGrad: parseFloat(autarkieGrad.toFixed(1)),
    eigenverbrauchsquote: parseFloat(eigenverbrauchsquote.toFixed(1)),
    netzbezug: parseFloat(netzbezug.toFixed(2)),
    einspeisung: parseFloat(einspeisung.toFixed(2)),
    bewertung: getAutarkieBewertung(autarkieGrad)
  };
}

function getAutarkieBewertung(autarkieGrad) {
  if (autarkieGrad >= 70) return { text: 'Sehr gut', color: 'green' };
  if (autarkieGrad >= 50) return { text: 'Gut', color: 'lightgreen' };
  if (autarkieGrad >= 30) return { text: 'Durchschnittlich', color: 'yellow' };
  return { text: 'Optimierungspotential', color: 'orange' };
}

// ══════════════════════════════════════════════════════════════════════════
// VERBRAUCHSVERGLEICHE & BENCHMARKS
// ══════════════════════════════════════════════════════════════════════════

/**
 * Berechnet Verbrauch pro Person/m² für Benchmarking
 * @param {number} verbrauch - Verbrauch in kWh oder m³
 * @param {number} personen - Anzahl Personen
 * @param {number} wohnflaeche - Wohnfläche in m²
 * @returns {object} Benchmark-Kennzahlen
 */
export function calculateVerbrauchsBenchmark(verbrauch, personen, wohnflaeche) {
  return {
    verbrauch,
    verbrauchProPerson: personen > 0 ? parseFloat((verbrauch / personen).toFixed(2)) : 0,
    verbrauchProM2: wohnflaeche > 0 ? parseFloat((verbrauch / wohnflaeche).toFixed(2)) : 0
  };
}

/**
 * Berechnet Einsparungspotential durch Vergleich mit Durchschnitt
 * @param {number} istVerbrauch - Aktueller Verbrauch
 * @param {number} durchschnittsVerbrauch - Durchschnittsverbrauch (Benchmark)
 * @param {number} preis - Preis pro Einheit
 * @returns {object} Einsparungspotential
 */
export function calculateEinsparungsPotential(istVerbrauch, durchschnittsVerbrauch, preis) {
  const mehrverbrauch = istVerbrauch - durchschnittsVerbrauch;
  const mehrkosten = (mehrverbrauch * preis) / 100; // falls Preis in ct
  const einsparungsProzent = istVerbrauch > 0 ? (mehrverbrauch / istVerbrauch) * 100 : 0;
  
  return {
    istVerbrauch,
    durchschnittsVerbrauch,
    mehrverbrauch: parseFloat(mehrverbrauch.toFixed(2)),
    mehrkosten: parseFloat(mehrkosten.toFixed(2)),
    einsparungsProzent: parseFloat(einsparungsProzent.toFixed(1)),
    istUeberDurchschnitt: mehrverbrauch > 0
  };
}

// ══════════════════════════════════════════════════════════════════════════
// EXPORT DEFAULT
// ══════════════════════════════════════════════════════════════════════════

export default {
  calculateStromCostET,
  calculateStromCostHTNT,
  calculateGasCost,
  calculateWaterCost,
  calculateHeatPumpCOP,
  calculateHeatPumpJAZ,
  calculatePVYield,
  calculatePVAutarkie,
  calculateVerbrauchsBenchmark,
  calculateEinsparungsPotential
};