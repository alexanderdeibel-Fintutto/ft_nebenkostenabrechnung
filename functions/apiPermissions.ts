import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

async function validateApiKey(base44, apiKey) {
  const keys = await base44.asServiceRole.entities.ApiKey.filter({ key: apiKey, is_active: true });
  if (keys.length === 0) {
    return { valid: false, error: 'Invalid or inactive API key' };
  }
  
  const key = keys[0];
  
  if (key.expires_at && new Date(key.expires_at) < new Date()) {
    return { valid: false, error: 'API key has expired' };
  }
  
  await base44.asServiceRole.entities.ApiKey.update(key.id, {
    last_used: new Date().toISOString(),
    usage_count: (key.usage_count || 0) + 1
  });
  
  return { valid: true, key };
}

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    const apiKey = req.headers.get('X-API-Key');
    if (!apiKey) {
      return Response.json({ error: 'API key required in X-API-Key header' }, { status: 401 });
    }
    
    const validation = await validateApiKey(base44, apiKey);
    if (!validation.valid) {
      return Response.json({ error: validation.error }, { status: 401 });
    }
    
    const method = req.method;
    
    if (method !== 'GET') {
      return Response.json({ error: 'Method not allowed' }, { status: 405 });
    }
    
    // Get user information
    const users = await base44.asServiceRole.entities.User.filter({ 
      email: validation.key.user_email 
    });
    
    if (users.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }
    
    const user = users[0];
    
    // Determine permissions based on role
    const rolePermissions = {
      admin: [
        'read_scenarios',
        'write_scenarios',
        'delete_scenarios',
        'read_templates',
        'write_templates',
        'share_scenarios',
        'manage_users',
        'view_analytics'
      ],
      standard: [
        'read_scenarios',
        'write_scenarios',
        'delete_scenarios',
        'read_templates',
        'write_templates',
        'share_scenarios'
      ],
      readonly: [
        'read_scenarios',
        'read_templates'
      ]
    };
    
    const userRole = user.role || 'standard';
    const basePermissions = rolePermissions[userRole] || rolePermissions.standard;
    
    return Response.json({
      data: {
        user: {
          email: user.email,
          full_name: user.full_name,
          role: userRole
        },
        api_key: {
          name: validation.key.name,
          permissions: validation.key.permissions,
          expires_at: validation.key.expires_at,
          usage_count: validation.key.usage_count
        },
        permissions: {
          base: basePermissions,
          api_key: validation.key.permissions,
          effective: [...new Set([...basePermissions, ...validation.key.permissions])]
        }
      }
    });
    
  } catch (error) {
    console.error('API Error:', error);
    return Response.json({ 
      error: 'Internal server error',
      details: error.message 
    }, { status: 500 });
  }
});