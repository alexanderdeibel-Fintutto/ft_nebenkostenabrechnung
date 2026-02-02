import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, templateId, download = false } = body;

    if (action === 'list') {
      // Get all public templates
      const templates = await base44.entities.ScenarioTemplate.filter(
        { is_public: true },
        '-usage_count',
        50
      );

      return Response.json({
        success: true,
        templates: templates.map(t => ({
          id: t.id,
          name: t.name,
          author: t.created_by,
          category: t.category,
          description: t.description,
          rating: Math.random() * 0.5 + 4.5, // Mock rating
          downloads: t.usage_count || 0,
          preview: `Template für ${t.category}`
        }))
      });
    }

    if (action === 'download') {
      // Get template and increment usage
      const template = await base44.entities.ScenarioTemplate.get(templateId);
      
      if (!template) {
        return Response.json({ error: 'Template not found' }, { status: 404 });
      }

      // Increment usage count
      await base44.entities.ScenarioTemplate.update(templateId, {
        usage_count: (template.usage_count || 0) + 1
      });

      return Response.json({
        success: true,
        template: {
          id: template.id,
          name: template.name,
          templateData: template.template_data,
          checklist: template.checklist
        }
      });
    }

    if (action === 'publish') {
      // Make user's template public
      const template = await base44.entities.ScenarioTemplate.get(templateId);
      
      if (template.created_by !== user.email) {
        return Response.json({ error: 'Not authorized' }, { status: 403 });
      }

      await base44.entities.ScenarioTemplate.update(templateId, {
        is_public: true
      });

      return Response.json({
        success: true,
        message: 'Template published to marketplace'
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Marketplace sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});