import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { eventName, properties = {}, user_email = null } = body;

    // Log event via analytics
    await base44.analytics.track({
      eventName,
      properties: {
        ...properties,
        timestamp: new Date().toISOString(),
        user_email
      }
    });

    // Create audit log for important events
    if (['purchase', 'subscription_upgrade', 'template_published'].includes(eventName)) {
      const user = await base44.auth.me().catch(() => null);
      if (user) {
        await base44.asServiceRole.entities.AuditLog.create({
          user_email: user.email,
          action: eventName,
          entity_type: 'analytics',
          entity_id: eventName,
          changes: properties,
          status: 'success'
        });
      }
    }

    return Response.json({
      success: true,
      eventTracked: eventName
    });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});