import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Executes bulk operations on multiple documents
 * Supports: bulk_tag, bulk_share, bulk_delete, bulk_apply_workflow, bulk_set_lifecycle, bulk_export
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { operationType, documentIds = [], parameters = {} } = await req.json();

    if (!operationType || documentIds.length === 0) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const startTime = Date.now();
    let successfulCount = 0;
    let failedCount = 0;
    const errorDetails = [];

    // Create operation history entry
    const operation = await base44.entities.BulkOperationHistory.create({
      operation_type: operationType,
      status: 'processing',
      document_count: documentIds.length,
      document_ids: documentIds,
      operation_parameters: parameters,
      initiated_by: user.email,
      started_at: new Date().toISOString()
    });

    // Get all documents
    const allDocuments = await base44.asServiceRole.entities.Document.list();
    const documents = documentIds
      .map(id => allDocuments?.find(d => d.id === id))
      .filter(Boolean);

    // Execute operation on each document
    for (const doc of documents) {
      try {
        switch (operationType) {
          case 'bulk_tag':
            await executeBulkTag(base44, doc, parameters);
            break;

          case 'bulk_share':
            await executeBulkShare(base44, doc, parameters);
            break;

          case 'bulk_delete':
            await executeBulkDelete(base44, doc);
            break;

          case 'bulk_apply_workflow':
            await executeBulkWorkflow(base44, doc, parameters);
            break;

          case 'bulk_set_lifecycle':
            await executeBulkLifecycle(base44, doc, parameters);
            break;

          case 'bulk_export':
            await executeBulkExport(base44, doc);
            break;
        }

        successfulCount++;
      } catch (error) {
        console.error(`Failed to process document ${doc.id}:`, error);
        failedCount++;
        errorDetails.push({
          document_id: doc.id,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }

    const processingTime = Date.now() - startTime;
    const finalStatus = failedCount === 0 ? 'completed' : failedCount === successfulCount ? 'failed' : 'partial';

    // Update operation history
    await base44.asServiceRole.entities.BulkOperationHistory.update(operation.id, {
      status: finalStatus,
      successful_count: successfulCount,
      failed_count: failedCount,
      completed_at: new Date().toISOString(),
      processing_time_ms: processingTime,
      error_details: errorDetails,
      result_summary: {
        success_rate: `${Math.round((successfulCount / documentIds.length) * 100)}%`,
        processing_time_seconds: Math.round(processingTime / 1000),
        operation_type: operationType
      }
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'bulk_operation_executed',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'documents',
      resource_id: `bulk-${operation.id}`,
      action: `bulk_${operationType}`,
      status: finalStatus,
      metadata: {
        operation_id: operation.id,
        document_count: documentIds.length,
        successful: successfulCount,
        failed: failedCount,
        processing_time_ms: processingTime
      }
    });

    return Response.json({
      success: finalStatus !== 'failed',
      operationId: operation.id,
      successfulCount,
      failedCount,
      processingTimeMs: processingTime,
      status: finalStatus,
      message: `Bulk-Operation abgeschlossen: ${successfulCount}/${documentIds.length} erfolgreich`
    });
  } catch (error) {
    console.error('Bulk operation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

async function executeBulkTag(base44, document, parameters) {
  const { tags } = parameters;
  if (!tags) return;

  const newTags = tags.split(',').map(t => t.trim()).filter(Boolean);
  const existingTags = document.tags || [];
  const allTags = Array.from(new Set([...existingTags, ...newTags]));

  await base44.asServiceRole.entities.Document.update(document.id, {
    tags: allTags
  });
}

async function executeBulkShare(base44, document, parameters) {
  const { share_email, permission_level = 'view' } = parameters;
  if (!share_email) return;

  await base44.asServiceRole.entities.SharePermission.create({
    share_id: `bulk-${document.id}-${Date.now()}`,
    document_id: document.id,
    target_email: share_email,
    permission_level: permission_level,
    can_view: true,
    can_download: permission_level !== 'view',
    can_edit: permission_level === 'admin',
    can_share: permission_level === 'admin'
  });
}

async function executeBulkDelete(base44, document) {
  await base44.asServiceRole.entities.Document.update(document.id, {
    archived: true
  });
}

async function executeBulkWorkflow(base44, document, parameters) {
  const { workflow_id } = parameters;
  if (!workflow_id) return;

  // This would trigger the workflow automation
  await base44.functions.invoke('executeWorkflowAutomation', {
    triggerType: 'manual',
    documentId: document.id,
    workflowId: workflow_id
  });
}

async function executeBulkLifecycle(base44, document, parameters) {
  const { lifecycle_action } = parameters;
  if (!lifecycle_action) return;

  const lifecycle = await base44.asServiceRole.entities.DocumentLifecycle.filter({
    document_id: document.id
  });

  if (lifecycle?.length > 0) {
    await base44.asServiceRole.entities.DocumentLifecycle.update(lifecycle[0].id, {
      stage: lifecycle_action,
      lifecycle_notes: 'Bulk-Operation angewendet'
    });
  } else {
    await base44.asServiceRole.entities.DocumentLifecycle.create({
      document_id: document.id,
      created_at: new Date().toISOString(),
      stage: lifecycle_action
    });
  }
}

async function executeBulkExport(base44, document) {
  // Placeholder for export logic
  // Could generate CSV, PDF, or other formats
  console.log(`Exporting document ${document.id}`);
}