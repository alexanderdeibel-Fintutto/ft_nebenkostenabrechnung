import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Create a new API key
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
      description = '',
      permissions = [],
      rate_limit = 1000,
      ip_whitelist = [],
      expires_in_days = 365
    } = await req.json();

    if (!name?.trim()) {
      return Response.json({ error: 'API Key name required' }, { status: 400 });
    }

    if (permissions.length === 0) {
      return Response.json({ error: 'At least one permission required' }, { status: 400 });
    }

    // Generate random API key
    const rawKey = generateApiKey();
    const keyPrefix = rawKey.substring(0, 8);
    
    // Hash the key (in production use bcrypt/argon2)
    const keyHash = await hashKey(rawKey);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expires_in_days);

    // Create API key record
    const apiKey = await base44.asServiceRole.entities.ApiKey.create({
      name,
      key: keyHash,
      key_prefix: keyPrefix,
      description,
      permissions,
      rate_limit,
      ip_whitelist,
      is_active: true,
      expires_at: expiresAt.toISOString(),
      created_by: user.email
    });

    // Log creation
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'system',
      action: 'create',
      actor_email: user.email,
      actor_name: user.full_name,
      resource_id: apiKey.id,
      resource_name: name,
      resource_type: 'api_key',
      status: 'success',
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        key: rawKey, // Only return once during creation
        key_prefix: keyPrefix,
        permissions: apiKey.permissions,
        expires_at: apiKey.expires_at
      },
      warning: 'Speichern Sie den API Key an einem sicheren Ort. Sie können ihn später nicht mehr abrufen.'
    });
  } catch (error) {
    console.error('API key creation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function generateApiKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let key = 'sk_';
  for (let i = 0; i < 32; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}

async function hashKey(key) {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}