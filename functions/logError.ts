import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Log application errors
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const {
      error_type,
      severity = 'medium',
      message,
      stack_trace,
      endpoint,
      request_data,
      browser,
      device
    } = await req.json();

    if (!error_type || !message) {
      return Response.json({ 
        error: 'error_type and message required' 
      }, { status: 400 });
    }

    // Get user if authenticated
    let userEmail = null;
    try {
      const user = await base44.auth.me();
      userEmail = user?.email;
    } catch (e) {
      // User not authenticated, that's ok
    }

    // Create error log
    const errorLog = await base44.asServiceRole.entities.ErrorLog.create({
      error_type,
      severity,
      message,
      stack_trace,
      user_email: userEmail,
      endpoint,
      request_data,
      browser,
      device,
      resolved: false
    });

    // If critical error, could send notification to admins here
    if (severity === 'critical') {
      console.error('CRITICAL ERROR:', message);
      // TODO: Send notification to admins
    }

    return Response.json({
      success: true,
      error_id: errorLog.id
    });
  } catch (error) {
    console.error('Log error failed:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});