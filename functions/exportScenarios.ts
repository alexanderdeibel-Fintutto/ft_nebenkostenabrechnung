import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scenario_ids, start_date, end_date } = await req.json();

    let scenarios;
    
    if (scenario_ids && scenario_ids.length > 0) {
      // Export specific scenarios
      scenarios = [];
      for (const id of scenario_ids) {
        try {
          const scenario = await base44.entities.Scenario.get(id);
          if (scenario.created_by === user.email) {
            scenarios.push(scenario);
          }
        } catch (error) {
          console.error(`Error fetching scenario ${id}:`, error);
        }
      }
    } else {
      // Export all scenarios or by date range
      scenarios = await base44.entities.Scenario.filter(
        { created_by: user.email },
        '-created_date_scenario'
      );

      if (start_date || end_date) {
        scenarios = scenarios.filter(s => {
          const date = new Date(s.created_date_scenario);
          if (start_date && date < new Date(start_date)) return false;
          if (end_date && date > new Date(end_date)) return false;
          return true;
        });
      }
    }

    if (scenarios.length === 0) {
      return Response.json({ error: 'Keine Szenarien zum Exportieren gefunden' }, { status: 404 });
    }

    // Generate CSV
    const csv = generateCSV(scenarios);

    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="szenarien_export_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });

  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function generateCSV(scenarios) {
  const headers = [
    'ID',
    'Titel',
    'Beschreibung',
    'Erstellt am',
    'Erstellt von',
    'Adresse',
    'Ordner',
    'Tags',
    'Favorit',
    'Archiviert',
    // Inputs
    'Kaufpreis',
    'Kaufnebenkosten %',
    'Kaltmiete',
    'Nebenkosten',
    'Mietausfallwagnis %',
    'Instandhaltung %',
    'Verwaltungskosten',
    'Grundsteuer',
    'Sonstige Kosten',
    'Darlehensbetrag',
    'Zinssatz %',
    'Tilgung %',
    'Laufzeit Jahre',
    'Eigenkapital',
    // Results
    'Brutto-Rendite Gesamt %',
    'Brutto-Rendite Eigenkapital %',
    'Netto-Rendite %',
    'Cash-Flow Monatlich',
    'Cash-Flow Jährlich',
    'Gesamtinvestition',
    'Jahresmieteinnahmen',
    'Jahreskosten Gesamt',
    'Finanzierungskosten',
    'Tilgung Monatlich',
    'Rate Gesamt',
    'Zinskosten Gesamt',
    'Restschuld nach Laufzeit'
  ];

  const rows = scenarios.map(s => {
    const inputs = s.inputs || {};
    const results = s.results || {};
    
    return [
      s.id,
      escapeCsvValue(s.title),
      escapeCsvValue(s.description),
      new Date(s.created_date_scenario).toLocaleString('de-DE'),
      s.created_by,
      escapeCsvValue(s.property_address),
      escapeCsvValue(s.folder),
      escapeCsvValue((s.tags || []).join(', ')),
      s.is_favorite ? 'Ja' : 'Nein',
      s.is_archived ? 'Ja' : 'Nein',
      // Inputs
      inputs.kaufpreis || '',
      inputs.kaufnebenkosten || '',
      inputs.kaltmiete || '',
      inputs.nebenkosten || '',
      inputs.mietausfallwagnis || '',
      inputs.instandhaltung || '',
      inputs.verwaltungskosten || '',
      inputs.grundsteuer || '',
      inputs.sonstige_kosten || '',
      inputs.darlehensbetrag || '',
      inputs.zinssatz || '',
      inputs.tilgung || '',
      inputs.laufzeit || '',
      inputs.eigenkapital || '',
      // Results
      formatNumber(results.bruttoRendite_gesamt),
      formatNumber(results.bruttoRendite_eigenkapital),
      formatNumber(results.nettoRendite),
      formatNumber(results.cashflow_monatlich),
      formatNumber(results.cashflow_jaehrlich),
      formatNumber(results.gesamtinvestition),
      formatNumber(results.jahresmieteinnahmen),
      formatNumber(results.jahreskosten_gesamt),
      formatNumber(results.finanzierungskosten_jaehrlich),
      formatNumber(results.tilgung_monatlich),
      formatNumber(results.rate_gesamt),
      formatNumber(results.zinskosten_gesamt),
      formatNumber(results.restschuld)
    ];
  });

  const csvContent = [
    headers.join(';'),
    ...rows.map(row => row.join(';'))
  ].join('\n');

  // Add BOM for proper Excel UTF-8 handling
  return '\uFEFF' + csvContent;
}

function escapeCsvValue(value) {
  if (value == null) return '';
  const str = String(value);
  if (str.includes(';') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function formatNumber(value) {
  if (value == null) return '';
  if (typeof value === 'number') {
    return value.toFixed(2).replace('.', ',');
  }
  return value;
}