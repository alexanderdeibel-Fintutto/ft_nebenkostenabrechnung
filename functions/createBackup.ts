import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Create backup of entities
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const {
      name,
      backup_type = 'full',
      included_entities = []
    } = await req.json();

    if (!name) {
      return Response.json({ error: 'name required' }, { status: 400 });
    }

    const startTime = performance.now();

    // Create backup job
    const backupJob = await base44.asServiceRole.entities.BackupJob.create({
      name,
      backup_type,
      included_entities,
      status: 'running',
      started_at: new Date().toISOString(),
      initiated_by: user.email
    });

    try {
      const backupData = {
        metadata: {
          backup_id: backupJob.id,
          created_at: new Date().toISOString(),
          created_by: user.email,
          backup_type
        },
        entities: {}
      };

      let totalRecords = 0;

      // Backup specified entities
      const entitiesToBackup = included_entities.length > 0 
        ? included_entities 
        : ['Document', 'DocumentVersion', 'SharePermission'];

      for (const entityName of entitiesToBackup) {
        try {
          const records = await base44.asServiceRole.entities[entityName].list();
          backupData.entities[entityName] = records;
          totalRecords += records.length;
        } catch (error) {
          console.error(`Failed to backup ${entityName}:`, error);
          backupData.entities[entityName] = { error: error.message };
        }
      }

      // Convert to JSON and create file
      const jsonContent = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const file = new File([blob], `backup_${backupJob.id}.json`);

      // Upload backup file
      const upload = await base44.integrations.Core.UploadFile({ file });

      const duration = performance.now() - startTime;

      // Update backup job
      await base44.asServiceRole.entities.BackupJob.update(backupJob.id, {
        status: 'completed',
        file_url: upload.file_url,
        file_size: blob.size,
        records_count: totalRecords,
        completed_at: new Date().toISOString(),
        duration_ms: Math.round(duration)
      });

      // Log backup
      await base44.asServiceRole.entities.AuditLog.create({
        entity_type: 'system',
        action: 'create',
        actor_email: user.email,
        actor_name: user.full_name,
        resource_id: backupJob.id,
        resource_type: 'backup',
        resource_name: name,
        status: 'success',
        metadata: {
          records_count: totalRecords,
          file_size: blob.size,
          entities: entitiesToBackup
        },
        timestamp: new Date().toISOString()
      });

      return Response.json({
        success: true,
        backup_id: backupJob.id,
        file_url: upload.file_url,
        records_count: totalRecords,
        duration_ms: Math.round(duration)
      });

    } catch (error) {
      // Update backup job as failed
      await base44.asServiceRole.entities.BackupJob.update(backupJob.id, {
        status: 'failed',
        error_message: error.message,
        completed_at: new Date().toISOString()
      });

      throw error;
    }

  } catch (error) {
    console.error('Backup creation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});