import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates compliance reports for audit and regulatory purposes
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only admins can generate compliance reports
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const {
      startDate,
      endDate,
      reportType = 'all',
      documentId,
      userId
    } = await req.json();

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Fetch audit logs
    const query = {
      timestamp: {
        $gte: start.toISOString(),
        $lte: end.toISOString()
      }
    };

    if (reportType === 'compliance' || reportType === 'all') {
      query.is_compliance_event = true;
    }

    if (documentId) query.document_id = documentId;
    if (userId) query.actor_email = userId;

    const auditLogs = await base44.asServiceRole.entities.AuditLog.filter(
      query,
      '-timestamp'
    );

    // Generate report statistics
    const report = {
      reportType,
      generatedAt: new Date().toISOString(),
      generatedBy: user.email,
      period: {
        start: start.toISOString(),
        end: end.toISOString(),
        days: Math.ceil((end - start) / (1000 * 60 * 60 * 24))
      },
      summary: {
        totalEvents: auditLogs.length,
        complianceEvents: auditLogs.filter(l => l.is_compliance_event).length,
        gdprRelevantEvents: auditLogs.filter(l => l.gdpr_relevant).length,
        failureCount: auditLogs.filter(l => l.status === 'failure').length,
        successCount: auditLogs.filter(l => l.status === 'success').length
      },
      actionBreakdown: getActionBreakdown(auditLogs),
      complianceBreakdown: getComplianceBreakdown(auditLogs),
      userActivity: getUserActivity(auditLogs),
      riskIndicators: getRiskIndicators(auditLogs),
      recommendations: generateRecommendations(auditLogs),
      details: auditLogs.map(log => ({
        timestamp: log.timestamp,
        action: log.action,
        actor: log.actor_email,
        resource: log.resource_name || log.resource_id,
        status: log.status,
        isCompliance: log.is_compliance_event,
        gdprRelevant: log.gdpr_relevant
      }))
    };

    return Response.json({
      success: true,
      report
    });
  } catch (error) {
    console.error('Compliance report error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function getActionBreakdown(logs) {
  const breakdown = {};
  for (const log of logs) {
    breakdown[log.action] = (breakdown[log.action] || 0) + 1;
  }
  return breakdown;
}

function getComplianceBreakdown(logs) {
  const categories = {};
  for (const log of logs.filter(l => l.is_compliance_event)) {
    const cat = log.compliance_category || 'other';
    categories[cat] = (categories[cat] || 0) + 1;
  }
  return categories;
}

function getUserActivity(logs) {
  const activity = {};
  for (const log of logs) {
    if (!activity[log.actor_email]) {
      activity[log.actor_email] = {
        name: log.actor_name,
        eventCount: 0,
        actions: {}
      };
    }
    activity[log.actor_email].eventCount++;
    activity[log.actor_email].actions[log.action] =
      (activity[log.actor_email].actions[log.action] || 0) + 1;
  }
  return activity;
}

function getRiskIndicators(logs) {
  const risks = [];

  // Check for excessive failures
  const failures = logs.filter(l => l.status === 'failure');
  if (failures.length > logs.length * 0.1) {
    risks.push({
      level: 'high',
      indicator: 'High failure rate',
      count: failures.length,
      recommendation: 'Investigate access denials and permission issues'
    });
  }

  // Check for unusual access patterns
  const accessLogs = logs.filter(l => ['read', 'download', 'access_denied'].includes(l.action));
  const accessByUser = {};
  for (const log of accessLogs) {
    accessByUser[log.actor_email] = (accessByUser[log.actor_email] || 0) + 1;
  }
  const avgAccess = accessLogs.length / Object.keys(accessByUser).length;
  for (const [email, count] of Object.entries(accessByUser)) {
    if (count > avgAccess * 3) {
      risks.push({
        level: 'medium',
        indicator: 'Unusual access frequency',
        user: email,
        count,
        recommendation: 'Review user access patterns'
      });
    }
  }

  // Check for permission changes
  const permChanges = logs.filter(l => l.action === 'permission_changed');
  if (permChanges.length > 0) {
    risks.push({
      level: 'medium',
      indicator: 'Permission changes detected',
      count: permChanges.length,
      recommendation: 'Review permission change log'
    });
  }

  return risks;
}

function generateRecommendations(logs) {
  const recommendations = [];

  // Check for unencrypted documents
  const unencrypted = logs.filter(l =>
    l.action === 'create' && l.new_values && !l.new_values.encrypted
  );
  if (unencrypted.length > 0) {
    recommendations.push({
      priority: 'high',
      action: 'Enable encryption',
      description: `${unencrypted.length} unencrypted documents created`
    });
  }

  // Check for public shares
  const publicShares = logs.filter(l =>
    l.action === 'share' && l.new_values?.is_public
  );
  if (publicShares.length > 0) {
    recommendations.push({
      priority: 'high',
      action: 'Review public shares',
      description: `${publicShares.length} public shares detected`
    });
  }

  // Check for compliance event gaps
  if (logs.length > 0 && logs.filter(l => l.is_compliance_event).length === 0) {
    recommendations.push({
      priority: 'medium',
      action: 'Verify compliance event logging',
      description: 'No compliance events logged in this period'
    });
  }

  return recommendations;
}