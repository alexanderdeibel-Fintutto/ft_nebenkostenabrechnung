import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { analysis_type, time_period } = await req.json();

    // Fetch API keys and usage data
    const apiKeys = await base44.asServiceRole.entities.ApiKey.filter({
      user_email: user.email
    });

    if (!apiKeys || apiKeys.length === 0) {
      return Response.json({ 
        error: 'Keine API-Keys gefunden',
        analysis: null 
      }, { status: 200 });
    }

    // Calculate aggregate statistics
    const totalUsage = apiKeys.reduce((sum, key) => sum + (key.usage_count || 0), 0);
    const activeKeys = apiKeys.filter(k => k.is_active).length;
    const expiringSoon = apiKeys.filter(k => {
      if (!k.expires_at) return false;
      const daysUntilExpiry = (new Date(k.expires_at) - new Date()) / (1000 * 60 * 60 * 24);
      return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
    }).length;

    const usageByKey = apiKeys.map(key => ({
      name: key.name,
      usage: key.usage_count || 0,
      last_used: key.last_used,
      permissions: key.permissions
    }));

    // Fetch recent API call logs from CrossSellEvent as proxy for API activity
    const recentActivity = await base44.asServiceRole.entities.CrossSellEvent.filter(
      { user_id: user.id },
      '-shown_at',
      100
    );

    let prompt = '';
    let responseSchema = {};

    if (analysis_type === 'usage_patterns') {
      prompt = `Analysiere die API-Nutzung und identifiziere Muster:

Gesamtstatistik:
- Aktive API-Keys: ${activeKeys}
- Gesamte API-Aufrufe: ${totalUsage}
- Keys mit baldiger Ablaufzeit: ${expiringSoon}

Nutzung pro Key:
${usageByKey.map(k => `- ${k.name}: ${k.usage} Aufrufe (Zuletzt: ${k.last_used || 'nie'})`).join('\n')}

Zeitraum: ${time_period || 'letzte 30 Tage'}

Identifiziere Nutzungsmuster, Spitzenlastzeiten und Auffälligkeiten.`;

      responseSchema = {
        type: "object",
        properties: {
          summary: { type: "string", description: "Zusammenfassung der Nutzungsmuster" },
          peak_times: {
            type: "array",
            items: {
              type: "object",
              properties: {
                timeframe: { type: "string", description: "Zeitrahmen (z.B. 'Montags 9-11 Uhr')" },
                usage_intensity: { type: "string", enum: ["niedrig", "mittel", "hoch"], description: "Intensität" },
                description: { type: "string", description: "Beschreibung" }
              }
            },
            description: "Identifizierte Spitzenlastzeiten"
          },
          patterns: {
            type: "array",
            items: {
              type: "object",
              properties: {
                pattern_type: { type: "string", description: "Art des Musters" },
                description: { type: "string", description: "Beschreibung" },
                recommendation: { type: "string", description: "Empfehlung" }
              }
            },
            description: "Erkannte Muster"
          },
          anomalies: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { type: "string", description: "Art der Anomalie" },
                severity: { type: "string", enum: ["niedrig", "mittel", "hoch"], description: "Schweregrad" },
                description: { type: "string", description: "Beschreibung der Anomalie" }
              }
            },
            description: "Erkannte Anomalien"
          }
        },
        required: ["summary", "peak_times", "patterns"]
      };

    } else if (analysis_type === 'optimization') {
      prompt = `Gib Empfehlungen zur Optimierung der API-Nutzung:

Aktuelle Situation:
- ${activeKeys} aktive API-Keys
- ${totalUsage} API-Aufrufe gesamt
- Durchschnitt: ${(totalUsage / Math.max(activeKeys, 1)).toFixed(0)} Aufrufe pro Key

Nutzungsverteilung:
${usageByKey.map(k => `- ${k.name}: ${k.usage} Aufrufe, Berechtigungen: ${k.permissions.join(', ')}`).join('\n')}

Gib konkrete Empfehlungen zur effizienten API-Nutzung (Caching, Batching, Rate-Limiting, etc.).`;

      responseSchema = {
        type: "object",
        properties: {
          overall_score: { type: "number", description: "Optimierungs-Score 1-10" },
          rating: { type: "string", enum: ["ausgezeichnet", "gut", "verbesserungsbedürftig", "kritisch"], description: "Gesamtbewertung" },
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                category: { type: "string", description: "Kategorie (Caching, Batching, etc.)" },
                priority: { type: "string", enum: ["hoch", "mittel", "niedrig"], description: "Priorität" },
                recommendation: { type: "string", description: "Empfehlung" },
                expected_benefit: { type: "string", description: "Erwarteter Nutzen" },
                implementation_difficulty: { type: "string", enum: ["einfach", "mittel", "komplex"], description: "Implementierungsaufwand" }
              }
            },
            description: "Konkrete Optimierungsempfehlungen"
          },
          quick_wins: {
            type: "array",
            items: { type: "string" },
            description: "Schnell umsetzbare Verbesserungen"
          },
          cost_savings_potential: { type: "string", description: "Potenzielle Kostenersparnis" }
        },
        required: ["overall_score", "rating", "recommendations", "quick_wins"]
      };

    } else if (analysis_type === 'alerts') {
      prompt = `Analysiere die API-Nutzung auf ungewöhnliche Muster und potenzielle Probleme:

Aktuelle Situation:
- ${activeKeys} aktive API-Keys
- ${totalUsage} API-Aufrufe gesamt
- ${expiringSoon} Keys laufen bald ab

Nutzungsdetails:
${usageByKey.map(k => `- ${k.name}: ${k.usage} Aufrufe (Zuletzt: ${k.last_used || 'nie'})`).join('\n')}

Identifiziere:
1. Ungewöhnliche Nutzungsmuster
2. Potenzielle Sicherheitsrisiken
3. Drohende Kostensteigerungen
4. Notwendige Wartungsmaßnahmen`;

      responseSchema = {
        type: "object",
        properties: {
          alert_level: { type: "string", enum: ["ok", "warnung", "kritisch"], description: "Gesamt-Alarmstufe" },
          alerts: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { type: "string", enum: ["security", "cost", "performance", "maintenance"], description: "Alert-Typ" },
                severity: { type: "string", enum: ["info", "warning", "critical"], description: "Schweregrad" },
                title: { type: "string", description: "Titel" },
                description: { type: "string", description: "Beschreibung" },
                action_required: { type: "string", description: "Erforderliche Maßnahme" },
                urgency: { type: "string", enum: ["sofort", "diese Woche", "nächster Monat"], description: "Dringlichkeit" }
              }
            },
            description: "Identifizierte Warnungen"
          },
          unusual_patterns: {
            type: "array",
            items: {
              type: "object",
              properties: {
                pattern: { type: "string", description: "Beschreibung des Musters" },
                risk_level: { type: "string", enum: ["niedrig", "mittel", "hoch"], description: "Risikolevel" }
              }
            },
            description: "Ungewöhnliche Muster"
          },
          cost_projection: { type: "string", description: "Kostenprojektion für nächsten Monat" }
        },
        required: ["alert_level", "alerts"]
      };
    } else {
      return Response.json({ error: 'Ungültiger Analyse-Typ' }, { status: 400 });
    }

    // Call AI
    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: responseSchema
    });

    return Response.json({
      analysis,
      metadata: {
        total_keys: apiKeys.length,
        active_keys: activeKeys,
        total_usage: totalUsage,
        analysis_type,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('API Usage Analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});