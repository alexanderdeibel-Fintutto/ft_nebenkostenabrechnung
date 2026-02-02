import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

// Hook zum Verwalten von Realtime-Subscriptions
export const setupRealtimeListeners = (supabase) => {
    const subscriptions = [];

    // Subscribe to PropertyDocument changes
    const docSubscription = supabase
        .channel('PropertyDocument:all')
        .on('postgres_changes', 
            { event: '*', schema: 'public', table: 'PropertyDocument' },
            (payload) => {
                console.log('Document change:', payload);
                // Trigger event for UI update
                window.dispatchEvent(new CustomEvent('supabase:document:change', { detail: payload }));
            }
        )
        .subscribe();
    subscriptions.push(docSubscription);

    // Subscribe to DocumentApprovalWorkflow changes
    const workflowSubscription = supabase
        .channel('DocumentApprovalWorkflow:all')
        .on('postgres_changes',
            { event: '*', schema: 'public', table: 'DocumentApprovalWorkflow' },
            (payload) => {
                console.log('Workflow change:', payload);
                window.dispatchEvent(new CustomEvent('supabase:workflow:change', { detail: payload }));
            }
        )
        .subscribe();
    subscriptions.push(workflowSubscription);

    // Subscribe to LeaseContract changes
    const contractSubscription = supabase
        .channel('LeaseContract:all')
        .on('postgres_changes',
            { event: '*', schema: 'public', table: 'LeaseContract' },
            (payload) => {
                console.log('Contract change:', payload);
                window.dispatchEvent(new CustomEvent('supabase:contract:change', { detail: payload }));
            }
        )
        .subscribe();
    subscriptions.push(contractSubscription);

    // Subscribe to DocumentApproval changes
    const approvalSubscription = supabase
        .channel('DocumentApproval:all')
        .on('postgres_changes',
            { event: '*', schema: 'public', table: 'DocumentApproval' },
            (payload) => {
                console.log('Approval change:', payload);
                window.dispatchEvent(new CustomEvent('supabase:approval:change', { detail: payload }));
            }
        )
        .subscribe();
    subscriptions.push(approvalSubscription);

    return {
        subscriptions,
        unsubscribeAll: () => {
            subscriptions.forEach(sub => supabase.removeChannel(sub));
        }
    };
};

// Deno function for server-side realtime monitoring
Deno.serve(async (req) => {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    try {
        return Response.json({
            status: 'realtime_configured',
            channels: [
                'PropertyDocument:all',
                'DocumentApprovalWorkflow:all',
                'LeaseContract:all',
                'DocumentApproval:all'
            ],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});