import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationIds = [], title, includeComparison, metrics = [], format = 'pdf' } = body;

    if (calculationIds.length === 0) {
      return Response.json({ error: 'No calculations selected' }, { status: 400 });
    }

    // Fetch calculations
    const calculations = await Promise.all(
      calculationIds.map(id => base44.entities.Scenario.filter({ id }))
    );

    const reportData = {
      title: title || 'Investitions-Analysebericht',
      generatedAt: new Date().toLocaleString('de-DE'),
      calculations: calculations.flat(),
      metrics: metrics.length > 0 ? metrics : ['bruttoRendite', 'nettoRendite', 'cashflowMonatlich'],
      includeComparison
    };

    // For now, return structured data - frontend handles PDF generation
    return Response.json({
      success: true,
      report: reportData,
      format,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});