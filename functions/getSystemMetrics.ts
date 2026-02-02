import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Get system metrics for admin dashboard
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { period = 'day', metric_types = [] } = await req.json();

    const metrics = {};

    // Document metrics
    if (metric_types.length === 0 || metric_types.includes('documents')) {
      const documents = await base44.asServiceRole.entities.Document.list();
      const recentDocs = documents.filter(doc => {
        const created = new Date(doc.created_date);
        const dayAgo = new Date();
        dayAgo.setDate(dayAgo.getDate() - 1);
        return created >= dayAgo;
      });

      metrics.documents = {
        total: documents.length,
        recent: recentDocs.length,
        growth_rate: documents.length > 0 ? (recentDocs.length / documents.length * 100).toFixed(1) : 0
      };
    }

    // User metrics
    if (metric_types.length === 0 || metric_types.includes('users')) {
      const users = await base44.asServiceRole.entities.User.list();
      const activeUsers = users.filter(u => {
        if (!u.updated_date) return false;
        const lastActive = new Date(u.updated_date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return lastActive >= weekAgo;
      });

      metrics.users = {
        total: users.length,
        active: activeUsers.length,
        active_rate: users.length > 0 ? (activeUsers.length / users.length * 100).toFixed(1) : 0
      };
    }

    // Error metrics
    if (metric_types.length === 0 || metric_types.includes('errors')) {
      const errors = await base44.asServiceRole.entities.ErrorLog.list('-created_date', 100);
      const criticalErrors = errors.filter(e => e.severity === 'critical');
      const unresolvedErrors = errors.filter(e => !e.resolved);

      metrics.errors = {
        total: errors.length,
        critical: criticalErrors.length,
        unresolved: unresolvedErrors.length
      };
    }

    // Activity metrics
    if (metric_types.length === 0 || metric_types.includes('activity')) {
      const activities = await base44.asServiceRole.entities.ActivityStream.list('-created_date', 100);
      const todayActivities = activities.filter(a => {
        const created = new Date(a.timestamp);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return created >= today;
      });

      metrics.activity = {
        total: activities.length,
        today: todayActivities.length
      };
    }

    return Response.json({
      success: true,
      period,
      metrics,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get system metrics error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});