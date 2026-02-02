import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);

    const { address, city, postal_code, state } = await req.json();

    if (!address && !city) {
      return Response.json({ error: 'Address or city required' }, { status: 400 });
    }

    const searchQuery = address || `${postal_code} ${city}, ${state || 'Deutschland'}`;

    // Use LLM with internet context to get current property data
    const prompt = `Analysiere den deutschen Immobilienmarkt für folgende Adresse: ${searchQuery}

Bitte liefere realistische Schätzungen für:
1. Durchschnittlicher Kaufpreis pro m² in dieser Gegend
2. Durchschnittliche Kaltmiete pro m² in dieser Gegend
3. Typische Kaufpreise für Eigentumswohnungen in dieser Gegend
4. Typische Mietpreise für Wohnungen
5. Markttrends und Entwicklung
6. Lage-Qualität (1-10 Skala)

Berücksichtige:
- Aktuelle Marktdaten aus 2025/2026
- Lokale Gegebenheiten und Stadtteile
- Infrastruktur und Anbindung
- Wirtschaftliche Entwicklung der Region

Formatiere die Antwort als strukturierte Daten.`;

    const llmResponse = await base44.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          kaufpreis_pro_qm: {
            type: "object",
            properties: {
              min: { type: "number" },
              avg: { type: "number" },
              max: { type: "number" }
            }
          },
          miete_pro_qm: {
            type: "object",
            properties: {
              min: { type: "number" },
              avg: { type: "number" },
              max: { type: "number" }
            }
          },
          typical_kaufpreis: {
            type: "object",
            properties: {
              small: { type: "number", description: "50-70qm" },
              medium: { type: "number", description: "70-100qm" },
              large: { type: "number", description: "100-130qm" }
            }
          },
          typical_miete: {
            type: "object",
            properties: {
              small: { type: "number" },
              medium: { type: "number" },
              large: { type: "number" }
            }
          },
          market_trend: {
            type: "string",
            enum: ["steigend", "stabil", "fallend"]
          },
          location_quality: {
            type: "integer",
            minimum: 1,
            maximum: 10
          },
          notes: {
            type: "string",
            description: "Additional market insights"
          }
        }
      }
    });

    return Response.json({
      success: true,
      data: llmResponse,
      search_query: searchQuery
    });
  } catch (error) {
    console.error('Property data error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});