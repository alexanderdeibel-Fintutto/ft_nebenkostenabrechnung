import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { type = 'received', limit = 50 } = body;

    let query = {};
    if (type === 'received') {
      query.shared_with_email = user.email;
    } else if (type === 'sent') {
      query.shared_by = user.email;
    }

    const shares = await base44.entities.SharedScenario.filter(
      query,
      '-created_date',
      limit
    );

    // Enrich with scenario data
    const enriched = await Promise.all(
      shares.map(async (share) => {
        try {
          const scenario = await base44.entities.Scenario.filter(
            { id: share.scenario_id }
          );
          return {
            ...share,
            scenario: scenario.length > 0 ? scenario[0] : null
          };
        } catch (err) {
          return { ...share, scenario: null };
        }
      })
    );

    return Response.json({
      success: true,
      shares: enriched.filter(s => s.scenario !== null),
      total: enriched.length
    });
  } catch (error) {
    console.error('Get shares error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});