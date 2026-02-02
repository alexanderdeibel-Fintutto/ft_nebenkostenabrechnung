import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Logs audit events for compliance and security tracking
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      entityType,
      action,
      resourceId,
      resourceName,
      resourceType,
      documentId,
      oldValues,
      newValues,
      reason,
      complianceCategory,
      isComplianceEvent = false
    } = await req.json();

    if (!entityType || !action || !resourceId) {
      return Response.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // Extract client info from headers
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
                     req.headers.get('x-real-ip') ||
                     'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';

    // Determine if this is a GDPR-relevant event
    const gdprRelevant = [
      'delete',
      'export',
      'access_denied',
      'encryption_enabled',
      'permission_changed'
    ].includes(action);

    // Create audit log
    const auditLog = await base44.asServiceRole.entities.AuditLog.create({
      entity_type: entityType,
      action,
      actor_email: user.email,
      actor_name: user.full_name,
      actor_ip: clientIp,
      actor_user_agent: userAgent,
      resource_id: resourceId,
      resource_name: resourceName,
      resource_type: resourceType,
      document_id: documentId,
      old_values: oldValues,
      new_values: newValues,
      status: 'success',
      reason,
      is_compliance_event: isComplianceEvent,
      compliance_category: complianceCategory,
      gdpr_relevant: gdprRelevant,
      timestamp: new Date().toISOString()
    });

    // Check compliance policies
    if (isComplianceEvent || gdprRelevant) {
      try {
        const policies = await base44.asServiceRole.entities.CompliancePolicy.filter({
          is_active: true,
          enforcement_level: 'mandatory'
        });

        for (const policy of policies || []) {
          // Check for violations
          const violation = checkPolicyViolation(auditLog, policy);
          if (violation) {
            // Log violation
            console.warn(`Compliance violation detected: ${policy.name} - ${violation}`);

            // Execute violation actions
            if (policy.violation_actions?.includes('alert')) {
              // TODO: Send alert to admin
            }
            if (policy.violation_actions?.includes('block')) {
              await base44.asServiceRole.entities.AuditLog.update(auditLog.id, {
                status: 'failure',
                error_message: `Policy violation: ${violation}`
              });
              return Response.json({
                error: `Compliance policy violation: ${violation}`,
                violation: true
              }, { status: 403 });
            }
          }
        }
      } catch (policyError) {
        console.error('Error checking compliance policies:', policyError);
      }
    }

    return Response.json({
      success: true,
      auditLog,
      compliance: {
        gdprRelevant,
        isComplianceEvent
      }
    });
  } catch (error) {
    console.error('Audit logging error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

/**
 * Check if audit log violates a compliance policy
 */
function checkPolicyViolation(auditLog, policy) {
  // Check data protection rules
  if (policy.data_protection) {
    if (policy.data_protection.require_encryption &&
        auditLog.action === 'create' &&
        !auditLog.new_values?.encrypted) {
      return 'Encryption required but not enabled';
    }

    if (!policy.data_protection.allow_public_sharing &&
        auditLog.action === 'share' &&
        auditLog.new_values?.is_public) {
      return 'Public sharing not allowed';
    }
  }

  // Check retention rules
  if (policy.retention_rules) {
    if (policy.retention_rules.require_approval_for_deletion &&
        auditLog.action === 'delete') {
      return 'Deletion requires approval';
    }
  }

  // Check access control
  if (policy.access_control) {
    if (policy.access_control.require_justification &&
        ['read', 'download'].includes(auditLog.action) &&
        !auditLog.reason) {
      return 'Justification required for this action';
    }
  }

  return null;
}