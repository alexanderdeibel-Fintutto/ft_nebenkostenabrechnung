import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates GDPR compliance reports
 * - Audit log summaries
 * - Data processing records
 * - Consent logs
 * - Deletion logs
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      includeAuditLog = true,
      includeDeletionLog = true,
      includeConsentLog = true
    } = await req.json();

    const reportData = {
      generatedAt: new Date().toISOString(),
      generatedBy: user.email,
      period: {
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        end: new Date().toISOString()
      }
    };

    // Fetch audit logs
    if (includeAuditLog) {
      const logs = await base44.asServiceRole.entities.AccessAuditLog.list();
      reportData.auditLog = {
        total: logs.length,
        byAction: {
          view: logs.filter(l => l.action === 'view').length,
          download: logs.filter(l => l.action === 'download').length,
          edit: logs.filter(l => l.action === 'edit').length,
          delete: logs.filter(l => l.action === 'delete').length
        },
        byStatus: {
          success: logs.filter(l => l.status === 'success').length,
          failed: logs.filter(l => l.status === 'failed').length,
          denied: logs.filter(l => l.status === 'denied').length
        },
        uniqueUsers: new Set(logs.map(l => l.user_email)).size
      };
    }

    // Fetch share expirations (deletion tracking)
    if (includeDeletionLog) {
      const expirations = await base44.asServiceRole.entities.ShareExpiration.filter({
        status: 'revoked'
      });
      reportData.deletionLog = {
        total: expirations.length,
        byReason: {
          expired: expirations.filter(e => e.status === 'expired').length,
          revoked: expirations.filter(e => e.status === 'revoked').length
        }
      };
    }

    // Calculate totals
    reportData.totalEvents = (reportData.auditLog?.total || 0) + (reportData.deletionLog?.total || 0);
    reportData.users = reportData.auditLog?.uniqueUsers || 0;

    // Generate PDF
    const pdfUrl = await generatePDFReport(reportData);

    return Response.json({
      success: true,
      report: reportData,
      pdfUrl
    });
  } catch (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

async function generatePDFReport(reportData) {
  // Placeholder for PDF generation
  return `/reports/gdpr-${Date.now()}.pdf`;
}