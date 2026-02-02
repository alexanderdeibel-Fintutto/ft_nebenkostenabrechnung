import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { activeOnly = true, limit = 50 } = body;

    let query = {};
    if (activeOnly) {
      query.is_active = true;
    }

    const alerts = await base44.entities.SmartAlert.filter(
      query,
      '-created_date',
      limit
    );

    return Response.json({
      success: true,
      alerts: alerts.map(alert => ({
        id: alert.id,
        type: alert.type,
        title: alert.title,
        description: alert.description,
        targetMetric: alert.target_metric,
        targetValue: alert.target_value,
        condition: alert.condition,
        isActive: alert.is_active,
        notifyEmail: alert.notify_email,
        notifyInApp: alert.notify_in_app,
        triggeredCount: alert.triggered_count,
        lastTriggered: alert.last_triggered,
        relatedCalculationId: alert.related_calculation_id,
        relatedWatchlistId: alert.related_watchlist_id,
        createdDate: alert.created_date
      })),
      total: alerts.length
    });
  } catch (error) {
    console.error('Get alerts error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});