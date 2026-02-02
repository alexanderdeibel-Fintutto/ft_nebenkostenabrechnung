import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

Deno.serve(async (req) => {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    try {
        const startTime = performance.now();

        // Monitor key tables
        const tables = [
            'PropertyDocument',
            'DocumentApprovalWorkflow',
            'LeaseContract',
            'Tenant',
            'Property'
        ];

        const metrics = {};

        for (const table of tables) {
            const queryStart = performance.now();
            const { data, count, error } = await supabase
                .from(table)
                .select('*', { count: 'exact' })
                .limit(1);
            const queryTime = performance.now() - queryStart;

            metrics[table] = {
                rowCount: count || 0,
                queryTime: Math.round(queryTime),
                status: error ? 'error' : 'ok',
                error: error?.message || null
            };
        }

        // Log performance metrics
        await supabase.from('SystemMetrics').insert({
            metric_type: 'database_performance',
            timestamp: new Date().toISOString(),
            data: metrics,
            performance_status: Object.values(metrics).every(m => m.status === 'ok') ? 'healthy' : 'degraded'
        }).catch(() => null);

        const totalTime = performance.now() - startTime;

        return Response.json({
            timestamp: new Date().toISOString(),
            metrics,
            totalMonitoringTime: Math.round(totalTime),
            status: Object.values(metrics).every(m => m.status === 'ok') ? 'healthy' : 'degraded'
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});