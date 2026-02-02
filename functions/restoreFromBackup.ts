import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Restore data from backup
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const {
      backup_id,
      restore_type = 'full',
      selected_entities = []
    } = await req.json();

    if (!backup_id) {
      return Response.json({ error: 'backup_id required' }, { status: 400 });
    }

    const startTime = performance.now();

    // Get backup job
    const backupJob = await base44.asServiceRole.entities.BackupJob.get(backup_id);
    if (!backupJob) {
      return Response.json({ error: 'Backup not found' }, { status: 404 });
    }

    if (!backupJob.file_url) {
      return Response.json({ error: 'Backup file not available' }, { status: 400 });
    }

    // Create restore point
    const restorePoint = await base44.asServiceRole.entities.RestorePoint.create({
      backup_id,
      restore_type,
      restored_entities: selected_entities,
      status: 'running',
      started_at: new Date().toISOString(),
      initiated_by: user.email
    });

    try {
      // Fetch backup file
      const response = await fetch(backupJob.file_url);
      const backupData = await response.json();

      let totalRestored = 0;
      const conflicts = [];

      const entitiesToRestore = restore_type === 'selective' && selected_entities.length > 0
        ? selected_entities
        : Object.keys(backupData.entities || {});

      // Restore entities
      for (const entityName of entitiesToRestore) {
        const records = backupData.entities[entityName];
        if (!records || records.error) continue;

        try {
          for (const record of records) {
            try {
              // Remove system fields before creating
              const { id, created_date, updated_date, created_by, created_by_id, is_sample, ...data } = record;
              
              await base44.asServiceRole.entities[entityName].create(data);
              totalRestored++;
            } catch (error) {
              conflicts.push({
                entity: entityName,
                record_id: record.id,
                conflict_type: 'creation_failed',
                resolution: 'skipped'
              });
            }
          }
        } catch (error) {
          console.error(`Failed to restore ${entityName}:`, error);
        }
      }

      const duration = performance.now() - startTime;

      // Update restore point
      await base44.asServiceRole.entities.RestorePoint.update(restorePoint.id, {
        status: 'completed',
        records_restored: totalRestored,
        conflicts: conflicts.length > 0 ? conflicts : undefined,
        completed_at: new Date().toISOString(),
        duration_ms: Math.round(duration)
      });

      // Log restore
      await base44.asServiceRole.entities.AuditLog.create({
        entity_type: 'system',
        action: 'create',
        actor_email: user.email,
        actor_name: user.full_name,
        resource_id: restorePoint.id,
        resource_type: 'restore',
        resource_name: backupJob.name,
        status: 'success',
        metadata: {
          records_restored: totalRestored,
          conflicts_count: conflicts.length,
          entities: entitiesToRestore
        },
        timestamp: new Date().toISOString()
      });

      return Response.json({
        success: true,
        restore_point_id: restorePoint.id,
        records_restored: totalRestored,
        conflicts_count: conflicts.length,
        duration_ms: Math.round(duration)
      });

    } catch (error) {
      // Update restore point as failed
      await base44.asServiceRole.entities.RestorePoint.update(restorePoint.id, {
        status: 'failed',
        error_message: error.message,
        completed_at: new Date().toISOString()
      });

      throw error;
    }

  } catch (error) {
    console.error('Restore error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});