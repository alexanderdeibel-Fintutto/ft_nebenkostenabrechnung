import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Save user dashboard layout
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, widgets, grid_config, theme, is_default = false } = await req.json();

    if (!name || !widgets) {
      return Response.json({ error: 'name and widgets required' }, { status: 400 });
    }

    // If setting as default, unset other defaults
    if (is_default) {
      const existingLayouts = await base44.entities.DashboardLayout.filter({
        user_email: user.email,
        is_default: true
      });

      for (const layout of existingLayouts) {
        await base44.asServiceRole.entities.DashboardLayout.update(layout.id, {
          is_default: false
        });
      }
    }

    // Check if layout with this name exists
    const existing = await base44.entities.DashboardLayout.filter({
      user_email: user.email,
      name
    });

    let savedLayout;

    if (existing.length > 0) {
      // Update existing
      savedLayout = await base44.asServiceRole.entities.DashboardLayout.update(existing[0].id, {
        widgets,
        grid_config,
        theme,
        is_default
      });
    } else {
      // Create new
      savedLayout = await base44.asServiceRole.entities.DashboardLayout.create({
        user_email: user.email,
        name,
        widgets,
        grid_config: grid_config || {
          columns: 12,
          row_height: 60
        },
        theme: theme || {},
        is_default
      });
    }

    // Log layout save (skip if ActivityLog doesn't have required fields)
    try {
      await base44.asServiceRole.entities.AuditLog.create({
        entity_type: 'system',
        action: 'update',
        actor_email: user.email,
        actor_name: user.full_name,
        resource_id: savedLayout.id,
        resource_type: 'dashboard_layout',
        resource_name: name,
        status: 'success',
        metadata: {
          widget_count: widgets.length,
          is_default
        },
        timestamp: new Date().toISOString()
      });
    } catch (logError) {
      console.warn('Failed to log activity:', logError);
    }

    return Response.json({
      success: true,
      layout: savedLayout
    });
  } catch (error) {
    console.error('Save dashboard layout error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});