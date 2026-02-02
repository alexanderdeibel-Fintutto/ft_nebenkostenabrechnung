import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates comprehensive share analytics
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { startDate, endDate, groupBy = 'day' } = await req.json().catch(() => ({}));

    const shares = await base44.entities.Document.filter({
      created_by: user.email
    });

    const auditLogs = await base44.entities.AccessAuditLog.filter({});

    // Calculate metrics
    const metrics = {
      totalShares: shares.length,
      activeShares: shares.filter(s => s.access_status === 'active').length,
      expiredShares: shares.filter(s => s.access_status === 'expired').length,
      pendingShares: shares.filter(s => s.access_status === 'pending_activation').length,
      totalAccesses: auditLogs.length,
      uniqueAccessors: new Set(auditLogs.map(l => l.user_email)).size,
      successRate: auditLogs.filter(l => l.status === 'success').length / (auditLogs.length || 1),
      mostSharedDocument: getMostSharedDoc(shares),
      mostActiveRecipient: getMostActiveRecipient(auditLogs),
      accessByAction: getAccessByAction(auditLogs),
      accessTrend: getAccessTrend(auditLogs, groupBy)
    };

    return Response.json({
      success: true,
      metrics,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function getMostSharedDoc(shares) {
  const counts = {};
  shares.forEach(s => {
    counts[s.document_id] = (counts[s.document_id] || 0) + 1;
  });
  const max = Math.max(...Object.values(counts));
  return Object.entries(counts).find(([_, v]) => v === max)?.[0];
}

function getMostActiveRecipient(logs) {
  const counts = {};
  logs.forEach(l => {
    counts[l.user_email] = (counts[l.user_email] || 0) + 1;
  });
  const max = Math.max(...Object.values(counts));
  return Object.entries(counts).find(([_, v]) => v === max)?.[0];
}

function getAccessByAction(logs) {
  const result = {};
  logs.forEach(l => {
    result[l.action] = (result[l.action] || 0) + 1;
  });
  return result;
}

function getAccessTrend(logs, groupBy) {
  const trend = {};
  logs.forEach(l => {
    const date = new Date(l.access_timestamp);
    let key;

    if (groupBy === 'day') {
      key = date.toISOString().split('T')[0];
    } else if (groupBy === 'week') {
      const week = Math.floor((date - new Date(date.getFullYear(), 0, 1)) / (7 * 24 * 60 * 60 * 1000));
      key = `W${week}`;
    } else if (groupBy === 'month') {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    trend[key] = (trend[key] || 0) + 1;
  });

  return Object.entries(trend).map(([key, count]) => ({ period: key, count }));
}