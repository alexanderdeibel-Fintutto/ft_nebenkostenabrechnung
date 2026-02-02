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
    
    if (!validation.key.permissions.includes('read_templates')) {
      return Response.json({ error: 'Permission denied' }, { status: 403 });
    }
    
    const method = req.method;
    const url = new URL(req.url);
    const templateId = url.searchParams.get('id');
    
    // GET /api/templates - List templates
    if (method === 'GET' && !templateId) {
      const category = url.searchParams.get('category');
      const limit = parseInt(url.searchParams.get('limit') || '50');
      
      let templates = await base44.asServiceRole.entities.ScenarioTemplate.filter(
        { created_by: validation.key.user_email },
        '-created_date',
        limit
      );
      
      // Also include public templates
      const publicTemplates = await base44.asServiceRole.entities.ScenarioTemplate.filter(
        { is_public: true },
        '-created_date',
        limit
      );
      
      templates = [...templates, ...publicTemplates.filter(t => !templates.find(mt => mt.id === t.id))];
      
      if (category) {
        templates = templates.filter(t => t.category === category);
      }
      
      return Response.json({
        data: templates,
        meta: {
          total: templates.length,
          limit
        }
      });
    }
    
    // GET /api/templates?id=xxx - Get single template
    if (method === 'GET' && templateId) {
      const templates = await base44.asServiceRole.entities.ScenarioTemplate.filter({ id: templateId });
      
      if (templates.length === 0) {
        return Response.json({ error: 'Template not found' }, { status: 404 });
      }
      
      const template = templates[0];
      
      // Check access
      if (template.created_by !== validation.key.user_email && 
          !template.is_public && 
          !template.shared_with?.includes(validation.key.user_email)) {
        return Response.json({ error: 'Access denied' }, { status: 403 });
      }
      
      return Response.json({ data: template });
    }
    
    // POST /api/templates - Create template
    if (method === 'POST') {
      if (!validation.key.permissions.includes('write_templates')) {
        return Response.json({ error: 'Permission denied' }, { status: 403 });
      }
      
      const body = await req.json();
      
      if (!body.name || !body.template_data) {
        return Response.json({ 
          error: 'Missing required fields: name, template_data' 
        }, { status: 400 });
      }
      
      const template = await base44.asServiceRole.entities.ScenarioTemplate.create({
        name: body.name,
        description: body.description || '',
        category: body.category || 'custom',
        template_data: body.template_data,
        is_public: body.is_public || false,
        tags: body.tags || []
      });
      
      return Response.json({ 
        data: template,
        message: 'Template created successfully' 
      }, { status: 201 });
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