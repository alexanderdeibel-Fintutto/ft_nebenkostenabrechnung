import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Lade kompletten User-Kontext über alle FinTuttO Apps hinweg
 * GET /functions/v1/getUserContextAcrossApps
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Base User Data
    const userData = {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role
    };

    // 2. Documents der User hat access zu
    const { data: documents } = await base44.asServiceRole.supabase
      .from('user_documents')
      .select('*')
      .or(`user_id.eq.${user.id},shared_with.eq.${user.email}`)
      .eq('status', 'active');

    // 3. Shares wo User target ist
    const { data: incomingShares } = await base44.asServiceRole.supabase
      .from('document_shares')
      .select('*, document:documents(*)')
      .eq('target_user_email', user.email)
      .eq('status', 'active');

    // 4. Shares wo User source ist
    const { data: outgoingShares } = await base44.asServiceRole.supabase
      .from('document_shares')
      .select('*')
      .eq('source_user_email', user.email)
      .eq('status', 'active');

    // 5. Sync History
    const { data: syncHistory } = await base44.asServiceRole.supabase
      .from('document_syncs')
      .select('*')
      .eq('user_email', user.email)
      .order('synced_at', { ascending: false })
      .limit(20);

    // 6. Aggregiere App-Zugang
    const appsWithAccess = new Set();
    if (documents?.length > 0) {
      documents.forEach(doc => {
        appsWithAccess.add(doc.source_app);
        if (doc.synced_to_apps?.length > 0) {
          doc.synced_to_apps.forEach(app => appsWithAccess.add(app));
        }
      });
    }

    incomingShares?.forEach(share => {
      appsWithAccess.add(share.source_app);
      appsWithAccess.add(share.target_app);
    });

    // 7. Berechne Statistiken
    const stats = {
      totalDocuments: documents?.length || 0,
      totalIncomingShares: incomingShares?.length || 0,
      totalOutgoingShares: outgoingShares?.length || 0,
      appsWithAccess: Array.from(appsWithAccess),
      lastActivityAt: [
        ...((documents || []).map(d => d.updated_at)),
        ...((incomingShares || []).map(s => s.shared_at)),
        ...((outgoingShares || []).map(s => s.shared_at))
      ].sort().reverse()[0] || null
    };

    return Response.json({
      success: true,
      user: userData,
      documents,
      shares: {
        incoming: incomingShares || [],
        outgoing: outgoingShares || []
      },
      syncHistory: syncHistory || [],
      stats
    });

  } catch (error) {
    console.error('Get user context error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});