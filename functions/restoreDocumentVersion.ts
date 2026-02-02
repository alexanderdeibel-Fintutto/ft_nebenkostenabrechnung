import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Restores a previous document version as the current version
 * Archives the old current version
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { versionId, documentId } = await req.json();

    // Get version to restore
    const versions = await base44.asServiceRole.entities.DocumentVersion.filter({
      id: versionId
    });

    if (!versions || versions.length === 0) {
      return Response.json({ error: 'Version not found' }, { status: 404 });
    }

    const versionToRestore = versions[0];

    // Get current document
    const docs = await base44.asServiceRole.entities.Document.filter({
      id: documentId
    });

    if (!docs || docs.length === 0) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    const currentDoc = docs[0];

    // Get current version
    const currentVersions = await base44.asServiceRole.entities.DocumentVersion.filter({
      document_id: documentId,
      is_current: true
    });

    // Archive current version
    if (currentVersions && currentVersions.length > 0) {
      await base44.asServiceRole.entities.DocumentVersion.update(
        currentVersions[0].id,
        { is_current: false }
      );
    }

    // Create new version as restoration
    const newVersion = await base44.asServiceRole.entities.DocumentVersion.create({
      document_id: documentId,
      version_number: (currentDoc.version || 1) + 1,
      file_url: versionToRestore.file_url,
      file_size: versionToRestore.file_size,
      created_by: user.email,
      change_description: `Restored from v${versionToRestore.version_number}`,
      change_type: 'restore',
      is_current: true
    });

    // Update version restore count
    await base44.asServiceRole.entities.DocumentVersion.update(versionId, {
      restore_count: (versionToRestore.restore_count || 0) + 1
    });

    // Update document version
    await base44.asServiceRole.entities.Document.update(documentId, {
      version: newVersion.version_number,
      updated_date: new Date().toISOString()
    });

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'document_restored',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'restore_version',
      status: 'success',
      metadata: {
        restoredFromVersion: versionToRestore.version_number,
        newVersion: newVersion.version_number
      }
    });

    return Response.json({
      success: true,
      restoredVersion: newVersion,
      message: `Version ${versionToRestore.version_number} wiederhergestellt`
    });
  } catch (error) {
    console.error('Restore error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});