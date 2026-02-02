import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { date_range } = await req.json();

    // Fetch all relevant data
    const [scenarios, templates, apiKeys] = await Promise.all([
      base44.entities.Scenario.filter({ created_by: user.email }, '-created_date_scenario'),
      base44.entities.ScenarioTemplate.list('-created_date'),
      base44.entities.ApiKey.filter({ user_email: user.email }).catch(() => [])
    ]);

    // Filter by date range
    let filteredScenarios = scenarios;
    if (date_range && date_range !== 'all') {
      const days = parseInt(date_range);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      
      filteredScenarios = scenarios.filter(s => {
        const date = new Date(s.created_date_scenario);
        return date >= cutoff;
      });
    }

    // Generate comprehensive CSV
    const csv = generateAnalyticsCSV(filteredScenarios, templates, apiKeys);

    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="analytics_export_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });

  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function generateAnalyticsCSV(scenarios, templates, apiKeys) {
  const sections = [];

  // Section 1: Scenario Performance Summary
  sections.push('=== SZENARIO PERFORMANCE ===');
  sections.push('');
  
  const scenarioHeaders = [
    'Titel',
    'Erstellt am',
    'Ordner',
    'Brutto-Rendite %',
    'Netto-Rendite %',
    'Cashflow Jährlich',
    'Gesamtinvestition',
    'Kaufpreis',
    'Eigenkapital',
    'Favorit',
    'Archiviert'
  ];
  
  sections.push(scenarioHeaders.join(';'));
  
  scenarios.forEach(s => {
    const row = [
      escapeCsvValue(s.title),
      new Date(s.created_date_scenario).toLocaleDateString('de-DE'),
      escapeCsvValue(s.folder),
      formatNumber(s.results?.bruttoRendite_gesamt),
      formatNumber(s.results?.nettoRendite),
      formatNumber(s.results?.cashflow_jaehrlich),
      formatNumber(s.results?.gesamtinvestition),
      formatNumber(s.inputs?.kaufpreis),
      formatNumber(s.inputs?.eigenkapital),
      s.is_favorite ? 'Ja' : 'Nein',
      s.is_archived ? 'Ja' : 'Nein'
    ];
    sections.push(row.join(';'));
  });

  sections.push('');
  sections.push('');

  // Section 2: Template Usage Summary
  sections.push('=== VORLAGEN NUTZUNG ===');
  sections.push('');
  
  const templateHeaders = [
    'Name',
    'Kategorie',
    'Verwendungen',
    'Öffentlich',
    'Geteilt mit',
    'Checklisten-Punkte',
    'Kommentare',
    'Version',
    'Erstellt am'
  ];
  
  sections.push(templateHeaders.join(';'));
  
  templates.forEach(t => {
    const row = [
      escapeCsvValue(t.name),
      t.category || 'custom',
      t.usage_count || 0,
      t.is_public ? 'Ja' : 'Nein',
      (t.shared_with || []).length,
      (t.checklist || []).length,
      (t.comments || []).length,
      t.version || 1,
      new Date(t.created_date).toLocaleDateString('de-DE')
    ];
    sections.push(row.join(';'));
  });

  sections.push('');
  sections.push('');

  // Section 3: API Usage Summary
  sections.push('=== API NUTZUNG ===');
  sections.push('');
  
  const apiHeaders = [
    'Name',
    'Aktiv',
    'Verwendungen',
    'Berechtigungen',
    'Läuft ab am',
    'Letzter Zugriff',
    'Erstellt am'
  ];
  
  sections.push(apiHeaders.join(';'));
  
  apiKeys.forEach(k => {
    const row = [
      escapeCsvValue(k.name),
      k.is_active ? 'Ja' : 'Nein',
      k.usage_count || 0,
      (k.permissions || []).join(', '),
      k.expires_at ? new Date(k.expires_at).toLocaleDateString('de-DE') : 'Nie',
      k.last_used ? new Date(k.last_used).toLocaleDateString('de-DE') : 'Nie',
      new Date(k.created_date).toLocaleDateString('de-DE')
    ];
    sections.push(row.join(';'));
  });

  sections.push('');
  sections.push('');

  // Section 4: Summary Statistics
  sections.push('=== ZUSAMMENFASSUNG ===');
  sections.push('');
  sections.push('Metrik;Wert');
  
  const avgNettoRendite = scenarios.reduce((sum, s) => sum + (s.results?.nettoRendite || 0), 0) / (scenarios.length || 1);
  const totalInvestment = scenarios.reduce((sum, s) => sum + (s.results?.gesamtinvestition || 0), 0);
  const totalUsage = templates.reduce((sum, t) => sum + (t.usage_count || 0), 0);
  const activeApiKeys = apiKeys.filter(k => k.is_active).length;
  
  sections.push(`Szenarien gesamt;${scenarios.length}`);
  sections.push(`Durchschnittliche Netto-Rendite;${avgNettoRendite.toFixed(2)}%`);
  sections.push(`Gesamtinvestition;${totalInvestment.toLocaleString('de-DE')} €`);
  sections.push(`Vorlagen gesamt;${templates.length}`);
  sections.push(`Vorlagen Gesamtnutzung;${totalUsage}`);
  sections.push(`API-Keys gesamt;${apiKeys.length}`);
  sections.push(`API-Keys aktiv;${activeApiKeys}`);

  // Add BOM for proper Excel UTF-8 handling
  return '\uFEFF' + sections.join('\n');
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