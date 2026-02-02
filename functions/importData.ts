import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Import data from various formats
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      name,
      file_url,
      source_format,
      target_entity,
      mapping = {}
    } = await req.json();

    if (!name || !file_url || !target_entity) {
      return Response.json({ 
        error: 'name, file_url, and target_entity required' 
      }, { status: 400 });
    }

    // Create migration record
    const migration = await base44.asServiceRole.entities.DataMigration.create({
      name,
      migration_type: 'import',
      source_format,
      target_entity,
      mapping,
      status: 'running',
      progress: {
        total_records: 0,
        processed_records: 0,
        failed_records: 0,
        skipped_records: 0
      },
      started_at: new Date().toISOString(),
      initiated_by: user.email
    });

    try {
      // Fetch source file
      const response = await fetch(file_url);
      const content = await response.text();

      let data = [];
      
      // Parse based on format
      if (source_format === 'json') {
        data = JSON.parse(content);
        if (!Array.isArray(data)) {
          data = [data];
        }
      } else if (source_format === 'csv') {
        data = parseCSV(content);
      }

      const totalRecords = data.length;
      let processed = 0;
      let failed = 0;
      const errorLog = [];

      // Process records
      for (let i = 0; i < data.length; i++) {
        try {
          const record = data[i];
          const mappedData = applyMapping(record, mapping);
          
          await base44.asServiceRole.entities[target_entity].create(mappedData);
          processed++;
        } catch (error) {
          failed++;
          errorLog.push({
            record_index: i,
            error: error.message
          });
        }
      }

      // Update migration
      await base44.asServiceRole.entities.DataMigration.update(migration.id, {
        status: 'completed',
        progress: {
          total_records: totalRecords,
          processed_records: processed,
          failed_records: failed,
          skipped_records: 0
        },
        error_log: errorLog.length > 0 ? errorLog : undefined,
        completed_at: new Date().toISOString()
      });

      return Response.json({
        success: true,
        migration_id: migration.id,
        total_records: totalRecords,
        processed_records: processed,
        failed_records: failed
      });

    } catch (error) {
      await base44.asServiceRole.entities.DataMigration.update(migration.id, {
        status: 'failed',
        completed_at: new Date().toISOString()
      });
      throw error;
    }

  } catch (error) {
    console.error('Import error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function parseCSV(content) {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const record = {};
    headers.forEach((header, index) => {
      record[header] = values[index];
    });
    data.push(record);
  }
  
  return data;
}

function applyMapping(record, mapping) {
  const mapped = {};
  
  for (const [targetField, sourceField] of Object.entries(mapping)) {
    if (record[sourceField] !== undefined) {
      mapped[targetField] = record[sourceField];
    }
  }
  
  // Include unmapped fields
  for (const [key, value] of Object.entries(record)) {
    if (!Object.values(mapping).includes(key) && !mapped[key]) {
      mapped[key] = value;
    }
  }
  
  return mapped;
}