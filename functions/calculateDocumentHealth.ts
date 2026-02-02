import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Calculates document health score based on metadata, organization, sharing, lifecycle, and security
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Get document
    const docs = await base44.entities.Document.list();
    const document = docs?.find(d => d.id === documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get related data
    const lifecycles = await base44.asServiceRole.entities.DocumentLifecycle.filter({ document_id: documentId });
    const lifecycle = lifecycles?.[0];

    const securities = await base44.asServiceRole.entities.DocumentSecurity.filter({ document_id: documentId });
    const security = securities?.[0];

    const shares = await base44.asServiceRole.entities.SharePermission.filter({ document_id: documentId });
    const analytics = await base44.asServiceRole.entities.DocumentAnalytics.filter({ document_id: documentId });

    // Calculate individual scores
    const completenessScore = calculateCompletenessScore(document);
    const organizationScore = calculateOrganizationScore(document);
    const sharingScore = calculateSharingScore(shares, document);
    const lifecycleScore = calculateLifecycleScore(lifecycle, document);
    const securityScore = calculateSecurityScore(security, document);

    // Calculate overall score (weighted average)
    const weights = { completeness: 0.2, organization: 0.2, sharing: 0.15, lifecycle: 0.25, security: 0.2 };
    const overallScore = Math.round(
      completenessScore * weights.completeness +
      organizationScore * weights.organization +
      sharingScore * weights.sharing +
      lifecycleScore * weights.lifecycle +
      securityScore * weights.security
    );

    // Identify compliance issues
    const complianceIssues = identifyComplianceIssues({
      document,
      completenessScore,
      organizationScore,
      sharingScore,
      lifecycleScore,
      securityScore,
      shares,
      lifecycle,
      security
    });

    // Generate recommendations
    const recommendations = generateRecommendations({
      document,
      scores: {
        completeness: completenessScore,
        organization: organizationScore,
        sharing: sharingScore,
        lifecycle: lifecycleScore,
        security: securityScore
      },
      complianceIssues
    });

    // Get previous score for trend analysis
    const previousScores = await base44.asServiceRole.entities.DocumentHealthScore.filter(
      { document_id: documentId },
      '-calculated_at',
      2
    );

    const previousScore = previousScores?.length > 1 ? previousScores[1].overall_score : overallScore;
    const trend = overallScore > previousScore ? 'improving' : overallScore < previousScore ? 'declining' : 'stable';

    // Calculate days since last update
    const lastUpdateDate = document.updated_date ? new Date(document.updated_date) : new Date();
    const daysSinceUpdate = Math.floor((Date.now() - lastUpdateDate.getTime()) / (1000 * 60 * 60 * 24));

    // Create or update health score record
    let healthScore;
    if (previousScores?.length > 0) {
      healthScore = await base44.asServiceRole.entities.DocumentHealthScore.update(previousScores[0].id, {
        overall_score: overallScore,
        completeness_score: completenessScore,
        organization_score: organizationScore,
        sharing_score: sharingScore,
        lifecycle_score: lifecycleScore,
        security_score: securityScore,
        compliance_issues: complianceIssues,
        recommendations: recommendations,
        calculated_at: new Date().toISOString(),
        trend: trend,
        previous_score: previousScore,
        days_since_last_update: daysSinceUpdate
      });
    } else {
      healthScore = await base44.asServiceRole.entities.DocumentHealthScore.create({
        document_id: documentId,
        overall_score: overallScore,
        completeness_score: completenessScore,
        organization_score: organizationScore,
        sharing_score: sharingScore,
        lifecycle_score: lifecycleScore,
        security_score: securityScore,
        compliance_issues: complianceIssues,
        recommendations: recommendations,
        calculated_at: new Date().toISOString(),
        trend: 'stable',
        previous_score: overallScore,
        days_since_last_update: daysSinceUpdate
      });
    }

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'document_health_calculated',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'calculate_health_score',
      status: 'success',
      metadata: {
        overall_score: overallScore,
        completeness: completenessScore,
        organization: organizationScore,
        sharing: sharingScore,
        lifecycle: lifecycleScore,
        security: securityScore,
        issues_count: complianceIssues.length
      }
    });

    return Response.json({
      success: true,
      health: healthScore,
      scores: {
        overall: overallScore,
        completeness: completenessScore,
        organization: organizationScore,
        sharing: sharingScore,
        lifecycle: lifecycleScore,
        security: securityScore
      }
    });
  } catch (error) {
    console.error('Health score calculation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function calculateCompletenessScore(document) {
  let score = 0;
  const maxPoints = 6;

  if (document.name) score++;
  if (document.document_type && document.document_type !== 'sonstiges') score++;
  if (document.date) score++;
  if (document.notes && document.notes.length > 20) score++;
  if (document.tags && document.tags.length > 0) score++;
  if (document.file_url) score++;

  return Math.round((score / maxPoints) * 100);
}

function calculateOrganizationScore(document) {
  let score = 0;
  const maxPoints = 4;

  if (document.tags && document.tags.length > 0) score += Math.min(2, document.tags.length);
  if (document.folder_id) score++;
  if (document.is_favorite) score++;

  return Math.round((score / maxPoints) * 100);
}

function calculateSharingScore(shares, document) {
  let score = 50; // Base score

  if (shares && shares.length > 0) {
    score += 25; // Shared with others
    if (shares.length >= 3) score += 25; // Well shared
  }

  return Math.min(100, score);
}

function calculateLifecycleScore(lifecycle, document) {
  if (!lifecycle) return 30; // Not managed

  let score = 50; // Has lifecycle tracking
  
  if (lifecycle.retention_policy_id) score += 30;
  if (lifecycle.stage === 'active') score += 20;

  return Math.min(100, score);
}

function calculateSecurityScore(security, document) {
  if (!security) return 40;

  let score = 40;

  if (security.encryption_status && security.encryption_status !== 'none') score += 30;
  if (security.dlp_scanned) score += 20;
  if (security.security_score) score = security.security_score;

  return Math.min(100, score);
}

function identifyComplianceIssues(context) {
  const issues = [];

  const { document, completenessScore, organizationScore, lifecycleScore, securityScore, shares, lifecycle, security } = context;

  if (completenessScore < 60) {
    issues.push({
      issue_type: 'missing_metadata',
      severity: 'medium',
      description: 'Dokument hat unvollständige Metadaten',
      recommended_action: 'Bitte füllen Sie Name, Datum und Beschreibung aus'
    });
  }

  if (!document.tags || document.tags.length === 0) {
    issues.push({
      issue_type: 'no_tags',
      severity: 'low',
      description: 'Keine Tags gesetzt',
      recommended_action: 'Fügen Sie Tags hinzu für bessere Auffindbarkeit'
    });
  }

  if (!shares || shares.length === 0) {
    issues.push({
      issue_type: 'unshared',
      severity: 'low',
      description: 'Dokument ist nicht geteilt',
      recommended_action: 'Teilen Sie das Dokument mit relevanten Benutzern'
    });
  }

  if (lifecycleScore < 50) {
    issues.push({
      issue_type: 'no_lifecycle',
      severity: 'medium',
      description: 'Keine Lifecycle-Policy zugewiesen',
      recommended_action: 'Wenden Sie eine Aufbewahrungsrichtlinie an'
    });
  }

  if (securityScore < 50) {
    issues.push({
      issue_type: 'security_risk',
      severity: 'high',
      description: 'Schwache Sicherheitseinstellungen',
      recommended_action: 'Aktivieren Sie Verschlüsselung und Zugriffsbeschränkungen'
    });
  }

  if (document.updated_date) {
    const daysSinceUpdate = Math.floor((Date.now() - new Date(document.updated_date).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceUpdate > 365) {
      issues.push({
        issue_type: 'outdated',
        severity: 'low',
        description: 'Dokument nicht aktualisiert seit über einem Jahr',
        recommended_action: 'Überprüfen Sie, ob das Dokument noch aktuell ist'
      });
    }
  }

  return issues;
}

function generateRecommendations(context) {
  const recommendations = [];
  const { document, scores, complianceIssues } = context;

  // Priority 1: High-impact recommendations
  if (scores.completeness < 70) {
    recommendations.push({
      recommendation: 'Metadaten vervollständigen',
      priority: 'high',
      estimated_time_minutes: 5
    });
  }

  if (scores.security < 60) {
    recommendations.push({
      recommendation: 'Sicherheitseinstellungen überprüfen',
      priority: 'high',
      estimated_time_minutes: 10
    });
  }

  if (scores.lifecycle < 50) {
    recommendations.push({
      recommendation: 'Lifecycle-Policy anwenden',
      priority: 'high',
      estimated_time_minutes: 5
    });
  }

  // Priority 2: Medium-impact recommendations
  if (scores.organization < 70) {
    recommendations.push({
      recommendation: 'Tags und Kategorien verbessern',
      priority: 'medium',
      estimated_time_minutes: 3
    });
  }

  if (scores.sharing < 60 && !document.shared_email) {
    recommendations.push({
      recommendation: 'Dokument mit relevanten Benutzern teilen',
      priority: 'medium',
      estimated_time_minutes: 5
    });
  }

  // Priority 3: Low-impact recommendations
  if (!document.notes || document.notes.length < 20) {
    recommendations.push({
      recommendation: 'Aussagekräftige Notizen hinzufügen',
      priority: 'low',
      estimated_time_minutes: 2
    });
  }

  return recommendations.slice(0, 5); // Max 5 recommendations
}