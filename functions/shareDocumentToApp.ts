import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Teile ein Dokument mit einer anderen App
 * GET /functions/v1/shareDocumentToApp
 * 
 * Body: {
 *   documentId: string,
 *   targetApp: 'vermietify' | 'mieterapp' | 'hausmeisterpro' | 'stb_connect',
 *   targetEmail?: string,
 *   accessLevel: 'view' | 'comment' | 'edit' (default: 'view')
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
    const { documentId, targetApp, targetEmail, accessLevel = 'view' } = payload;

    if (!documentId || !targetApp) {
      return Response.json({ 
        error: 'Missing required fields: documentId, targetApp' 
      }, { status: 400 });
    }

    // Dokument vom Owner laden
    const doc = await base44.asServiceRole.entities.Document.get(documentId);
    if (!doc || doc.created_by !== user.email) {
      return Response.json({ error: 'Document not found or not owned by you' }, { status: 404 });
    }

    // Share-Record erstellen
    const shareRecord = {
      document_id: documentId,
      source_app: 'mietrendite_rechner',
      source_user_email: user.email,
      target_app: targetApp,
      target_user_email: targetEmail || user.email,
      access_level: accessLevel,
      shared_at: new Date().toISOString(),
      status: 'active'
    };

    // In Supabase speichern
    const { data: share, error: shareError } = await base44.asServiceRole.supabase
      .from('document_shares')
      .insert([shareRecord])
      .select()
      .single();

    if (shareError) throw shareError;

    // Dokumentmetadata updaten
    await base44.asServiceRole.entities.Document.update(documentId, {
      synced_to_apps: doc.synced_to_apps?.includes(targetApp) 
        ? doc.synced_to_apps 
        : [...(doc.synced_to_apps || []), targetApp],
      shared_at: new Date().toISOString()
    });

    // Async: Sync zu Zielapp triggern
    triggerAppSync(documentId, targetApp, user.email);

    return Response.json({
      success: true,
      share,
      message: `Dokument freigegeben für ${targetApp}`
    });

  } catch (error) {
    console.error('Share document error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

async function triggerAppSync(documentId, targetApp, userEmail) {
  try {
    // Edge Function für Sync aufrufen
    await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/syncDocumentToApp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`
      },
      body: JSON.stringify({
        documentId,
        targetApp,
        userEmail
      })
    });
  } catch (error) {
    console.error('Sync trigger error:', error);
  }
}