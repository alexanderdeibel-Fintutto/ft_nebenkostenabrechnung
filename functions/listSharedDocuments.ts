import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Zeige alle mit mir geteilten Dokumente
 * GET /functions/v1/listSharedDocuments?app=vermietify
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const app = url.searchParams.get('app');

    // Shares laden wo ich Empfänger bin
    let query = base44.asServiceRole.supabase
      .from('document_shares')
      .select('*, document:documents(*)')
      .eq('target_user_email', user.email)
      .eq('status', 'active');

    if (app) {
      query = query.eq('source_app', app);
    }

    const { data: shares, error } = await query;
    if (error) throw error;

    // Zusätzliche Daten anreichern
    const enriched = shares?.map(share => ({
      ...share,
      accessibleVia: [share.source_app, share.target_app],
      sharedBy: share.document?.created_by,
      permissions: getPermissions(share.access_level)
    })) || [];

    return Response.json({
      success: true,
      shares: enriched,
      total: enriched.length
    });

  } catch (error) {
    console.error('List shared documents error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function getPermissions(accessLevel) {
  const levels = {
    view: { canView: true, canComment: false, canEdit: false, canDelete: false },
    comment: { canView: true, canComment: true, canEdit: false, canDelete: false },
    edit: { canView: true, canComment: true, canEdit: true, canDelete: false }
  };
  return levels[accessLevel] || levels.view;
}