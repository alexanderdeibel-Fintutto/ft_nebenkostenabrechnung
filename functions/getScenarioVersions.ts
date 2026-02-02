import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { calculationId, limit = 50 } = body;

    if (!calculationId) {
      return Response.json({ error: 'Missing calculation ID' }, { status: 400 });
    }

    const versions = await base44.entities.ScenarioVersion.filter(
      { scenario_id: calculationId },
      '-version_number',
      limit
    );

    return Response.json({
      success: true,
      versions: versions.map(v => ({
        id: v.id,
        versionNumber: v.version_number,
        title: v.title,
        description: v.description,
        createdDate: v.created_date,
        updatedDate: v.updated_date,
        isActive: v.is_active
      })),
      total: versions.length
    });
  } catch (error) {
    console.error('Get versions error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});