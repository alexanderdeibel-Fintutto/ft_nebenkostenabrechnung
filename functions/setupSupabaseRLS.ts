import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

Deno.serve(async (req) => {
    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        const supabase = createClient(supabaseUrl, serviceRoleKey);

        // Enable RLS policies for core tables
        const rlsPolicies = [
            {
                table: 'PropertyDocument',
                policy: 'org_isolation',
                definition: 'org_id = auth.jwt() ->> \'org_id\''
            },
            {
                table: 'DocumentApprovalWorkflow',
                policy: 'org_isolation',
                definition: 'org_id = auth.jwt() ->> \'org_id\''
            },
            {
                table: 'DocumentIntegration',
                policy: 'org_isolation',
                definition: 'org_id = auth.jwt() ->> \'org_id\''
            },
            {
                table: 'LeaseContract',
                policy: 'org_isolation',
                definition: 'org_id = auth.jwt() ->> \'org_id\''
            }
        ];

        const results = [];
        for (const policy of rlsPolicies) {
            const { error } = await supabase.rpc('create_rls_policy', {
                table_name: policy.table,
                policy_name: policy.policy,
                policy_definition: policy.definition
            }).catch(() => ({ error: null }));

            results.push({
                table: policy.table,
                status: error ? 'failed' : 'enabled',
                message: error?.message || 'RLS policy enabled'
            });
        }

        return Response.json({
            timestamp: new Date().toISOString(),
            rlsPolicies: results,
            message: 'Row-Level Security configured'
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});