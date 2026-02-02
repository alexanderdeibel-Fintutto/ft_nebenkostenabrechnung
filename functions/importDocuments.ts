import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Imports documents from export file with optional mapping
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { source_file_url, import_type, import_mappings } = await req.json();

    if (!source_file_url) {
      return Response.json({ error: 'No source file specified' }, { status: 400 });
    }

    const startTime = Date.now();
    const documentsImported = [];
    let successCount = 0;
    let failedCount = 0;
    const validationErrors = [];

    // Fetch and parse export file
    let exportPayload = null;
    try {
      const response = await fetch(source_file_url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch file`);
      }
      const content = await response.text();
      
      if (!content?.trim()) {
        throw new Error('Empty file');
      }
      
      try {
        exportPayload = JSON.parse(content);
      } catch (parseError) {
        throw new Error(`Invalid JSON: ${parseError.message}`);
      }
    } catch (error) {
      validationErrors.push(`Failed to fetch/parse export file: ${error.message}`);
      return Response.json({ 
        error: 'Invalid export file',
        details: error.message 
      }, { status: 400 });
    }

    if (!exportPayload || !Array.isArray(exportPayload.documents)) {
      validationErrors.push('Export must contain "documents" array');
      return Response.json({ 
        error: 'Invalid export format',
        details: 'Missing or invalid documents array'
      }, { status: 400 });
    }

    if (exportPayload.documents.length === 0) {
      return Response.json({ 
        error: 'No documents to import',
        details: 'Export file contains no documents'
      }, { status: 400 });
    }

    // Import each document
    for (const docExport of exportPayload.documents) {
      try {
        const originalDoc = docExport.document;
        const newDoc = {
          name: originalDoc.name,
          document_type: originalDoc.document_type,
          file_url: originalDoc.file_url,
          file_type: originalDoc.file_type,
          file_size: originalDoc.file_size,
          date: originalDoc.date,
          notes: originalDoc.notes,
          tags: import_mappings.merge_tags ? originalDoc.tags : []
        };

        // Check if document exists
        let importedDoc;
        if (import_mappings.overwrite_existing && originalDoc.id) {
          // Try to update if exists
          try {
            importedDoc = await base44.asServiceRole.entities.Document.update(
              originalDoc.id,
              newDoc
            );
          } catch (err) {
            // Create if not exists
            importedDoc = await base44.asServiceRole.entities.Document.create(newDoc);
          }
        } else {
          importedDoc = await base44.asServiceRole.entities.Document.create(newDoc);
        }

        // Import metadata
        if (import_mappings.preserve_metadata && docExport.metadata) {
          // Import health scores
          if (docExport.metadata.health_scores?.length > 0) {
            for (const health of docExport.metadata.health_scores) {
              await base44.asServiceRole.entities.DocumentHealthScore.create({
                ...health,
                document_id: importedDoc.id
              });
            }
          }

          // Import AI insights
          if (docExport.metadata.ai_insights?.length > 0) {
            for (const insight of docExport.metadata.ai_insights) {
              await base44.asServiceRole.entities.AIDocumentInsight.create({
                ...insight,
                document_id: importedDoc.id
              });
            }
          }
        }

        // Import permissions
        if (import_mappings.preserve_permissions && docExport.permissions?.length > 0) {
          for (const perm of docExport.permissions) {
            await base44.asServiceRole.entities.SharePermission.create({
              ...perm,
              document_id: importedDoc.id
            });
          }
        }

        // Import versions
        if (docExport.versions?.length > 0) {
          for (const version of docExport.versions) {
            await base44.asServiceRole.entities.DocumentVersion.create({
              ...version,
              document_id: importedDoc.id
            });
          }
        }

        documentsImported.push({
          original_id: originalDoc.id,
          new_id: importedDoc.id,
          name: importedDoc.name,
          status: 'success'
        });

        successCount++;

        // Log import
        await base44.asServiceRole.entities.ActivityLog.create({
          document_id: importedDoc.id,
          activity_type: 'created',
          actor_email: user.email,
          actor_name: user.full_name,
          action_description: `Dokument importiert von ${source_file_url}`,
          metadata: {
            import_type,
            original_id: originalDoc.id
          },
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        failedCount++;
        documentsImported.push({
          original_id: docExport.document?.id,
          name: docExport.document?.name,
          status: 'failed',
          error: error.message
        });
        validationErrors.push(`Failed to import ${docExport.document?.name}: ${error.message}`);
      }
    }

    // Create import record
    const importRecord = await base44.asServiceRole.entities.DocumentImport.create({
      import_type,
      source_file_url,
      import_mappings,
      documents_imported: documentsImported,
      total_documents: exportPayload.documents.length,
      successful_count: successCount,
      failed_count: failedCount,
      status: failedCount === 0 ? 'completed' : failedCount === successCount ? 'failed' : 'completed',
      progress_percent: 100,
      initiated_by: user.email,
      started_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      processing_time_ms: Date.now() - startTime,
      validation_errors: validationErrors
    });

    return Response.json({
      success: failedCount === 0,
      import: importRecord,
      successCount,
      failedCount,
      processingTime: Date.now() - startTime
    });
  } catch (error) {
    console.error('Import error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});