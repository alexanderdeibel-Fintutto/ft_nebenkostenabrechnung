import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Load user dashboard layout
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { layout_name = null } = await req.json();

    let layout;

    if (layout_name) {
      // Load specific layout
      const layouts = await base44.entities.DashboardLayout.filter({
        user_email: user.email,
        name: layout_name
      });
      layout = layouts[0] || null;
    } else {
      // Load default layout
      const defaultLayouts = await base44.entities.DashboardLayout.filter({
        user_email: user.email,
        is_default: true
      });
      layout = defaultLayouts[0] || null;
    }

    // If no layout found, return default configuration
    if (!layout) {
      layout = {
        name: 'Standard',
        widgets: [
          { widget_id: '1', widget_type: 'document_stats', position: { x: 0, y: 0, w: 4, h: 3 } },
          { widget_id: '2', widget_type: 'recent_activity', position: { x: 4, y: 0, w: 4, h: 3 } },
          { widget_id: '3', widget_type: 'quick_actions', position: { x: 8, y: 0, w: 4, h: 3 } }
        ],
        grid_config: { columns: 12, row_height: 60 },
        is_default: false
      };
    }

    return Response.json({
      success: true,
      layout
    });
  } catch (error) {
    console.error('Load dashboard layout error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});