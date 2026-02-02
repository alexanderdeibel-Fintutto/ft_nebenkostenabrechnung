import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Manages document versioning
 * - Creates new versions when documents are uploaded
 * - Restores previous versions
 * - Cleans up old versions
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, documentId, changeDescription, changeType } = await req.json();

    if (action === 'create') {
      // Create new version
      const document = await base44.entities.Document.filter({ id: documentId });
      
      if (!document || document.length === 0) {
        return Response.json({ error: 'Document not found' }, { status: 404 });
      }

      const doc = document[0];
      
      // Get current version number
      const versions = await base44.entities.DocumentVersion.filter({
        document_id: documentId
      });

      const currentVersion = versions.find(v => v.is_current);
      const nextVersionNumber = (currentVersion?.version_number || 0) + 1;

      // Mark old version as not current
      if (currentVersion) {
        await base44.asServiceRole.entities.DocumentVersion.update(currentVersion.id, {
          is_current: false
        });
      }

      // Create new version
      const newVersion = await base44.asServiceRole.entities.DocumentVersion.create({
        document_id: documentId,
        version_number: nextVersionNumber,
        file_url: doc.file_url,
        file_size: doc.file_size,
        change_description: changeDescription || 'Version erstellt',
        change_type: changeType || 'upload',
        is_current: true
      });

      return Response.json({
        success: true,
        version: newVersion,
        versionNumber: nextVersionNumber
      });
    } else if (action === 'restore') {
      // Restore previous version
      const { versionId } = await req.json();

      const version = await base44.entities.DocumentVersion.filter({
        id: versionId
      });

      if (!version || version.length === 0) {
        return Response.json({ error: 'Version not found' }, { status: 404 });
      }

      const v = version[0];

      // Update current document
      await base44.asServiceRole.entities.Document.update(v.document_id, {
        file_url: v.file_url,
        file_size: v.file_size,
        version: v.version_number
      });

      // Update versions
      const allVersions = await base44.asServiceRole.entities.DocumentVersion.filter({
        document_id: v.document_id
      });

      for (const ver of allVersions) {
        await base44.asServiceRole.entities.DocumentVersion.update(ver.id, {
          is_current: ver.id === versionId
        });
      }

      // Increment restore count
      await base44.asServiceRole.entities.DocumentVersion.update(versionId, {
        restore_count: (v.restore_count || 0) + 1
      });

      return Response.json({
        success: true,
        message: `Version v${v.version_number} wiederhergestellt`
      });
    } else if (action === 'cleanup') {
      // Auto-cleanup old versions (keep last 10)
      const { documentId } = await req.json();

      const versions = await base44.asServiceRole.entities.DocumentVersion.filter({
        document_id: documentId
      });

      if (versions.length > 10) {
        const toDelete = versions
          .sort((a, b) => b.version_number - a.version_number)
          .slice(10);

        for (const v of toDelete) {
          await base44.asServiceRole.entities.DocumentVersion.update(v.id, {
            archived: true
          });
        }

        return Response.json({
          success: true,
          archived: toDelete.length
        });
      }

      return Response.json({ success: true, archived: 0 });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});