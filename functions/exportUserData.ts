import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all user data
    const scenarios = await base44.entities.Scenario.filter(
      { created_by: user.email },
      '-created_date'
    );
    const watchlist = await base44.entities.Watchlist.filter(
      { created_by: user.email }
    );
    const templates = await base44.entities.ScenarioTemplate.filter(
      { created_by: user.email }
    );

    const userData = {
      userInfo: {
        email: user.email,
        name: user.full_name,
        role: user.role,
        exportedAt: new Date().toISOString()
      },
      scenarios: scenarios.map(s => ({
        id: s.id,
        title: s.title,
        inputs: s.inputs,
        results: s.results,
        createdDate: s.created_date
      })),
      watchlist: watchlist.map(w => ({
        id: w.id,
        title: w.title,
        address: w.address,
        status: w.status
      })),
      templates: templates.map(t => ({
        id: t.id,
        name: t.name,
        category: t.category
      }))
    };

    return Response.json({
      success: true,
      data: userData,
      size: JSON.stringify(userData).length,
      message: 'Your data export is ready'
    });
  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});