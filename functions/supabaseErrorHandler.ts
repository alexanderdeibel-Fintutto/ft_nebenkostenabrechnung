import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

// Error handler utility for Supabase operations
export const handleSupabaseError = async (error, context = {}) => {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const errorLog = {
        timestamp: new Date().toISOString(),
        error_type: error.code || 'UNKNOWN_ERROR',
        error_message: error.message,
        context,
        severity: determineSeverity(error)
    };

    // Log error to database
    await supabase.from('ErrorLog').insert({
        error_type: 'database',
        severity: errorLog.severity,
        message: errorLog.error_message,
        stack_trace: error.stack,
        endpoint: context.endpoint || 'unknown'
    }).catch(() => null);

    return errorLog;
};

// Determine error severity
const determineSeverity = (error) => {
    if (error.code === 'PGRST001') return 'high'; // JWT Invalid
    if (error.code === 'PGRST007') return 'high'; // Permission denied
    if (error.code === '42P01') return 'critical'; // Table doesn't exist
    if (error.message?.includes('timeout')) return 'medium';
    return 'low';
};

// Retry logic for failed operations
export const retrySupabaseOperation = async (operation, maxRetries = 3) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await operation();
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
    }
};

Deno.serve(async (req) => {
    try {
        const body = await req.json();
        const { action } = body;

        if (action === 'test_error_handling') {
            // Simulate an error
            try {
                throw new Error('Test error for error handling');
            } catch (error) {
                const errorLog = await handleSupabaseError(error, { endpoint: 'test' });
                return Response.json({ errorLog, status: 'logged' });
            }
        }

        return Response.json({ message: 'Error handler active' });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});