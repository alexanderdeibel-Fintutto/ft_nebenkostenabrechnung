import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

Deno.serve(async (req) => {
    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        const jwtSecret = Deno.env.get("SUPABASE_JWT_SECRET");

        // Check if all required secrets are set
        const secretsStatus = {
            SUPABASE_URL: !!supabaseUrl,
            SUPABASE_ANON_KEY: !!anonKey,
            SUPABASE_SERVICE_ROLE_KEY: !!serviceRoleKey,
            SUPABASE_JWT_SECRET: !!jwtSecret
        };

        // Test Supabase connection
        const supabase = createClient(supabaseUrl, anonKey);
        
        // Test basic query
        const { data: tables, error: tablesError } = await supabase
            .from('information_schema.tables')
            .select('table_name')
            .limit(1);

        // Test with service role
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
        const { data: adminTest, error: adminError } = await supabaseAdmin
            .from('users')
            .select('id')
            .limit(1);

        const results = {
            timestamp: new Date().toISOString(),
            secrets: secretsStatus,
            connection: {
                anonKeyStatus: !tablesError ? 'Connected ✓' : `Error: ${tablesError?.message}`,
                serviceRoleStatus: !adminError ? 'Connected ✓' : `Error: ${adminError?.message}`
            },
            integrity: {
                allSecretsSet: Object.values(secretsStatus).every(v => v),
                connectionValid: !tablesError && !adminError
            }
        };

        return Response.json(results, { status: 200 });
    } catch (error) {
        return Response.json({ 
            error: error.message,
            timestamp: new Date().toISOString()
        }, { status: 500 });
    }
});