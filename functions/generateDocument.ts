import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { docType = 'report', inputs, results, recipient } = body;

    if (!inputs || !results) {
      return Response.json({ error: 'Missing calculation data' }, { status: 400 });
    }

    const prompt = `Generiere ein professionelles ${docType === 'report' ? 'Investitionsanalysebericht' : 'Angebotsdokument'} basierend auf diese Daten:

BERECHNUNG:
- Kaufpreis: €${inputs.kaufpreis?.toLocaleString('de-DE')}
- Monatliche Miete: €${(inputs.monatsmiete || inputs.miete_kalt)?.toLocaleString('de-DE')}
- Brutto-Rendite: ${results.bruttoRendite?.toFixed(2)}%
- Netto-Rendite: ${results.nettoRendite?.toFixed(2)}%
- Cashflow: €${results.cashflowMonatlich?.toLocaleString('de-DE')}
- Adresse: ${inputs.address || 'Nicht angegeben'}

EMPFÄNGER: ${recipient || 'Investor'}

Generiere einen strukturierten, professionellen ${docType === 'report' ? 'Bericht mit Executive Summary, Detailanalyse und Handlungsempfehlungen' : 'Brief mit Angebot und Konditionen'}.

Format: Markdown mit klarer Struktur, Zahlen mit Formatierung, Überschriften und Absätze.`;

    const document = await base44.integrations.Core.InvokeLLM({
      prompt: prompt,
      add_context_from_internet: false
    });

    // Generate PDF would happen in frontend
    return Response.json({
      success: true,
      document,
      docType,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Document generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});