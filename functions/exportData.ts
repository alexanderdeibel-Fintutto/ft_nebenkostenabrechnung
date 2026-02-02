import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Export data to various formats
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
      source_entity,
      target_format = 'json',
      filters = {}
    } = await req.json();

    if (!name || !source_entity) {
      return Response.json({ 
        error: 'name and source_entity required' 
      }, { status: 400 });
    }

    // Create migration record
    const migration = await base44.asServiceRole.entities.DataMigration.create({
      name,
      migration_type: 'export',
      source_entity,
      target_format,
      status: 'running',
      started_at: new Date().toISOString(),
      initiated_by: user.email
    });

    try {
      // Fetch data
      const data = await base44.asServiceRole.entities[source_entity].filter(filters);
      
      let fileContent;
      let fileName;
      let mimeType;

      if (target_format === 'json') {
        fileContent = JSON.stringify(data, null, 2);
        fileName = `${source_entity}_export.json`;
        mimeType = 'application/json';
      } else if (target_format === 'csv') {
        fileContent = convertToCSV(data);
        fileName = `${source_entity}_export.csv`;
        mimeType = 'text/csv';
      } else if (target_format === 'xml') {
        fileContent = convertToXML(data, source_entity);
        fileName = `${source_entity}_export.xml`;
        mimeType = 'application/xml';
      }

      // Upload file
      const blob = new Blob([fileContent], { type: mimeType });
      const file = new File([blob], fileName);
      const upload = await base44.integrations.Core.UploadFile({ file });

      // Update migration
      await base44.asServiceRole.entities.DataMigration.update(migration.id, {
        status: 'completed',
        progress: {
          total_records: data.length,
          processed_records: data.length,
          failed_records: 0,
          skipped_records: 0
        },
        result_file_url: upload.file_url,
        completed_at: new Date().toISOString()
      });

      return Response.json({
        success: true,
        migration_id: migration.id,
        file_url: upload.file_url,
        total_records: data.length
      });

    } catch (error) {
      await base44.asServiceRole.entities.DataMigration.update(migration.id, {
        status: 'failed',
        completed_at: new Date().toISOString()
      });
      throw error;
    }

  } catch (error) {
    console.error('Export error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function convertToCSV(data) {
  if (!data.length) return '';
  
  const headers = Object.keys(data[0]);
  let csv = headers.join(',') + '\n';
  
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header] || '';
      return typeof value === 'string' && value.includes(',') 
        ? `"${value}"` 
        : value;
    });
    csv += values.join(',') + '\n';
  }
  
  return csv;
}

function convertToXML(data, rootName) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}s>\n`;
  
  for (const item of data) {
    xml += `  <${rootName}>\n`;
    for (const [key, value] of Object.entries(item)) {
      xml += `    <${key}>${escapeXML(value)}</${key}>\n`;
    }
    xml += `  </${rootName}>\n`;
  }
  
  xml += `</${rootName}s>`;
  return xml;
}

function escapeXML(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}