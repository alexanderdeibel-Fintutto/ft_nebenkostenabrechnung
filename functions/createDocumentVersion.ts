import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Creates a new version when document is updated/uploaded
 * Called automatically when document changes
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      documentId,
      fileUrl,
      fileSize,
      changeType = 'edit',
      changeDescription = ''
    } = await req.json();

    // Get document
    const docs = await base44.asServiceRole.entities.Document.filter({
      id: documentId
    });

    if (!docs || docs.length === 0) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    const doc = docs[0];
    const newVersionNumber = (doc.version || 0) + 1;

    // Archive old current version
    const oldVersions = await base44.asServiceRole.entities.DocumentVersion.filter({
      document_id: documentId,
      is_current: true
    });

    if (oldVersions && oldVersions.length > 0) {
      await base44.asServiceRole.entities.DocumentVersion.update(
        oldVersions[0].id,
        { is_current: false }
      );
    }

    // Create new version
    const newVersion = await base44.asServiceRole.entities.DocumentVersion.create({
      document_id: documentId,
      version_number: newVersionNumber,
      file_url: fileUrl,
      file_size: fileSize,
      created_by: user.email,
      change_description: changeDescription,
      change_type: changeType,
      is_current: true
    });

    // Update document version
    await base44.asServiceRole.entities.Document.update(documentId, {
      version: newVersionNumber,
      previous_version_id: oldVersions?.[0]?.id
    });

    // Log versioning action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'document_version_created',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'create_version',
      status: 'success',
      metadata: {
        versionNumber: newVersionNumber,
        changeType,
        changeDescription
      }
    });

    return Response.json({
      success: true,
      version: newVersion,
      message: `Version ${newVersionNumber} erstellt`
    });
  } catch (error) {
    console.error('Version creation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});