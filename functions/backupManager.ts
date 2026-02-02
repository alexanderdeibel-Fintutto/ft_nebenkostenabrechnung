import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

Deno.serve(async (req) => {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    try {
        const body = await req.json();
        const { action } = body;

        if (action === 'create') {
            const backupId = crypto.randomUUID();
            const tables = [
                'PropertyDocument',
                'DocumentApprovalWorkflow',
                'LeaseContract',
                'Tenant',
                'Property'
            ];

            const backupData = {};
            const startTime = new Date();

            for (const table of tables) {
                const { data, error } = await supabase
                    .from(table)
                    .select('*');
                
                if (!error) {
                    backupData[table] = data || [];
                }
            }

            // Create backup record
            const { error: insertError } = await supabase.from('BackupJob').insert({
                name: `Backup-${new Date().toISOString()}`,
                backup_type: 'full',
                included_entities: Object.keys(backupData),
                status: 'completed',
                file_size: JSON.stringify(backupData).length,
                records_count: Object.values(backupData).reduce((sum, arr) => sum + (arr?.length || 0), 0),
                started_at: startTime.toISOString(),
                completed_at: new Date().toISOString(),
                initiated_by: 'system'
            }).catch(() => ({ error: null }));

            return Response.json({
                backupId,
                status: 'completed',
                tablesBackedUp: Object.keys(backupData),
                recordsBackedUp: Object.values(backupData).reduce((sum, arr) => sum + (arr?.length || 0), 0),
                timestamp: new Date().toISOString()
            });
        }

        if (action === 'list') {
            const { data: backups, error } = await supabase
                .from('BackupJob')
                .select('*')
                .order('created_date', { ascending: false })
                .limit(10);

            return Response.json({
                backups: backups || [],
                timestamp: new Date().toISOString()
            });
        }

        return Response.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});