/**
 * Edge Function: Dokument zu anderen Apps synchronisieren
 * Wird automatisch nach dem Speichern einer Berechnung aufgerufen
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, userId, targetApps } = await req.json();

    if (!documentId || !targetApps || !Array.isArray(targetApps)) {
      return Response.json({ 
        error: 'Missing parameters: documentId and targetApps required' 
      }, { status: 400 });
    }

    // Dokument laden
    const documents = await base44.entities.UserDocument.filter({ id: documentId });
    const doc = documents[0];

    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Für jede Ziel-App synchronisieren
    const results = await Promise.all(
      targetApps.map(async (targetApp) => {
        try {
          // Prüfen ob bereits gesynct
          if (doc.synced_to_apps?.includes(targetApp)) {
            return { targetApp, success: true, message: 'Already synced' };
          }

          // Sync-Config
          const targetLocation = getSyncConfig(targetApp, doc);
          const displayConfig = getDisplayConfig(targetApp, doc);

          // In app_documents eintragen
          await base44.asServiceRole.entities.AppDocument.create({
            app_id: targetApp,
            user_id: doc.user_id || userId,
            source_document_id: doc.id,
            title: doc.title,
            description: doc.description || `Importiert von ${doc.source_app}`,
            category: targetLocation.category,
            folder: targetLocation.folder,
            property_id: doc.property_id,
            file_url: doc.pdf_url,
            file_type: 'pdf',
            metadata: {
              source_app: doc.source_app,
              source_type: doc.source_type,
              display: displayConfig,
              original_data: {
                input: doc.input_data,
                result: doc.result_data
              }
            }
          });

          // Sync-Status aktualisieren
          await base44.asServiceRole.entities.UserDocument.update(doc.id, {
            synced_to_apps: [...(doc.synced_to_apps || []), targetApp],
            updated_at: new Date().toISOString()
          });

          return { targetApp, success: true };

        } catch (error) {
          console.error(`Sync to ${targetApp} failed:`, error);
          return { targetApp, success: false, error: error.message };
        }
      })
    );

    const successCount = results.filter(r => r.success).length;

    return Response.json({
      success: true,
      synced: successCount,
      total: targetApps.length,
      results
    });

  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});


function getSyncConfig(targetApp, doc) {
  const configs = {
    vermietify: {
      category: doc.sync_metadata?.category || 'sonstiges',
      folder: doc.sync_metadata?.folder || 'importe'
    },
    fintutto: {
      category: doc.sync_metadata?.category || 'analysen',
      folder: doc.sync_metadata?.folder || 'importe'
    },
    mieterapp: {
      category: 'nebenkosten',
      folder: 'berechnungen'
    }
  };

  return configs[targetApp] || { category: 'sonstiges', folder: 'importe' };
}


function getDisplayConfig(targetApp, doc) {
  const configs = {
    vermietify: {
      icon: 'calculator',
      badge: 'Berechnung',
      badgeColor: 'blue'
    },
    fintutto: {
      icon: 'chart',
      badge: 'Analyse',
      badgeColor: 'purple'
    },
    mieterapp: {
      icon: 'receipt',
      badge: 'Berechnung',
      badgeColor: 'green'
    }
  };

  return configs[targetApp] || { icon: 'file', badge: 'Dokument', badgeColor: 'gray' };
}