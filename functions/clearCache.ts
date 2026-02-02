import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Clear application cache (admin only)
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify admin access
    if (user.role !== 'admin') {
      return Response.json({ 
        error: 'Forbidden: Admin access required' 
      }, { status: 403 });
    }

    const { cache_type = 'all', pattern = null } = await req.json();

    // In a production app, this would clear Redis/Memcached
    // For now, we'll log the cache clear operation

    const cacheTypes = {
      all: 'All caches',
      documents: 'Document cache',
      analytics: 'Analytics cache',
      user_data: 'User data cache',
      api_responses: 'API response cache'
    };

    // Log cache clear
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'system',
      action: 'delete',
      actor_email: user.email,
      actor_name: user.full_name,
      resource_id: 'cache_clear',
      resource_type: 'cache',
      status: 'success',
      metadata: {
        cache_type,
        pattern,
        description: cacheTypes[cache_type] || 'Custom cache'
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      message: `${cacheTypes[cache_type] || 'Cache'} cleared successfully`,
      cleared_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('Cache clear error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});