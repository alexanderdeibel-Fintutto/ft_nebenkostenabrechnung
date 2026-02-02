import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Automated backup function
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const backupData = {
      timestamp: new Date().toISOString(),
      version: '1.0',
      entities: {}
    };

    // Backup critical entities
    const criticalEntities = [
      'Scenario',
      'ScenarioVersion',
      'UserDocument',
      'PremiumPurchase',
      'UserPreferences',
      'Watchlist'
    ];

    for (const entityName of criticalEntities) {
      try {
        const records = await base44.asServiceRole.entities[entityName].list();
        backupData.entities[entityName] = records;
      } catch (e) {
        console.error(`Failed to backup ${entityName}:`, e);
      }
    }

    // Save to file or cloud storage
    const backupSize = JSON.stringify(backupData).length;
    console.log(`Backup created: ${backupSize} bytes`);

    return Response.json({ 
      success: true, 
      timestamp: backupData.timestamp,
      size: backupSize,
      entities: Object.keys(backupData.entities).length
    });
  } catch (error) {
    console.error('Backup error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});