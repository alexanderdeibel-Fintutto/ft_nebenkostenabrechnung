import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Processes batch operations asynchronously
 * Handles: bulk_share, bulk_delete, bulk_tag, bulk_export
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { batchId } = await req.json();

    // Get batch operation
    const batches = await base44.asServiceRole.entities.BatchOperation.filter({
      id: batchId
    });

    if (!batches || batches.length === 0) {
      return Response.json({ error: 'Batch not found' }, { status: 404 });
    }

    const batch = batches[0];

    // Update status to processing
    await base44.asServiceRole.entities.BatchOperation.update(batchId, {
      status: 'processing',
      started_at: new Date().toISOString()
    });

    let successCount = 0;
    let failureCount = 0;
    const errors = [];

    try {
      // Process based on operation type
      switch (batch.operation_type) {
        case 'bulk_share': {
          const { targetEmails, accessLevel, expirationType } = batch.parameters;
          
          for (const docId of batch.document_ids) {
            for (const email of targetEmails) {
              try {
                await base44.asServiceRole.entities.SharePermission.create({
                  share_id: `share_${docId}_${email}`,
                  document_id: docId,
                  target_email: email,
                  permission_level: accessLevel
                });
                successCount++;
              } catch (err) {
                failureCount++;
                errors.push(`Doc ${docId} -> ${email}: ${err.message}`);
              }
            }
            // Update progress
            await base44.asServiceRole.entities.BatchOperation.update(batchId, {
              processed_items: successCount + failureCount,
              successful_items: successCount,
              failed_items: failureCount,
              progress_percentage: Math.round(((successCount + failureCount) / (batch.document_ids.length * targetEmails.length)) * 100)
            });
          }
          break;
        }

        case 'bulk_tag': {
          const { tags } = batch.parameters;
          
          for (const docId of batch.document_ids) {
            try {
              const docs = await base44.asServiceRole.entities.Document.filter({ id: docId });
              if (docs?.[0]) {
                const currentTags = docs[0].tags || [];
                const newTags = Array.from(new Set([...currentTags, ...tags]));
                await base44.asServiceRole.entities.Document.update(docId, { tags: newTags });
                successCount++;
              }
            } catch (err) {
              failureCount++;
              errors.push(`Doc ${docId}: ${err.message}`);
            }
            
            await base44.asServiceRole.entities.BatchOperation.update(batchId, {
              processed_items: successCount + failureCount,
              successful_items: successCount,
              failed_items: failureCount,
              progress_percentage: Math.round(((successCount + failureCount) / batch.document_ids.length) * 100)
            });
          }
          break;
        }

        case 'bulk_delete': {
          for (const docId of batch.document_ids) {
            try {
              await base44.asServiceRole.entities.Document.delete(docId);
              successCount++;
            } catch (err) {
              failureCount++;
              errors.push(`Doc ${docId}: ${err.message}`);
            }
            
            await base44.asServiceRole.entities.BatchOperation.update(batchId, {
              processed_items: successCount + failureCount,
              successful_items: successCount,
              failed_items: failureCount,
              progress_percentage: Math.round(((successCount + failureCount) / batch.document_ids.length) * 100)
            });
          }
          break;
        }

        default:
          throw new Error(`Unknown operation type: ${batch.operation_type}`);
      }

      // Mark as completed
      await base44.asServiceRole.entities.BatchOperation.update(batchId, {
        status: 'completed',
        completed_at: new Date().toISOString(),
        result_summary: {
          successCount,
          failureCount,
          errors: errors.slice(0, 10) // Keep first 10 errors
        }
      });

      // Log action
      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'batch_operation_completed',
        actor_email: user.email,
        actor_role: user.role,
        resource_type: 'batch',
        resource_id: batchId,
        action: batch.operation_type,
        status: 'success',
        metadata: {
          operationType: batch.operation_type,
          totalItems: batch.total_items,
          successCount,
          failureCount
        }
      });

      return Response.json({
        success: true,
        batch: await base44.asServiceRole.entities.BatchOperation.filter({ id: batchId }).then(b => b?.[0])
      });
    } catch (processingError) {
      await base44.asServiceRole.entities.BatchOperation.update(batchId, {
        status: 'failed',
        completed_at: new Date().toISOString(),
        error_message: processingError.message
      });

      throw processingError;
    }
  } catch (error) {
    console.error('Batch processing error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});