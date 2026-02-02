import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generate a report based on template
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      template_id,
      formats = ['pdf'],
      custom_filters = {}
    } = await req.json();

    if (!template_id) {
      return Response.json({ error: 'template_id required' }, { status: 400 });
    }

    const startTime = performance.now();

    // Fetch template
    const template = await base44.entities.ReportTemplate.get(template_id);
    if (!template) {
      return Response.json({ error: 'Template not found' }, { status: 404 });
    }

    // Merge filters
    const filters = { ...template.filters, ...custom_filters };

    // Fetch data from sources
    const reportData = await fetchReportData(base44, template.data_sources, filters);

    // Generate files in requested formats
    const fileFormats = [];
    
    for (const format of formats) {
      let fileUrl = null;
      let fileSize = 0;

      if (format === 'csv') {
        const csvContent = generateCSV(reportData, template.columns);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const file = new File([blob], `${template.name}.csv`);
        const upload = await base44.integrations.Core.UploadFile({ file });
        fileUrl = upload.file_url;
        fileSize = blob.size;
      } else if (format === 'json') {
        const jsonContent = JSON.stringify(reportData, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const file = new File([blob], `${template.name}.json`);
        const upload = await base44.integrations.Core.UploadFile({ file });
        fileUrl = upload.file_url;
        fileSize = blob.size;
      }

      if (fileUrl) {
        fileFormats.push({ format, file_url: fileUrl, file_size: fileSize });
      }
    }

    const processingTime = performance.now() - startTime;

    // Create generated report record
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // Expire after 30 days

    const generatedReport = await base44.asServiceRole.entities.GeneratedReport.create({
      template_id,
      report_name: template.name,
      generated_by: user.email,
      generation_type: 'manual',
      file_formats: fileFormats,
      data_summary: {
        total_records: reportData.length,
        date_range: filters.date_range,
        filters_applied: filters
      },
      status: 'completed',
      processing_time_ms: processingTime,
      generated_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString()
    });

    // Update template usage count
    await base44.asServiceRole.entities.ReportTemplate.update(template_id, {
      usage_count: (template.usage_count || 0) + 1
    });

    // Log report generation
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'system',
      action: 'create',
      actor_email: user.email,
      actor_name: user.full_name,
      resource_id: generatedReport.id,
      resource_type: 'report',
      resource_name: template.name,
      status: 'success',
      metadata: {
        template_id,
        formats,
        total_records: reportData.length
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      report: generatedReport,
      processing_time_ms: processingTime
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

async function fetchReportData(base44, dataSources, filters) {
  const data = [];
  
  for (const source of dataSources) {
    try {
      const items = await base44.entities[source].filter(filters || {});
      data.push(...items);
    } catch (error) {
      console.error(`Failed to fetch ${source}:`, error);
    }
  }
  
  return data;
}

function generateCSV(data, columns) {
  if (!data.length) return '';
  
  const headers = columns?.map(col => col.label || col.field) || Object.keys(data[0]);
  const fields = columns?.map(col => col.field) || Object.keys(data[0]);
  
  let csv = headers.join(',') + '\n';
  
  for (const row of data) {
    const values = fields.map(field => {
      const value = row[field] || '';
      return typeof value === 'string' && value.includes(',') 
        ? `"${value}"` 
        : value;
    });
    csv += values.join(',') + '\n';
  }
  
  return csv;
}