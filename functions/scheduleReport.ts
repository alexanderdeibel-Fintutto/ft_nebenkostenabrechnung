import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Schedule automated report generation
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      template_id,
      schedule
    } = await req.json();

    if (!template_id || !schedule) {
      return Response.json({ 
        error: 'template_id and schedule required' 
      }, { status: 400 });
    }

    // Validate schedule
    if (!schedule.frequency || !schedule.recipients?.length) {
      return Response.json({ 
        error: 'frequency and recipients required' 
      }, { status: 400 });
    }

    // Fetch template
    const template = await base44.entities.ReportTemplate.get(template_id);
    if (!template) {
      return Response.json({ error: 'Template not found' }, { status: 404 });
    }

    // Update template with schedule
    await base44.asServiceRole.entities.ReportTemplate.update(template_id, {
      schedule: {
        enabled: true,
        ...schedule
      }
    });

    // Log scheduling
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'system',
      action: 'update',
      actor_email: user.email,
      actor_name: user.full_name,
      resource_id: template_id,
      resource_type: 'report_schedule',
      resource_name: template.name,
      status: 'success',
      metadata: {
        schedule
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      message: `Report "${template.name}" scheduled successfully`,
      schedule
    });
  } catch (error) {
    console.error('Report scheduling error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});