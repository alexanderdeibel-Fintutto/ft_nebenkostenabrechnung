import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates share analytics reports in different formats
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      format = 'pdf',
      includeAnalytics = true,
      includeSummary = true
    } = await req.json();

    // Fetch data
    const shares = await base44.entities.Document.filter({
      shared_email: { $exists: true }
    });

    const logs = await base44.entities.AccessAuditLog.list();

    // Build report data
    const reportData = {
      generatedAt: new Date().toISOString(),
      generatedBy: user.email,
      format,
      summary: includeSummary ? {
        totalShares: shares.length,
        activeShares: shares.filter(s => s.access_status === 'active').length,
        totalAccesses: logs.length,
        uniqueUsers: new Set(logs.map(l => l.user_email)).size
      } : null,
      analytics: includeAnalytics ? buildAnalytics(shares, logs) : null,
      shares: shares.map(s => ({
        id: s.id,
        documentName: s.name,
        recipientEmail: s.shared_email,
        sharedAt: s.shared_at,
        expiresAt: s.access_expires_at,
        status: s.access_status,
        accesses: logs.filter(l => l.document_id === s.id).length
      }))
    };

    // Generate file based on format
    let fileUrl;
    if (format === 'pdf') {
      fileUrl = await generatePDF(reportData);
    } else if (format === 'xlsx') {
      fileUrl = await generateExcel(reportData);
    } else if (format === 'csv') {
      fileUrl = await generateCSV(reportData);
    }

    // Log report generation
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'report_generated',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      action: `generate_${format}_report`,
      status: 'success',
      metadata: { format, recordCount: shares.length }
    });

    return Response.json({
      success: true,
      downloadUrl: fileUrl,
      format
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function buildAnalytics(shares, logs) {
  return {
    byAction: {
      view: logs.filter(l => l.action === 'view').length,
      download: logs.filter(l => l.action === 'download').length,
      share: logs.filter(l => l.action === 'share').length
    },
    byStatus: {
      active: shares.filter(s => s.access_status === 'active').length,
      expired: shares.filter(s => s.access_status === 'expired').length,
      pending: shares.filter(s => s.access_status === 'pending_activation').length
    }
  };
}

async function generatePDF(data) {
  // Placeholder for PDF generation
  return `/reports/share-report-${Date.now()}.pdf`;
}

async function generateExcel(data) {
  // Placeholder for Excel generation
  return `/reports/share-report-${Date.now()}.xlsx`;
}

async function generateCSV(data) {
  // Placeholder for CSV generation
  return `/reports/share-report-${Date.now()}.csv`;
}