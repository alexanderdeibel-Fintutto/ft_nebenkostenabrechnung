/**
 * Cross-App Integration Service
 * Zentrale Koordination für alle FinTuttO Apps
 */

import { base44 } from '@/api/base44Client';

/**
 * Lade kompletten User-Kontext über alle Apps
 */
export async function loadCrossAppContext() {
  try {
    const result = await base44.functions.invoke('getUserContextAcrossApps', {});
    
    if (result.data.success) {
      return {
        success: true,
        ...result.data
      };
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Load cross-app context error:', error);
    return {
      success: false,
      error: error.message,
      user: null,
      documents: [],
      stats: {}
    };
  }
}

/**
 * Validiere Zugriff auf Dokument in einer App
 */
export async function validateAccessToDocument(documentId, app) {
  try {
    const result = await base44.functions.invoke('validateCrossAppAccess', {
      documentId,
      requestingApp: app
    });

    if (result.data.success) {
      return result.data;
    }
    return { success: false, reason: result.data.reason };
  } catch (error) {
    console.error('Validate access error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Batch-Sync von mehreren Dokumenten
 */
export async function bulkSyncDocuments(documentIds, targetApps, accessLevel = 'view') {
  try {
    const result = await base44.functions.invoke('bulkSyncDocuments', {
      documentIds,
      targetApps,
      accessLevel
    });

    if (result.data.success || result.data.successful?.length > 0) {
      return {
        success: true,
        ...result.data
      };
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Bulk sync error:', error);
    return {
      success: false,
      error: error.message,
      successful: [],
      failed: []
    };
  }
}

/**
 * Tracke Cross-App Aktivität
 */
export async function trackActivity(activityType, documentId, sourceApp, targetApp = null, metadata = {}) {
  try {
    await base44.functions.invoke('trackCrossAppActivity', {
      activityType,
      documentId,
      sourceApp,
      targetApp,
      metadata
    });
    return { success: true };
  } catch (error) {
    console.error('Track activity error:', error);
    // Non-blocking - activity tracking ist optional
    return { success: false };
  }
}

/**
 * Exportiere Dokument für eine App
 */
export async function exportDocumentForApp(documentId, targetApp, exportFormat = 'json') {
  try {
    const result = await base44.functions.invoke('exportDocumentForApp', {
      documentId,
      targetApp,
      exportFormat
    });

    if (result.data.success) {
      return result.data;
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Export document error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Lade bereits synchronisierte Dokumente (von anderen Apps)
 */
export async function loadSyncedDocumentsFromApps() {
  try {
    const result = await base44.functions.invoke('listSharedDocuments', {});

    if (result.data.success) {
      return {
        success: true,
        shares: result.data.shares,
        total: result.data.total
      };
    }
    throw new Error(result.data.error);
  } catch (error) {
    console.error('Load synced documents error:', error);
    return { success: false, shares: [], error: error.message };
  }
}

/**
 * Get richtige App-ID für Umgebung
 */
export function getCurrentAppId() {
  return process.env.REACT_APP_ID || 'mietrendite_rechner';
}

/**
 * Format für App-spezifische Daten-Transformation
 */
export const APP_DATA_MAPPINGS = {
  vermietify: {
    documentType: 'immobilien_analyse',
    category: 'berechnungen',
    fields: ['property_data', 'financial_analysis', 'investment_metrics']
  },
  mieterapp: {
    documentType: 'mietdokumente',
    category: 'dokumente',
    fields: ['tenant_info', 'rental_terms', 'contact_info']
  },
  hausmeisterpro: {
    documentType: 'immobilien_daten',
    category: 'verwaltung',
    fields: ['building_info', 'units', 'maintenance_history']
  },
  stb_connect: {
    documentType: 'steuerliche_unterlagen',
    category: 'dokumente',
    fields: ['financial_data', 'tax_relevant', 'income_expenses']
  }
};

export default {
  loadCrossAppContext,
  validateAccessToDocument,
  bulkSyncDocuments,
  trackActivity,
  exportDocumentForApp,
  loadSyncedDocumentsFromApps,
  getCurrentAppId,
  APP_DATA_MAPPINGS
};