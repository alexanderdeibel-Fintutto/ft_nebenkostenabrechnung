import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      type,
      title,
      description,
      targetMetric,
      targetValue,
      condition,
      thresholdPercent,
      relatedCalculationId,
      relatedWatchlistId,
      notifyEmail = true,
      notifyInApp = true
    } = body;

    if (!type || !title) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const alert = await base44.entities.SmartAlert.create({
      type,
      title,
      description: description || '',
      trigger: {
        metric: targetMetric,
        value: targetValue,
        condition
      },
      target_metric: targetMetric,
      target_value: targetValue,
      condition,
      threshold_percent: thresholdPercent || 0,
      is_active: true,
      notify_email: notifyEmail,
      notify_in_app: notifyInApp,
      related_calculation_id: relatedCalculationId || null,
      related_watchlist_id: relatedWatchlistId || null,
      triggered_count: 0
    });

    return Response.json({
      success: true,
      id: alert.id,
      message: `✅ Alert "${title}" erstellt!`
    });
  } catch (error) {
    console.error('Create alert error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});