import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Retrieves activity feed for a document
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, limit = 20, importantOnly = false } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Get activity logs
    let activities = await base44.asServiceRole.entities.ActivityLog.filter({
      document_id: documentId
    }, '-timestamp', limit * 2);

    activities = activities || [];

    // Filter by importance if needed
    if (importantOnly) {
      activities = activities.filter(a => a.is_important);
    }

    // Check visibility permissions
    activities = activities.filter(activity => {
      if (activity.visibility === 'owner_only') {
        return activity.actor_email === user.email;
      }
      if (activity.visibility === 'shared_users') {
        return true; // All authenticated users can see
      }
      return true; // public
    });

    activities = activities.slice(0, limit);

    return Response.json({
      success: true,
      activities: activities,
      count: activities.length
    });
  } catch (error) {
    console.error('Activity feed error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});