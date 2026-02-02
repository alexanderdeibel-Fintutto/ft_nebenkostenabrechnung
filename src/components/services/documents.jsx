/**
 * Dokument-Service für Mietrendite-Rechner
 * Speichert Berechnungen und synct zu Haupt-Apps
 */

import { getSupabaseClient } from './supabase';
import { generateCalculationPdf } from './pdfGenerator';

const CALCULATOR_CONFIG = {
  // Welcher Rechner ist das?
  sourceApp: 'mietrendite_rechner',
  sourceType: 'calculator',
  documentType: 'calculation',
  
  // Wohin soll gesynct werden?
  syncTargets: ['vermietify', 'fintutto'],
  
  // Wo in der Ziel-App einordnen?
  targetCategory: 'immobilien_analyse',
  targetFolder: 'berechnungen'
};


/**
 * Berechnung speichern
 */
export async function saveCalculation({
  title,
  inputData,
  resultData,
  propertyId = null,
  generatePdfDoc = false,
  userId = null
}) {
  try {
    const supabase = getSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const effectiveUserId = userId || user?.id;
    
    // PDF generieren wenn gewünscht (Premium)
    let pdfUrl = null;
    if (generatePdfDoc) {
      pdfUrl = await generateAndUploadPdf({
        title,
        inputData,
        resultData,
        userId: effectiveUserId
      });
    }
    
    // Dokument speichern
    const { data: doc, error } = await supabase
      .from('user_documents')
      .insert({
        user_id: effectiveUserId,
        source_app: CALCULATOR_CONFIG.sourceApp,
        source_type: CALCULATOR_CONFIG.sourceType,
        document_type: CALCULATOR_CONFIG.documentType,
        title,
        input_data: inputData,
        result_data: resultData,
        pdf_url: pdfUrl,
        property_id: propertyId,
        is_premium: generatePdfDoc,
        synced_to_apps: [],
        sync_metadata: {
          category: CALCULATOR_CONFIG.targetCategory,
          folder: CALCULATOR_CONFIG.targetFolder
        }
      })
      .select()
      .single();

    if (error) throw error;

    // Async: Sync zu anderen Apps triggern
    if (effectiveUserId) {
      triggerCrossAppSync(doc.id, effectiveUserId);
    }

    return { success: true, document: doc };

  } catch (error) {
    console.error('Error saving calculation:', error);
    return { success: false, error: error.message };
  }
}


/**
 * PDF generieren und hochladen
 */
async function generateAndUploadPdf({ title, inputData, resultData, userId }) {
  // PDF generieren
  const pdfBlob = await generateCalculationPdf({
    title,
    inputData,
    resultData
  });

  // Dateiname
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `${CALCULATOR_CONFIG.sourceApp}_${timestamp}_${Date.now()}.pdf`;
  
  // Upload zu Supabase Storage
  const path = userId 
    ? `users/${userId}/documents/${filename}`
    : `anonymous/${filename}`;

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage
    .from('documents')
    .upload(path, pdfBlob, {
      contentType: 'application/pdf',
      upsert: false
    });

  if (error) throw error;

  // Public URL generieren
  const { data: { publicUrl } } = supabase.storage
    .from('documents')
    .getPublicUrl(path);

  return publicUrl;
}


/**
 * Cross-App Sync triggern
 */
async function triggerCrossAppSync(documentId, userId) {
  try {
    // Edge Function aufrufen für Sync
    const supabase = getSupabaseClient();
    const { data: { session } } = await supabase.auth.getSession();
    
    await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sync-document`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session?.access_token}`
      },
      body: JSON.stringify({
        documentId,
        userId,
        targetApps: CALCULATOR_CONFIG.syncTargets
      })
    });
  } catch (error) {
    console.error('Cross-app sync error:', error);
    // Nicht kritisch - wird beim nächsten App-Öffnen nachgeholt
  }
}


/**
 * Meine Berechnungen laden
 */
export async function loadMyCalculations() {
  try {
    const supabase = getSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, documents: [] };

    const { data, error } = await supabase
      .from('user_documents')
      .select('*')
      .eq('user_id', user.id)
      .eq('source_app', CALCULATOR_CONFIG.sourceApp)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { success: true, documents: data || [] };

  } catch (error) {
    return { success: false, error: error.message, documents: [] };
  }
}


/**
 * Alle meine Dokumente laden (app-übergreifend)
 */
export async function loadAllMyDocuments() {
  try {
    const supabase = getSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, documents: [] };

    const { data, error } = await supabase
      .from('user_documents')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return { success: true, documents: data || [] };

  } catch (error) {
    return { success: false, error: error.message, documents: [] };
  }
}


/**
 * Dokument löschen/archivieren
 */
export async function archiveCalculation(documentId) {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('user_documents')
      .update({ status: 'archived', updated_at: new Date().toISOString() })
      .eq('id', documentId);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}


export default {
  saveCalculation,
  loadMyCalculations,
  loadAllMyDocuments,
  archiveCalculation,
  CALCULATOR_CONFIG
};