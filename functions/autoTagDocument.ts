import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Applies auto-suggested tags to a document based on AI insights
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, suggestedTags } = await req.json();

    if (!documentId || !suggestedTags) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get current document
    const documents = await base44.entities.Document.list();
    const doc = documents?.find(d => d.id === documentId);

    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Merge with existing tags
    const existingTags = doc.tags || [];
    const newTags = Array.from(new Set([...existingTags, ...suggestedTags]));

    // Update document with tags
    await base44.entities.Document.update(documentId, {
      tags: newTags
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'document_tagged',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'auto_tag',
      status: 'success',
      metadata: {
        applied_tags: suggestedTags,
        total_tags: newTags.length
      }
    });

    return Response.json({
      success: true,
      appliedTags: suggestedTags,
      allTags: newTags
    });
  } catch (error) {
    console.error('Auto-tag error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});