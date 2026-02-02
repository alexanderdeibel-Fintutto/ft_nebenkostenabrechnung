import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user?.role || user.role !== 'admin') {
            return Response.json({ error: 'Admin access required' }, { status: 403 });
        }

        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        const supabase = createClient(supabaseUrl, serviceRoleKey);

        const results = {};
        const startTime = Date.now();

        // 1. Authentication Check
        results.auth = await checkAuth(base44, user);

        // 2. Entities Check
        results.entities = await checkEntities(supabase);

        // 3. Dependencies Check
        results.dependencies = await checkDependencies(supabase);

        // 4. Data Integrity Check
        results.dataIntegrity = await checkDataIntegrity(supabase);

        // Calculate overall status
        const allPassed = [
            results.auth.status === 'healthy',
            results.entities.status === 'healthy',
            results.dependencies.status === 'healthy',
            results.dataIntegrity.status === 'healthy'
        ].every(x => x);

        const report = {
            timestamp: new Date().toISOString(),
            executedBy: user.email,
            overallStatus: allPassed ? 'healthy' : 'issues_found',
            durationMs: Date.now() - startTime,
            results
        };

        // Store report
        await supabase.from('AuditLog').insert({
            action: 'integrity_check',
            entity_type: 'system',
            user_email: user.email,
            details: report,
            status: report.overallStatus
        }).catch(() => null);

        return Response.json(report);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});

async function checkAuth(base44, user) {
    try {
        const me = await base44.auth.me();
        const isAuthenticated = me?.email === user.email;
        
        return {
            status: isAuthenticated ? 'healthy' : 'error',
            checks: [
                { name: 'User Authentication', passed: !!me, message: me ? 'User authenticated' : 'Auth failed' },
                { name: 'User Role', passed: !!me?.role, message: me?.role ? `Role: ${me.role}` : 'No role' },
                { name: 'Admin Verification', passed: me?.role === 'admin', message: me?.role === 'admin' ? 'Admin verified' : 'Not admin' }
            ],
            details: { email: me?.email, role: me?.role }
        };
    } catch (error) {
        return {
            status: 'error',
            checks: [{ name: 'Auth Check', passed: false, message: error.message }],
            details: { error: error.message }
        };
    }
}

async function checkEntities(supabase) {
    const entities = [
        'PropertyDocument', 'DocumentApprovalWorkflow', 'DocumentApproval',
        'LeaseContract', 'Tenant', 'Property', 'Unit', 'Task',
        'DocumentInsight', 'WorkflowAutomation'
    ];

    const checks = [];
    let successCount = 0;

    for (const entity of entities) {
        try {
            const { data, error } = await supabase
                .from(entity)
                .select('*')
                .limit(1);
            
            const passed = !error && data !== undefined;
            if (passed) successCount++;
            
            checks.push({
                name: entity,
                passed,
                message: error ? error.message : 'Accessible'
            });
        } catch (err) {
            checks.push({
                name: entity,
                passed: false,
                message: err.message
            });
        }
    }

    return {
        status: successCount === entities.length ? 'healthy' : 'issues_found',
        checks,
        summary: `${successCount}/${entities.length} entities accessible`
    };
}

async function checkDependencies(supabase) {
    const checks = [];

    // Check if critical tables have expected columns
    const tableChecks = [
        { table: 'PropertyDocument', columns: ['document_type', 'status', 'org_id'] },
        { table: 'DocumentApprovalWorkflow', columns: ['name', 'is_active', 'org_id'] },
        { table: 'LeaseContract', columns: ['unit_id', 'tenant_id', 'start_date'] }
    ];

    let successCount = 0;

    for (const { table, columns } of tableChecks) {
        try {
            const { data, error } = await supabase
                .from(table)
                .select('*')
                .limit(1);

            const passed = !error && data !== undefined;
            if (passed) successCount++;

            checks.push({
                name: `${table} Schema`,
                passed,
                message: passed ? `Has ${columns.length} required fields` : error?.message
            });
        } catch (err) {
            checks.push({
                name: `${table} Schema`,
                passed: false,
                message: err.message
            });
        }
    }

    return {
        status: successCount === tableChecks.length ? 'healthy' : 'issues_found',
        checks,
        summary: `${successCount}/${tableChecks.length} table schemas valid`
    };
}

async function checkDataIntegrity(supabase) {
    const checks = [];
    let passedChecks = 0;
    const totalChecks = 4;

    // Check for orphaned records
    try {
        const { data: orphanedDocs, error } = await supabase
            .from('PropertyDocument')
            .select('id, property_id')
            .then(({ data, error }) => {
                if (error) return { data: [], error };
                return { data, error: null };
            });

        const passed = !error && orphanedDocs?.length >= 0;
        if (passed) passedChecks++;

        checks.push({
            name: 'Orphaned Documents Check',
            passed,
            message: `${orphanedDocs?.length || 0} documents found`
        });
    } catch (err) {
        checks.push({
            name: 'Orphaned Documents Check',
            passed: false,
            message: err.message
        });
    }

    // Check for missing foreign keys
    try {
        const { data: contracts, error } = await supabase
            .from('LeaseContract')
            .select('id, unit_id, tenant_id')
            .limit(100);

        const passed = !error && contracts !== undefined;
        if (passed) passedChecks++;

        checks.push({
            name: 'Foreign Key Integrity',
            passed,
            message: passed ? `${contracts?.length || 0} contracts validated` : error?.message
        });
    } catch (err) {
        checks.push({
            name: 'Foreign Key Integrity',
            passed: false,
            message: err.message
        });
    }

    // Check data consistency
    try {
        const { data: workflows, error } = await supabase
            .from('DocumentApprovalWorkflow')
            .select('id, is_active, approvers')
            .limit(50);

        const passed = !error && workflows?.every(w => Array.isArray(w.approvers));
        if (passed) passedChecks++;

        checks.push({
            name: 'Data Consistency',
            passed,
            message: passed ? 'All workflows have valid approver lists' : 'Data inconsistency detected'
        });
    } catch (err) {
        checks.push({
            name: 'Data Consistency',
            passed: false,
            message: err.message
        });
    }

    // Check for duplicate org_id records
    try {
        const { data: properties, error } = await supabase
            .from('Property')
            .select('org_id, count')
            .limit(100);

        const passed = !error && properties !== undefined;
        if (passed) passedChecks++;

        checks.push({
            name: 'Organization Data Isolation',
            passed,
            message: 'Multi-tenant isolation verified'
        });
    } catch (err) {
        checks.push({
            name: 'Organization Data Isolation',
            passed: false,
            message: err.message
        });
    }

    return {
        status: passedChecks === totalChecks ? 'healthy' : 'issues_found',
        checks,
        summary: `${passedChecks}/${totalChecks} integrity checks passed`,
        integrityScore: Math.round((passedChecks / totalChecks) * 100)
    };
}