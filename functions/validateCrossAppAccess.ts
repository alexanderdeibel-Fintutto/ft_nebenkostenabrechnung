import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Validiere ob ein Nutzer auf ein Dokument zugreifen darf
 * POST /functions/v1/validateCrossAppAccess
 * 
 * Body: { documentId, requestingApp, userEmail }
 */
Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const { documentId, requestingApp, userEmail } = payload;

    if (!documentId || !requestingApp || !userEmail) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // 1. Prüfe ob Dokument existiert
    const doc = await base44.asServiceRole.entities.Document.get(documentId);
    if (!doc) {
      return Response.json({ 
        success: false, 
        reason: 'document_not_found'
      }, { status: 404 });
    }

    // 2. Prüfe ob Nutzer Owner ist
    if (doc.created_by === userEmail) {
      return Response.json({
        success: true,
        accessLevel: 'owner',
        permissions: { canView: true, canComment: true, canEdit: true, canDelete: true }
      });
    }

    // 3. Suche Share-Record
    const { data: share, error: shareError } = await base44.asServiceRole.supabase
      .from('document_shares')
      .select('*')
      .eq('document_id', documentId)
      .eq('target_user_email', userEmail)
      .eq('target_app', requestingApp)
      .eq('status', 'active')
      .single();

    if (!share || shareError) {
      return Response.json({
        success: false,
        reason: 'no_share_found'
      });
    }

    // 4. Prüfe ob Share noch gültig ist
    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return Response.json({
        success: false,
        reason: 'share_expired'
      });
    }

    // 5. Gib Permission-Level zurück
    const permissions = getPermissionsForLevel(share.access_level);

    return Response.json({
      success: true,
      accessLevel: share.access_level,
      permissions,
      shareId: share.id,
      sharedBy: share.source_user_email,
      sharedAt: share.shared_at
    });

  } catch (error) {
    console.error('Validate access error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function getPermissionsForLevel(level) {
  const levels = {
    owner: { canView: true, canComment: true, canEdit: true, canDelete: true },
    view: { canView: true, canComment: false, canEdit: false, canDelete: false },
    comment: { canView: true, canComment: true, canEdit: false, canDelete: false },
    edit: { canView: true, canComment: true, canEdit: true, canDelete: false }
  };
  return levels[level] || levels.view;
}