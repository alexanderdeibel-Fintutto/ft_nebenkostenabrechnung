import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Applies selected suggestions to a document
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, suggestionIds } = await req.json();

    if (!documentId || !suggestionIds?.length) {
      return Response.json({ error: 'Missing parameters' }, { status: 400 });
    }

    // Get document
    const docs = await base44.entities.Document.list();
    const document = docs?.find(d => d.id === documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get suggestions
    const allSuggestions = await base44.asServiceRole.entities.DocumentSuggestion.filter({
      document_id: documentId
    });

    const suggestionsToApply = allSuggestions?.filter(s => suggestionIds.includes(s.id)) || [];

    const results = [];
    let updatedDocument = { ...document };

    // Apply each suggestion
    for (const suggestion of suggestionsToApply) {
      try {
        switch (suggestion.action_type) {
          case 'add_tag': {
            const newTags = [...(updatedDocument.tags || [])];
            if (!newTags.includes(suggestion.suggested_value)) {
              newTags.push(suggestion.suggested_value);
            }
            updatedDocument.tags = newTags;
            break;
          }

          case 'set_category': {
            updatedDocument.document_type = suggestion.suggested_value;
            break;
          }

          case 'apply_template': {
            // This would be handled separately in a real scenario
            updatedDocument.notes = (updatedDocument.notes || '') + 
              `\n[Template: ${suggestion.suggested_value}]`;
            break;
          }

          case 'set_retention': {
            // Create or update retention policy
            const lifecycles = await base44.asServiceRole.entities.DocumentLifecycle.filter({
              document_id: documentId
            });

            if (lifecycles?.length > 0) {
              await base44.asServiceRole.entities.DocumentLifecycle.update(
                lifecycles[0].id,
                {
                  retention_policy_id: suggestion.suggested_value,
                  lifecycle_notes: `Auto-applied retention: ${suggestion.reasoning}`
                }
              );
            } else {
              await base44.asServiceRole.entities.DocumentLifecycle.create({
                document_id: documentId,
                created_at: new Date().toISOString(),
                stage: 'active',
                retention_policy_id: suggestion.suggested_value,
                lifecycle_notes: `Auto-applied retention: ${suggestion.reasoning}`
              });
            }
            break;
          }

          case 'share_with': {
            // Create share permission
            if (suggestion.suggested_value) {
              await base44.asServiceRole.entities.SharePermission.create({
                share_id: `auto-${Date.now()}`,
                document_id: documentId,
                target_email: suggestion.suggested_value,
                permission_level: 'view',
                can_view: true,
                can_download: true
              });
            }
            break;
          }
        }

        // Mark suggestion as applied
        await base44.asServiceRole.entities.DocumentSuggestion.update(suggestion.id, {
          status: 'applied',
          applied_at: new Date().toISOString()
        });

        results.push({
          suggestion_id: suggestion.id,
          status: 'applied',
          action_type: suggestion.action_type
        });
      } catch (error) {
        results.push({
          suggestion_id: suggestion.id,
          status: 'failed',
          error: error.message
        });
      }
    }

    // Update document with changes
    await base44.entities.Document.update(documentId, updatedDocument);

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'suggestions_applied',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'apply_suggestions',
      status: 'success',
      metadata: {
        suggestion_count: suggestionsToApply.length,
        successful_count: results.filter(r => r.status === 'applied').length
      }
    });

    return Response.json({
      success: true,
      applied_count: results.filter(r => r.status === 'applied').length,
      failed_count: results.filter(r => r.status === 'failed').length,
      results
    });
  } catch (error) {
    console.error('Apply suggestions error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});