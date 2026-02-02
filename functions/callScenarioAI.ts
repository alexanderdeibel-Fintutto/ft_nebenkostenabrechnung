import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { scenarioId, analysisType = 'main' } = await req.json();

    // Scenario laden
    const scenario = await base44.entities.Scenario.get(scenarioId);
    if (!scenario || scenario.created_by !== user.email) {
      return Response.json({ error: 'Scenario not found' }, { status: 404 });
    }

    let prompt = '';
    
    if (analysisType === 'main') {
      prompt = `Analysiere diese Immobilien-Investition und gib eine kurze, professionelle Empfehlung (max 300 Zeichen):
      Kaufpreis: €${scenario.results.kaufpreis}
      Brutto-Rendite: ${scenario.results.bruttoRendite}%
      Netto-Rendite: ${scenario.results.nettoRendite}%
      Adresse: ${scenario.property_address}
      
      Ist dies eine gute Investition? Welche Risiken siehst du?`;
    } else if (analysisType === 'optimization') {
      prompt = `Basierend auf diesen Ergebnissen: Welche 3 Stellschrauben könnten die Rendite erhöhen?
      Aktuelle Netto-Rendite: ${scenario.results.nettoRendite}%
      Kaufpreis: €${scenario.results.kaufpreis}
      
      Gib konkrete, umsetzbare Empfehlungen.`;
    }

    const analysis = await base44.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: false
    });

    return Response.json({ 
      success: true,
      analysis: analysis,
      type: analysisType
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});