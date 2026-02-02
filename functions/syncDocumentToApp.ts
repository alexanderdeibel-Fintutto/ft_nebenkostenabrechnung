import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

async function syncWithRetry(fn, retries = MAX_RETRIES) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * (i + 1)));
      console.warn(`Retry ${i + 1}/${retries} for sync operation`);
    }
  }
}

/**
 * Synchronisiere Dokument zu Zielapp (wird von shareDocumentToApp getriggert)
 * POST /functions/v1/syncDocumentToApp
 */
Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const { documentId, targetApp, userEmail } = payload;

    if (!documentId || !targetApp || !userEmail) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Dokument laden
    const base44 = createClientFromRequest(req);
    const doc = await base44.asServiceRole.entities.Document.get(documentId);
    
    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Sync-Eintrag erstellen
    const { data: syncLog, error: logError } = await base44.asServiceRole.supabase
      .from('document_syncs')
      .insert([{
        document_id: documentId,
        source_app: doc.sourceApp || 'mietrendite_rechner',
        target_app: targetApp,
        user_email: userEmail,
        sync_status: 'in_progress',
        synced_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (logError) throw logError;

    // Webhook zu Zielapp aufrufen mit Retry
    let syncResult;
    let error_message = null;

    try {
      syncResult = await syncWithRetry(() =>
        callAppWebhook(targetApp, {
          event: 'document.shared',
          documentId,
          document: {
            name: doc.name,
            document_type: doc.document_type,
            file_url: doc.file_url,
            data: doc,
            shared_by: userEmail
          }
        })
      );
    } catch (retryError) {
      syncResult = { success: false };
      error_message = retryError.message;
    }

    // Sync-Status updaten
    const status = syncResult.success ? 'completed' : 'failed';
    await base44.asServiceRole.supabase
      .from('document_syncs')
      .update({ 
        sync_status: status,
        response_data: syncResult,
        error_message,
        completed_at: new Date().toISOString()
      })
      .eq('id', syncLog.id);

    return Response.json({
      success: syncResult.success,
      syncId: syncLog.id,
      targetApp,
      message: `Dokument zu ${targetApp} synchronisiert`
    });

  } catch (error) {
    console.error('Sync document error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function callAppWebhook(appId, payload) {
  const webhookUrls = {
    vermietify: Deno.env.get('VERMIETIFY_WEBHOOK_URL'),
    mieterapp: Deno.env.get('MIETERAPP_WEBHOOK_URL'),
    hausmeisterpro: Deno.env.get('HAUSMEISTERPRO_WEBHOOK_URL'),
    stb_connect: Deno.env.get('STB_CONNECT_WEBHOOK_URL')
  };

  const webhookUrl = webhookUrls[appId];
  if (!webhookUrl) {
    console.warn(`No webhook URL for app: ${appId}`);
    return { success: false, reason: 'no_webhook' };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
      },
      body: JSON.stringify(payload)
    });

    return { success: response.ok, status: response.status };
  } catch (error) {
    console.error(`Webhook call failed for ${appId}:`, error);
    return { success: false, error: error.message };
  }
}