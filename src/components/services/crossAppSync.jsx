/**
 * Cross-App Sync Service
 * Synchronisiert Dokumente in die Haupt-Apps
 */

import { getSupabaseClient } from './supabase';

/**
 * Sync-Konfiguration pro Ziel-App
 */
const SYNC_CONFIG = {
  vermietify: {
    // Wo in Vermietify einordnen?
    getTargetLocation: (doc) => ({
      section: 'documents',
      category: doc.sync_metadata?.category || 'sonstiges',
      folder: doc.sync_metadata?.folder || 'importe',
      // Falls Immobilie bekannt → direkt zuordnen
      propertyId: doc.property_id
    }),
    // Wie anzeigen?
    getDisplayConfig: (doc) => ({
      icon: 'calculator',
      badge: 'Berechnung',
      badgeColor: 'blue'
    })
  },
  
  fintutto: {
    getTargetLocation: (doc) => ({
      section: 'documents',
      category: doc.sync_metadata?.category || 'analysen',
      folder: doc.sync_metadata?.folder || 'importe'
    }),
    getDisplayConfig: (doc) => ({
      icon: 'chart',
      badge: 'Analyse',
      badgeColor: 'purple'
    })
  },
  
  mieterapp: {
    getTargetLocation: (doc) => ({
      section: 'documents',
      category: 'nebenkosten',
      folder: 'berechnungen'
    }),
    getDisplayConfig: (doc) => ({
      icon: 'receipt',
      badge: 'Berechnung',
      badgeColor: 'green'
    })
  }
};


/**
 * Dokument zu Ziel-App synchronisieren
 * Wird von Edge Function aufgerufen
 */
export async function syncDocumentToApp(documentId, targetApp) {
  try {
    const supabase = getSupabaseClient();
    // Dokument laden
    const { data: doc, error } = await supabase
      .from('user_documents')
      .select('*')
      .eq('id', documentId)
      .single();

    if (error || !doc) throw error || new Error('Document not found');

    // Prüfen ob bereits gesynct
    if (doc.synced_to_apps?.includes(targetApp)) {
      return { success: true, message: 'Already synced' };
    }

    // Sync-Config für Ziel-App holen
    const config = SYNC_CONFIG[targetApp];
    if (!config) {
      return { success: false, error: `Unknown target app: ${targetApp}` };
    }

    const targetLocation = config.getTargetLocation(doc);
    const displayConfig = config.getDisplayConfig(doc);

    // In Ziel-App eintragen (app_documents Tabelle)
    const { error: syncError } = await supabase
      .from('app_documents')
      .insert({
        app_id: targetApp,
        user_id: doc.user_id,
        source_document_id: doc.id,
        title: doc.title,
        description: doc.description || `Importiert von ${doc.source_app}`,
        category: targetLocation.category,
        folder: targetLocation.folder,
        property_id: targetLocation.propertyId,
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

    if (syncError) throw syncError;

    // Sync-Status aktualisieren
    await supabase
      .from('user_documents')
      .update({
        synced_to_apps: [...(doc.synced_to_apps || []), targetApp],
        updated_at: new Date().toISOString()
      })
      .eq('id', documentId);

    return { success: true, targetApp };

  } catch (error) {
    console.error(`Sync to ${targetApp} failed:`, error);
    return { success: false, error: error.message };
  }
}


/**
 * Alle ungesyncten Dokumente eines Users synchronisieren
 * (Wird aufgerufen wenn User sich in Haupt-App einloggt)
 */
export async function syncAllPendingDocuments(userId, targetApp) {
  try {
    const supabase = getSupabaseClient();
    // Finde alle Dokumente die noch nicht zu dieser App gesynct wurden
    const { data: docs, error } = await supabase
      .from('user_documents')
      .select('id')
      .eq('user_id', userId)
      .eq('status', 'active')
      .not('synced_to_apps', 'cs', `{${targetApp}}`);

    if (error) throw error;

    // Sync jedes Dokument
    const results = await Promise.all(
      (docs || []).map(doc => syncDocumentToApp(doc.id, targetApp))
    );

    const synced = results.filter(r => r.success).length;

    return { 
      success: true, 
      synced,
      total: docs?.length || 0
    };

  } catch (error) {
    return { success: false, error: error.message };
  }
}


export default {
  syncDocumentToApp,
  syncAllPendingDocuments,
  SYNC_CONFIG
};