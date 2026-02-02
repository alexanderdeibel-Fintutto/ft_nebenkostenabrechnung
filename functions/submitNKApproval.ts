import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL'),
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
);

/**
 * Verarbeitet Admin-Genehmigung für NK-Abrechnung
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { statement_id, status, comment } = await req.json();

    // Aktualisiere Genehmigungsworkflow
    const { data: workflow } = await supabase
      .from('approval_workflow')
      .select('*')
      .eq('reference_id', statement_id)
      .single();

    if (workflow) {
      const approvers = (workflow.approvers || []).map(a => 
        a.email === user.email 
          ? { ...a, status, comment, approved_at: new Date().toISOString() }
          : a
      );

      await supabase
        .from('approval_workflow')
        .update({ 
          approvers,
          status: approvers.every(a => a.status) ? 'completed' : 'pending',
          overall_status: status
        })
        .eq('id', workflow.id);
    }

    // Wenn genehmigt, aktualisiere Statement Status
    if (status === 'approved') {
      await supabase
        .from('operating_cost_statements')
        .update({ status: 'approved' })
        .eq('id', statement_id);
    }

    return Response.json({ success: true });

  } catch (error) {
    console.error('Approval error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});