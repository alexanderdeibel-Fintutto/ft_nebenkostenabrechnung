import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Export AI Usage Logs
 * Exportiert Logs als CSV
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { startDate, endDate, format = 'csv' } = await req.json();

    const filter = {};
    if (startDate) {
      filter.created_date = { $gte: startDate };
    }
    if (endDate) {
      filter.created_date = { ...filter.created_date, $lte: endDate };
    }

    const logs = await base44.asServiceRole.entities.AIUsageLog.filter(filter);

    if (!logs || logs.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'Keine Logs gefunden' 
      });
    }

    if (format === 'csv') {
      const headers = [
        'Datum',
        'User',
        'Feature',
        'Modell',
        'Input Tokens',
        'Output Tokens',
        'Cache Read',
        'Cache Write',
        'Kosten (EUR)',
        'Ersparnis (EUR)',
        'Antwortzeit (ms)',
        'Erfolg'
      ].join(',');

      const rows = logs.map(log => [
        new Date(log.created_date).toISOString(),
        log.user_email,
        log.feature,
        log.model,
        log.input_tokens,
        log.output_tokens,
        log.cache_read_tokens || 0,
        log.cache_creation_tokens || 0,
        log.cost_eur.toFixed(4),
        ((log.cost_without_cache_eur || 0) - log.cost_eur).toFixed(4),
        log.response_time_ms || 0,
        log.success ? 'Ja' : 'Nein'
      ].join(','));

      const csv = [headers, ...rows].join('\n');

      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="ai-logs-${new Date().toISOString().split('T')[0]}.csv"`
        }
      });
    }

    // JSON export
    return Response.json({
      success: true,
      logs,
      total: logs.length,
      exported_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Export error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});