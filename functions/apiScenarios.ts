import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

async function validateApiKey(base44, apiKey) {
  const keys = await base44.asServiceRole.entities.ApiKey.filter({ key: apiKey, is_active: true });
  if (keys.length === 0) {
    return { valid: false, error: 'Invalid or inactive API key' };
  }
  
  const key = keys[0];
  
  // Check expiration
  if (key.expires_at && new Date(key.expires_at) < new Date()) {
    return { valid: false, error: 'API key has expired' };
  }
  
  // Update usage
  await base44.asServiceRole.entities.ApiKey.update(key.id, {
    last_used: new Date().toISOString(),
    usage_count: (key.usage_count || 0) + 1
  });
  
  return { valid: true, key };
}

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  
  try {
    // Extract API key from header
    const apiKey = req.headers.get('X-API-Key');
    if (!apiKey) {
      return Response.json({ error: 'API key required in X-API-Key header' }, { status: 401 });
    }
    
    // Validate API key
    const validation = await validateApiKey(base44, apiKey);
    if (!validation.valid) {
      return Response.json({ error: validation.error }, { status: 401 });
    }
    
    const method = req.method;
    const url = new URL(req.url);
    const scenarioId = url.searchParams.get('id');
    
    // GET /api/scenarios - List scenarios
    if (method === 'GET' && !scenarioId) {
      if (!validation.key.permissions.includes('read_scenarios')) {
        return Response.json({ error: 'Permission denied' }, { status: 403 });
      }
      
      const limit = parseInt(url.searchParams.get('limit') || '50');
      const offset = parseInt(url.searchParams.get('offset') || '0');
      const archived = url.searchParams.get('archived') === 'true';
      
      const scenarios = await base44.asServiceRole.entities.Scenario.filter(
        { created_by: validation.key.user_email, is_archived: archived },
        '-created_date',
        limit
      );
      
      return Response.json({
        data: scenarios.slice(offset, offset + limit),
        meta: {
          total: scenarios.length,
          limit,
          offset
        }
      });
    }
    
    // GET /api/scenarios?id=xxx - Get single scenario
    if (method === 'GET' && scenarioId) {
      if (!validation.key.permissions.includes('read_scenarios')) {
        return Response.json({ error: 'Permission denied' }, { status: 403 });
      }
      
      const scenarios = await base44.asServiceRole.entities.Scenario.filter({ 
        id: scenarioId,
        created_by: validation.key.user_email 
      });
      
      if (scenarios.length === 0) {
        return Response.json({ error: 'Scenario not found' }, { status: 404 });
      }
      
      return Response.json({ data: scenarios[0] });
    }
    
    // POST /api/scenarios - Create scenario
    if (method === 'POST') {
      if (!validation.key.permissions.includes('write_scenarios')) {
        return Response.json({ error: 'Permission denied' }, { status: 403 });
      }
      
      const body = await req.json();
      
      // Validate required fields
      if (!body.title || !body.inputs || !body.results) {
        return Response.json({ 
          error: 'Missing required fields: title, inputs, results' 
        }, { status: 400 });
      }
      
      // Create scenario
      const scenario = await base44.asServiceRole.entities.Scenario.create({
        title: body.title,
        description: body.description || '',
        inputs: body.inputs,
        results: body.results,
        premiumResults: body.premiumResults || null,
        property_address: body.property_address || '',
        is_favorite: body.is_favorite || false,
        tags: body.tags || [],
        folder: body.folder || '',
        created_date_scenario: new Date().toISOString()
      });
      
      return Response.json({ 
        data: scenario,
        message: 'Scenario created successfully' 
      }, { status: 201 });
    }
    
    // PUT /api/scenarios?id=xxx - Update scenario
    if (method === 'PUT' && scenarioId) {
      if (!validation.key.permissions.includes('write_scenarios')) {
        return Response.json({ error: 'Permission denied' }, { status: 403 });
      }
      
      const scenarios = await base44.asServiceRole.entities.Scenario.filter({ 
        id: scenarioId,
        created_by: validation.key.user_email 
      });
      
      if (scenarios.length === 0) {
        return Response.json({ error: 'Scenario not found' }, { status: 404 });
      }
      
      const body = await req.json();
      const updated = await base44.asServiceRole.entities.Scenario.update(scenarioId, body);
      
      return Response.json({ 
        data: updated,
        message: 'Scenario updated successfully' 
      });
    }
    
    // DELETE /api/scenarios?id=xxx - Delete scenario
    if (method === 'DELETE' && scenarioId) {
      if (!validation.key.permissions.includes('write_scenarios')) {
        return Response.json({ error: 'Permission denied' }, { status: 403 });
      }
      
      const scenarios = await base44.asServiceRole.entities.Scenario.filter({ 
        id: scenarioId,
        created_by: validation.key.user_email 
      });
      
      if (scenarios.length === 0) {
        return Response.json({ error: 'Scenario not found' }, { status: 404 });
      }
      
      await base44.asServiceRole.entities.Scenario.delete(scenarioId);
      
      return Response.json({ message: 'Scenario deleted successfully' });
    }
    
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
    
  } catch (error) {
    console.error('API Error:', error);
    return Response.json({ 
      error: 'Internal server error',
      details: error.message 
    }, { status: 500 });
  }
});