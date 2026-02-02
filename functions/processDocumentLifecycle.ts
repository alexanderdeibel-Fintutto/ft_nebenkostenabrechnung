import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Processes document lifecycle management
 * Archives old documents, applies retention policies, schedules deletions
 * Typically called daily as a scheduled automation
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { documentId = null } = await req.json();

    // Get all retention policies
    const policies = await base44.asServiceRole.entities.RetentionPolicy.filter({
      is_active: true
    });

    let processedCount = 0;
    let archivedCount = 0;
    let deletedCount = 0;
    let reminderCount = 0;

    // Get documents
    let documents = await base44.asServiceRole.entities.Document.list();
    if (!documents) documents = [];

    // Filter if specific document
    if (documentId) {
      documents = documents.filter(d => d.id === documentId);
    }

    for (const doc of documents) {
      try {
        // Get or create lifecycle record
        let lifecycle = await base44.asServiceRole.entities.DocumentLifecycle.filter({
          document_id: doc.id
        });

        if (!lifecycle || lifecycle.length === 0) {
          lifecycle = [await base44.asServiceRole.entities.DocumentLifecycle.create({
            document_id: doc.id,
            created_at: doc.created_date,
            stage: 'active'
          })];
        }

        const lifecycleRecord = lifecycle[0];

        // Check if compliance hold is active
        if (lifecycleRecord.compliance_hold) {
          continue;
        }

        // Find applicable retention policy
        const applicablePolicy = policies.find(p => {
          if (p.apply_to_document_types?.length > 0) {
            return p.apply_to_document_types.includes(doc.document_type);
          }
          if (p.apply_to_tags?.length > 0) {
            return doc.tags?.some(tag => p.apply_to_tags.includes(tag));
          }
          return false;
        });

        if (!applicablePolicy) {
          processedCount++;
          continue;
        }

        // Calculate retention end date
        const createdDate = new Date(doc.created_date);
        let retentionEndDate = new Date(createdDate);

        if (applicablePolicy.retention_period_type === 'days') {
          retentionEndDate.setDate(retentionEndDate.getDate() + applicablePolicy.retention_period_days);
        } else if (applicablePolicy.retention_period_type === 'months') {
          retentionEndDate.setMonth(retentionEndDate.getMonth() + applicablePolicy.retention_period_days);
        } else if (applicablePolicy.retention_period_type === 'years') {
          retentionEndDate.setFullYear(retentionEndDate.getFullYear() + applicablePolicy.retention_period_days);
        }

        const now = new Date();
        const daysUntilDeletion = Math.ceil((retentionEndDate - now) / (1000 * 60 * 60 * 24));

        // Send reminder if applicable
        if (applicablePolicy.send_reminder && daysUntilDeletion === applicablePolicy.reminder_days_before) {
          await base44.integrations.Core.SendEmail({
            to: applicablePolicy.approval_email || doc.created_by,
            subject: `Dokument wird bald gelöscht: ${doc.name}`,
            body: `Das Dokument "${doc.name}" wird in ${daysUntilDeletion} Tagen gemäß Aufbewahrungsrichtlinie gelöscht.\n\nAktion: ${applicablePolicy.final_action}\n\nWenn Sie dieses Dokument behalten möchten, wenden Sie sich bitte an den Administrator.`
          });
          reminderCount++;
        }

        // Process based on retention period
        if (daysUntilDeletion <= 0) {
          // Retention period expired - execute final action
          if (applicablePolicy.require_approval && lifecycleRecord.stage !== 'scheduled_for_deletion') {
            // Schedule for deletion and request approval
            await base44.asServiceRole.entities.DocumentLifecycle.update(lifecycleRecord.id, {
              stage: 'scheduled_for_deletion',
              scheduled_deletion_date: now.toISOString(),
              retention_policy_id: applicablePolicy.id,
              lifecycle_notes: 'Awaiting approval for deletion'
            });
          } else {
            // Execute final action
            if (applicablePolicy.final_action === 'hard_delete') {
              await base44.asServiceRole.entities.Document.delete(doc.id);
              await base44.asServiceRole.entities.DocumentLifecycle.update(lifecycleRecord.id, {
                stage: 'deleted',
                deleted_at: now.toISOString(),
                storage_location: 'none'
              });
              deletedCount++;
            } else if (applicablePolicy.final_action === 'move_to_cold_storage') {
              await base44.asServiceRole.entities.DocumentLifecycle.update(lifecycleRecord.id, {
                stage: 'archived',
                archived_at: now.toISOString(),
                storage_location: 'cold_storage',
                retention_policy_id: applicablePolicy.id
              });
              archivedCount++;
            } else {
              // soft_delete - just mark as archived
              await base44.asServiceRole.entities.DocumentLifecycle.update(lifecycleRecord.id, {
                stage: 'archived',
                archived_at: now.toISOString(),
                storage_location: 'archive_storage',
                retention_policy_id: applicablePolicy.id
              });
              archivedCount++;
            }
          }
        } else if (daysUntilDeletion <= 90 && lifecycleRecord.stage === 'active') {
          // Document approaching retention limit
          await base44.asServiceRole.entities.DocumentLifecycle.update(lifecycleRecord.id, {
            retention_policy_id: applicablePolicy.id,
            lifecycle_notes: `Retention period will expire in ${daysUntilDeletion} days`
          });
        }

        processedCount++;
      } catch (error) {
        console.error(`Failed to process lifecycle for doc ${doc.id}:`, error);
      }
    }

    // Log activity
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'lifecycle_processed',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: 'bulk_lifecycle',
      action: 'process_lifecycle',
      status: 'success',
      metadata: {
        processed: processedCount,
        archived: archivedCount,
        deleted: deletedCount,
        reminders_sent: reminderCount
      }
    });

    return Response.json({
      success: true,
      processed: processedCount,
      archived: archivedCount,
      deleted: deletedCount,
      remindersSent: reminderCount
    });
  } catch (error) {
    console.error('Lifecycle processing error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});