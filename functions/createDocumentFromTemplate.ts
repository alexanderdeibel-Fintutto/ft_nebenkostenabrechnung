import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Creates a new document based on a template
 * Copies structure, applies initial values, sets up document metadata
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { templateId, documentName = null } = await req.json();

    if (!templateId) {
      return Response.json({ error: 'Missing template ID' }, { status: 400 });
    }

    // Get template
    const templates = await base44.entities.DocumentTemplate.list();
    const template = templates?.find(t => t.id === templateId);

    if (!template) {
      return Response.json({ error: 'Template not found' }, { status: 404 });
    }

    // Create new document
    const newDocument = await base44.entities.Document.create({
      name: documentName || `${template.name} - ${new Date().toLocaleDateString('de-DE')}`,
      document_type: template.document_type || template.category,
      tags: template.tags || [],
      notes: `Erstellt aus Template: ${template.name}`,
      archived: false,
      version: 1
    });

    // Create document version for template structure
    if (template.template_structure) {
      await base44.asServiceRole.entities.DocumentVersion.create({
        document_id: newDocument.id,
        version_number: 1,
        file_url: '', // Would be populated with actual file
        created_by: user.email,
        change_description: `Initialisiert aus Template: ${template.name}`,
        change_type: 'upload',
        is_current: true
      });
    }

    // Initialize AI insights if needed
    await base44.asServiceRole.entities.AIDocumentInsight.create({
      document_id: newDocument.id,
      insight_type: 'summary',
      processing_status: 'pending',
      tags: template.tags || [],
      predicted_category: template.category,
      summary: template.description
    });

    // Initialize lifecycle tracking
    await base44.asServiceRole.entities.DocumentLifecycle.create({
      document_id: newDocument.id,
      created_at: new Date().toISOString(),
      stage: 'active'
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'document_created_from_template',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: newDocument.id,
      action: 'create_from_template',
      status: 'success',
      metadata: {
        template_id: templateId,
        template_name: template.name,
        template_category: template.category
      }
    });

    return Response.json({
      success: true,
      document: newDocument,
      message: `Dokument "${newDocument.name}" wurde aus Template erstellt`
    });
  } catch (error) {
    console.error('Template creation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});