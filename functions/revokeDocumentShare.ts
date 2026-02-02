import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Widerruf einer Dokument-Freigabe
 * POST /functions/v1/revokeDocumentShare
 * 
 * Body: {
 *   shareId: string,
 *   documentId: string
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
    const { shareId, documentId } = payload;

    if (!shareId || !documentId) {
      return Response.json({ 
        error: 'Missing required fields' 
      }, { status: 400 });
    }

    // Share-Record laden und verifizieren
    const { data: share, error: fetchError } = await base44.asServiceRole.supabase
      .from('document_shares')
      .select('*')
      .eq('id', shareId)
      .eq('document_id', documentId)
      .single();

    if (fetchError || !share) {
      return Response.json({ error: 'Share not found' }, { status: 404 });
    }

    // Dokument laden zur Verifizierung
    const doc = await base44.asServiceRole.entities.Document.get(documentId);
    if (doc.created_by !== user.email) {
      return Response.json({ error: 'Not authorized to revoke this share' }, { status: 403 });
    }

    // Share als revoked markieren (soft-delete)
    const { error: updateError } = await base44.asServiceRole.supabase
      .from('document_shares')
      .update({ status: 'revoked', revoked_at: new Date().toISOString() })
      .eq('id', shareId);

    if (updateError) throw updateError;

    // Prüfen ob noch andere aktive Shares zu dieser App existieren
    const { data: activeShares } = await base44.asServiceRole.supabase
      .from('document_shares')
      .select('*')
      .eq('document_id', documentId)
      .eq('target_app', share.target_app)
      .eq('status', 'active');

    if (!activeShares || activeShares.length === 0) {
      // Letzter Share zu dieser App - App aus synced_to_apps entfernen
      const updatedApps = (doc.synced_to_apps || []).filter(app => app !== share.target_app);
      await base44.asServiceRole.entities.Document.update(documentId, {
        synced_to_apps: updatedApps
      });
    }

    return Response.json({
      success: true,
      message: 'Share widerrufen'
    });

  } catch (error) {
    console.error('Revoke share error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});