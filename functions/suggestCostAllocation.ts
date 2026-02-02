import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const { property_id, cost_items } = await req.json();

    if (!property_id || !cost_items || cost_items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'property_id and cost_items required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Fetch historical statements for this property
    const historicalStatements = await base44.entities.OperatingCostStatement.filter({
      property_id,
      status: 'sent'
    }, '-created_date', 10);

    let historicalContext = '';
    if (historicalStatements.length > 0) {
      const historicalItems = [];
      for (const stmt of historicalStatements) {
        const items = await base44.entities.OperatingCostItem.filter({
          statement_id: stmt.id
        });
        historicalItems.push(...items);
      }

      historicalContext = `
Historische Kostenpositionen dieser Immobilie:
${historicalItems.map(item => `- ${item.name}: Umlageschlüssel=${item.allocation_key}, Betrag=${item.total_amount}€`).join('\n')}
      `;
    }

    // Fetch cost types for reference
    const costTypes = await base44.entities.CostType.list();
    const costTypeContext = costTypes
      .map(ct => `- ${ct.name} (${ct.betrkv_number}): Standard-Umlageschlüssel=${ct.default_allocation_key}`)
      .join('\n');

    // Build cost items description
    const costItemsDescription = cost_items
      .map(ci => `- ${ci.name}: Betrag=${ci.total_amount}€, ist_allocatable=${ci.is_allocatable}`)
      .join('\n');

    // Call AI to suggest allocations
    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `
Du bist ein Experte für deutsche Nebenkostenabrechnungen (BetrKV).
Analysiere die folgenden Kostenpositionen und empfehle den besten Umlageschlüssel für jede Position.

VERFÜGBARE UMLAGESCHLÜSSEL:
- sqm: Nach Quadratmetern (ideal für Heizung, Warmwasser, allgemeine Betriebskosten)
- persons: Nach Personenanzahl (ideal für Wasser, Abwasser, Müll)
- units: Nach Anzahl Wohneinheiten (ideal für Versicherungen, Wartung gemeinsamer Anlagen)
- consumption: Nach Verbrauch/Zählerstand (ideal für Gas, Strom, Wasser mit Zähler)

BETREUUNGSKOSTEN-REFERENZEN (BetrKV):
${costTypeContext}

HISTORISCHE DATEN DIESER IMMOBILIE:
${historicalContext || 'Keine historischen Daten verfügbar'}

ZU ANALYSIERENDE KOSTENPOSITIONEN:
${costItemsDescription}

AUFGABE:
Für jede Kostenposition gib folgende Informationen:
1. Position-Name
2. Empfohlener Umlageschlüssel (sqm, persons, units oder consumption)
3. Begründung (1 Satz)
4. Konfidenz (0-100%)

Berücksichtige:
- BetrKV-Vorschriften
- Historische Muster dieser Immobilie
- Kostenlogik (z.B. Heizung = sqm, Wasser = persons)

WICHTIG: Antworte nur mit einem JSON-Array, keine weiteren Erklärungen.
      `,
      response_json_schema: {
        type: 'object',
        properties: {
          suggestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                cost_name: { type: 'string' },
                suggested_allocation_key: { type: 'string', enum: ['sqm', 'persons', 'units', 'consumption'] },
                reasoning: { type: 'string' },
                confidence: { type: 'number', minimum: 0, maximum: 100 }
              }
            }
          }
        }
      }
    });

    const suggestions = aiResponse.suggestions || [];

    // Map suggestions back to cost items
    const itemsWithSuggestions = cost_items.map(item => {
      const suggestion = suggestions.find(s => s.cost_name.toLowerCase() === item.name.toLowerCase());
      return {
        ...item,
        ai_suggested_allocation: suggestion?.suggested_allocation_key || item.allocation_key,
        ai_reasoning: suggestion?.reasoning || '',
        ai_confidence: suggestion?.confidence || 0,
        ai_agrees_with_current: suggestion?.suggested_allocation_key === item.allocation_key
      };
    });

    return new Response(
      JSON.stringify({
        success: true,
        suggestions: itemsWithSuggestions,
        high_confidence_count: itemsWithSuggestions.filter(i => i.ai_confidence >= 80).length,
        total_items: itemsWithSuggestions.length
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Suggestion error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});