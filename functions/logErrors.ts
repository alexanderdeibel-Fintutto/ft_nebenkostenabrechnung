import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    const { errors } = await req.json();

    if (!Array.isArray(errors)) {
      return Response.json({ error: 'Invalid errors format' }, { status: 400 });
    }

    // Save errors to database
    for (const error of errors) {
      const errorRecord = {
        message: error.message,
        stack: error.stack,
        type: error.type,
        timestamp: error.timestamp,
        url: error.url,
        user_email: user?.email,
        context: error.context,
        severity: error.severity
      };

      try {
        await base44.asServiceRole.entities.ErrorLog.create(errorRecord);
      } catch (e) {
        console.error('Failed to create error log:', e);
      }
    }

    // Alert on critical errors
    const criticalErrors = errors.filter(e => e.severity === 'critical');
    if (criticalErrors.length > 0) {
      console.error('🚨 CRITICAL ERRORS:', criticalErrors);
      // Could send to Slack/Discord here
    }

    return Response.json({ success: true, logged: errors.length });
  } catch (error) {
    console.error('Error logging failed:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});