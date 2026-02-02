import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Register a webhook endpoint
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      name,
      url,
      description = '',
      events = [],
      headers = {},
      retry_policy = {},
      filters = {},
      test_mode = false
    } = await req.json();

    if (!name?.trim() || !url?.trim()) {
      return Response.json({ 
        error: 'Name and URL required' 
      }, { status: 400 });
    }

    // Validate URL
    try {
      new URL(url);
    } catch {
      return Response.json({ error: 'Invalid webhook URL' }, { status: 400 });
    }

    if (events.length === 0) {
      return Response.json({ error: 'At least one event required' }, { status: 400 });
    }

    // Generate webhook secret
    const secret = generateWebhookSecret();

    // Create webhook endpoint
    const webhook = await base44.asServiceRole.entities.WebhookEndpoint.create({
      name,
      url,
      description,
      events,
      headers,
      secret,
      retry_policy: {
        max_retries: retry_policy.max_retries || 5,
        retry_delay_seconds: retry_policy.retry_delay_seconds || 60,
        exponential_backoff: retry_policy.exponential_backoff !== false
      },
      filters,
      is_active: true,
      test_mode,
      created_by: user.email
    });

    // Log creation
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'system',
      action: 'create',
      actor_email: user.email,
      actor_name: user.full_name,
      resource_id: webhook.id,
      resource_name: name,
      resource_type: 'webhook',
      status: 'success',
      metadata: {
        events,
        url
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      webhook: {
        id: webhook.id,
        name: webhook.name,
        url: webhook.url,
        events: webhook.events,
        secret: secret, // Only return once
        is_active: webhook.is_active,
        test_mode: webhook.test_mode
      }
    });
  } catch (error) {
    console.error('Webhook registration error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function generateWebhookSecret() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let secret = '';
  for (let i = 0; i < 32; i++) {
    secret += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return secret;
}