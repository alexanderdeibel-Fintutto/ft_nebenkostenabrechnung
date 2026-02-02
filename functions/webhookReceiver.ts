import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Empfange Webhooks von anderen FinTuttO Apps
 * POST /functions/v1/webhookReceiver
 * 
 * Verarbeitet Events wie:
 * - document.shared (von anderen Apps)
 * - user.updated
 * - sync.completed
 */
Deno.serve(async (req) => {
  try {
    // Verifiziere Webhook-Signatur
    const signature = req.headers.get('X-Webhook-Signature');
    const body = await req.text();

    if (!(await verifyWebhookSignature(body, signature))) {
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(body);
    const { event, data, sourceApp } = payload;

    if (!event || !sourceApp) {
      return Response.json({ error: 'Missing event or sourceApp' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    switch (event) {
      case 'document.shared':
        await handleDocumentShared(data, sourceApp, base44);
        break;
      case 'user.updated':
        await handleUserUpdated(data, sourceApp, base44);
        break;
      case 'sync.completed':
        await handleSyncCompleted(data, sourceApp, base44);
        break;
      default:
        console.warn(`Unknown webhook event: ${event}`);
    }

    return Response.json({
      success: true,
      event,
      processed: true
    });

  } catch (error) {
    console.error('Webhook receiver error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function handleDocumentShared(data, sourceApp, base44) {
  try {
    const { documentId, document, shared_by } = data;

    // Speichere als synced document
    await base44.asServiceRole.supabase
      .from('document_syncs')
      .insert([{
        document_id: documentId,
        source_app: sourceApp,
        target_app: 'mietrendite_rechner',
        user_email: shared_by,
        sync_status: 'completed',
        response_data: document,
        synced_at: new Date().toISOString(),
        completed_at: new Date().toISOString()
      }]);

    console.log(`✓ Document shared from ${sourceApp}`);
  } catch (error) {
    console.error('Handle document shared error:', error);
  }
}

async function handleUserUpdated(data, sourceApp, base44) {
  try {
    const { user_email, updated_fields } = data;

    // Update user context
    await base44.asServiceRole.supabase
      .from('cross_app_user_updates')
      .insert([{
        user_email,
        source_app: sourceApp,
        updated_fields,
        updated_at: new Date().toISOString()
      }]);

    console.log(`✓ User updated from ${sourceApp}`);
  } catch (error) {
    console.error('Handle user updated error:', error);
  }
}

async function handleSyncCompleted(data, sourceApp, base44) {
  try {
    const { sync_id, status, result } = data;

    // Update sync status
    await base44.asServiceRole.supabase
      .from('document_syncs')
      .update({
        sync_status: status,
        response_data: result,
        completed_at: new Date().toISOString()
      })
      .eq('id', sync_id);

    console.log(`✓ Sync completed from ${sourceApp}`);
  } catch (error) {
    console.error('Handle sync completed error:', error);
  }
}

async function verifyWebhookSignature(body, signature) {
  if (!signature) return false;

  const secret = Deno.env.get('WEBHOOK_SECRET');
  if (!secret) return false;

  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secret);
    
    // Import SubtleCrypto für HMAC
    const key = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    // Sign the body
    const signedData = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(body)
    );

    // Convert to hex
    const signedHex = Array.from(new Uint8Array(signedData))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Constant-time comparison to prevent timing attacks
    return constantTimeCompare(signature, signedHex);
  } catch (error) {
    console.error('Webhook signature verification error:', error);
    return false;
  }
}

/**
 * Constant-time string comparison
 */
function constantTimeCompare(str1, str2) {
  if (str1.length !== str2.length) return false;
  
  let result = 0;
  for (let i = 0; i < str1.length; i++) {
    result |= str1.charCodeAt(i) ^ str2.charCodeAt(i);
  }
  return result === 0;
}