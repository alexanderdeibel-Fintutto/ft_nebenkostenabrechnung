import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Sync mehrere Dokumente zu einer oder mehreren Apps (Batch-Operation)
 * POST /functions/v1/bulkSyncDocuments
 * 
 * Body: {
 *   documentIds: string[],
 *   targetApps: string[],
 *   accessLevel: 'view' | 'comment' | 'edit'
 * }
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json();
    const { documentIds, targetApps, accessLevel = 'view' } = payload;

    if (!documentIds?.length || !targetApps?.length) {
      return Response.json({ 
        error: 'Missing required fields: documentIds, targetApps' 
      }, { status: 400 });
    }

    const results = {
      successful: [],
      failed: [],
      totalProcessed: 0
    };

    // Für jedes Dokument
    for (const docId of documentIds) {
      // Dokument verifizieren
      const doc = await base44.asServiceRole.entities.Document.get(docId);
      if (!doc || doc.created_by !== user.email) {
        results.failed.push({
          documentId: docId,
          reason: 'not_found_or_not_owned'
        });
        continue;
      }

      // Zu jeder Zielapp synchen
      for (const targetApp of targetApps) {
        try {
          // Share erstellen
          const { data: share, error: shareError } = await base44.asServiceRole.supabase
            .from('document_shares')
            .insert([{
              document_id: docId,
              source_app: doc.source_app || 'mietrendite_rechner',
              source_user_email: user.email,
              target_app: targetApp,
              target_user_email: user.email,
              access_level: accessLevel,
              shared_at: new Date().toISOString(),
              status: 'active'
            }])
            .select()
            .single();

          if (shareError) throw shareError;

          // Dokument updaten
          const updatedApps = doc.synced_to_apps || [];
          if (!updatedApps.includes(targetApp)) {
            updatedApps.push(targetApp);
          }

          await base44.asServiceRole.entities.Document.update(docId, {
            synced_to_apps: updatedApps,
            shared_at: new Date().toISOString()
          });

          results.successful.push({
            documentId: docId,
            targetApp,
            shareId: share.id
          });

        } catch (error) {
          results.failed.push({
            documentId: docId,
            targetApp,
            reason: error.message
          });
        }
      }

      results.totalProcessed += 1;
    }

    // Batch-Operation loggen
    await base44.asServiceRole.supabase
      .from('bulk_operations_log')
      .insert([{
        operation_type: 'bulk_sync',
        user_email: user.email,
        documents_count: documentIds.length,
        apps_count: targetApps.length,
        results: results,
        completed_at: new Date().toISOString()
      }]);

    return Response.json({
      success: results.failed.length === 0,
      ...results,
      summary: `${results.successful.length} Shares erstellt, ${results.failed.length} Fehler`
    });

  } catch (error) {
    console.error('Bulk sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});