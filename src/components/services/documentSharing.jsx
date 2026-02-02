/**
 * Document Sharing Service - zentrale Steuerung über alle FinTuttO Apps
 */

import { base44 } from '@/api/base44Client';

const AVAILABLE_APPS = [
  { id: 'vermietify', name: 'Vermietify', description: 'Immobilienverwaltung' },
  { id: 'mieterapp', name: 'Mieter-App', description: 'Mieter-Portal' },
  { id: 'hausmeisterpro', name: 'Hausmeister Pro', description: 'Hausmeister-Management' },
  { id: 'stb_connect', name: 'STB Connect', description: 'Steuerberater-Integration' }
];

/**
 * Teile Dokument mit einer anderen App
 */
export async function shareDocumentToApp(documentId, targetApp, accessLevel = 'view', targetEmail = null) {
  try {
    const result = await base44.functions.invoke('shareDocumentToApp', {
      documentId,
      targetApp,
      targetEmail,
      accessLevel
    });

    if (result.data.success) {
      return {
        success: true,
        share: result.data.share,
        message: result.data.message
      };
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Share document error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Alle mit mir geteilten Dokumente laden
 */
export async function loadSharedDocuments(sourceApp = null) {
  try {
    const url = sourceApp 
      ? `/functions/v1/listSharedDocuments?app=${sourceApp}`
      : '/functions/v1/listSharedDocuments';

    const result = await base44.functions.invoke('listSharedDocuments', { app: sourceApp });

    if (result.data.success) {
      return {
        success: true,
        shares: result.data.shares,
        total: result.data.total
      };
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Load shared documents error:', error);
    return { success: false, shares: [], error: error.message };
  }
}

/**
 * Freigabe eines Dokuments widerrufen
 */
export async function revokeDocumentShare(shareId, documentId) {
  try {
    const result = await base44.functions.invoke('revokeDocumentShare', {
      shareId,
      documentId
    });

    if (result.data.success) {
      return { success: true, message: result.data.message };
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Revoke share error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Gib alle verfügbaren Apps zurück
 */
export function getAvailableApps(excludeApp = null) {
  return AVAILABLE_APPS.filter(app => app.id !== excludeApp);
}

/**
 * Lade Sharing-Statistiken für ein Dokument
 */
export async function loadDocumentSharingStats(documentId) {
  try {
    const doc = await base44.entities.Document.get(documentId);
    
    return {
      success: true,
      totalShares: doc.synced_to_apps?.length || 0,
      sharedApps: doc.synced_to_apps || [],
      lastSharedAt: doc.shared_at,
      accessibleVia: [doc.sourceApp, ...(doc.synced_to_apps || [])]
    };
  } catch (error) {
    console.error('Load sharing stats error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Formatiere Permission-Level für UI
 */
export function getAccessLevelLabel(level) {
  const labels = {
    view: 'Nur Ansicht',
    comment: 'Kommentare erlaubt',
    edit: 'Bearbeitung erlaubt'
  };
  return labels[level] || level;
}

/**
 * Formatiere App-Namen
 */
export function getAppLabel(appId) {
  const app = AVAILABLE_APPS.find(a => a.id === appId);
  return app?.name || appId;
}