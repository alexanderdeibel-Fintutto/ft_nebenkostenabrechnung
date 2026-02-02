import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { confirmPassword } = body;

    if (!confirmPassword) {
      return Response.json({ error: 'Confirmation required' }, { status: 400 });
    }

    // In real app, verify password here
    // For now, just proceed with deletion

    // Get all user data
    const scenarios = await base44.entities.Scenario.filter(
      { created_by: user.email }
    );
    const watchlist = await base44.entities.Watchlist.filter(
      { created_by: user.email }
    );
    const templates = await base44.entities.ScenarioTemplate.filter(
      { created_by: user.email }
    );

    // Delete all
    await Promise.all([
      ...scenarios.map(s => base44.entities.Scenario.delete(s.id)),
      ...watchlist.map(w => base44.entities.Watchlist.delete(w.id)),
      ...templates.map(t => base44.entities.ScenarioTemplate.delete(t.id))
    ]);

    // Log deletion
    await base44.asServiceRole.entities.AuditLog.create({
      user_email: user.email,
      action: 'account_deleted',
      entity_type: 'user',
      entity_id: user.id,
      changes: { action: 'GDPR data deletion' },
      status: 'success'
    });

    return Response.json({
      success: true,
      message: 'All your data has been deleted',
      itemsDeleted: scenarios.length + watchlist.length + templates.length
    });
  } catch (error) {
    console.error('Deletion error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});