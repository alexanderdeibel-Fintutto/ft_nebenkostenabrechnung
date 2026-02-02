import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Exports documents with metadata, versions, and optional permissions
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentIds,
      exportType,
      include_versions,
      include_metadata,
      include_permissions,
      include_activity_log,
      export_format
    } = await req.json();

    if (!documentIds || documentIds.length === 0) {
      return Response.json({ error: 'No documents specified' }, { status: 400 });
    }

    const startTime = Date.now();

    // Fetch all documents
    const documents = await base44.asServiceRole.entities.Document.filter({
      id: { $in: documentIds }
    });

    if (!documents || documents.length === 0) {
      return Response.json({ error: 'Documents not found' }, { status: 404 });
    }

    // Build export payload
    const exportPayload = {
      export_metadata: {
        exported_by: user.email,
        exported_at: new Date().toISOString(),
        export_type: exportType,
        app_version: '1.0'
      },
      documents: []
    };

    // Process each document
    for (const doc of documents) {
      const docExport = {
        document: doc,
        versions: [],
        metadata: {},
        permissions: [],
        activity: []
      };

      // Fetch versions
      if (include_versions) {
        const versions = await base44.asServiceRole.entities.DocumentVersion.filter({
          document_id: doc.id
        }, '-created_date');
        docExport.versions = versions || [];
      }

      // Fetch metadata
      if (include_metadata) {
        const health = await base44.asServiceRole.entities.DocumentHealthScore.filter({
          document_id: doc.id
        }, '-calculated_at', 1);
        const intelligence = await base44.asServiceRole.entities.AIDocumentInsight.filter({
          document_id: doc.id
        }, '-created_date', 1);

        docExport.metadata = {
          health_scores: health || [],
          ai_insights: intelligence || []
        };
      }

      // Fetch permissions
      if (include_permissions) {
        const perms = await base44.asServiceRole.entities.SharePermission.filter({
          document_id: doc.id
        });
        docExport.permissions = perms || [];
      }

      // Fetch activity log
      if (include_activity_log) {
        const activities = await base44.asServiceRole.entities.ActivityLog.filter({
          document_id: doc.id
        }, '-timestamp', 100);
        docExport.activity = activities || [];
      }

      exportPayload.documents.push(docExport);
    }

    // Generate file based on format
    let fileContent;
    let fileType;

    if (export_format === 'json') {
      fileContent = JSON.stringify(exportPayload, null, 2);
      fileType = 'application/json';
    } else {
      // Default ZIP format
      fileContent = JSON.stringify(exportPayload);
      fileType = 'application/zip';
    }

    // Upload export file
    const file = new Blob([fileContent], { type: fileType });
    const uploadResponse = await base44.integrations.Core.UploadFile({
      file: fileContent
    });

    // Create export record
    const exportRecord = await base44.asServiceRole.entities.DocumentExport.create({
      document_ids: documentIds,
      export_type: exportType,
      include_versions,
      include_metadata,
      include_permissions,
      include_activity_log,
      export_format,
      file_url: uploadResponse.file_url,
      file_size: fileContent.length,
      document_count: documents.length,
      status: 'completed',
      progress_percent: 100,
      initiated_by: user.email,
      started_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      processing_time_ms: Date.now() - startTime,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    });

    // Log export activity
    for (const docId of documentIds) {
      await base44.asServiceRole.entities.ActivityLog.create({
        document_id: docId,
        activity_type: 'accessed',
        actor_email: user.email,
        actor_name: user.full_name,
        action_description: `Dokument exportiert (${export_format.toUpperCase()})`,
        metadata: { export_format, include_versions, include_metadata },
        timestamp: new Date().toISOString()
      });
    }

    return Response.json({
      success: true,
      export: exportRecord,
      processingTime: Date.now() - startTime
    });
  } catch (error) {
    console.error('Export error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});