import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Automatische Bereinigung alter AI-Logs
 * - Archiviert Logs älter als 90 Tage
 * - Hält die Datenbank schlank
 * 
 * Empfehlung: Als Scheduled Automation täglich laufen lassen
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Admin-Check (nur Admins dürfen diese Funktion aufrufen)
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ 
        error: 'Forbidden: Admin access required' 
      }, { status: 403 });
    }

    const retentionDays = 90; // Logs älter als 90 Tage löschen
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    // Alte Logs finden
    const oldLogs = await base44.asServiceRole.entities.AIUsageLog.filter({
      created_date: { $lt: cutoffDate.toISOString() }
    });

    if (!oldLogs || oldLogs.length === 0) {
      return Response.json({
        success: true,
        message: 'Keine alten Logs zum Bereinigen gefunden',
        deleted_count: 0
      });
    }

    // Logs löschen
    let deletedCount = 0;
    for (const log of oldLogs) {
      try {
        await base44.asServiceRole.entities.AIUsageLog.delete(log.id);
        deletedCount++;
      } catch (e) {
        console.error(`Failed to delete log ${log.id}:`, e);
      }
    }

    return Response.json({
      success: true,
      message: `${deletedCount} alte AI-Logs erfolgreich bereinigt`,
      deleted_count: deletedCount,
      cutoff_date: cutoffDate.toISOString()
    });

  } catch (error) {
    console.error('Cleanup error:', error);
    return Response.json({ 
      success: false,
      error: error.message 
    }, { status: 500 });
  }
});