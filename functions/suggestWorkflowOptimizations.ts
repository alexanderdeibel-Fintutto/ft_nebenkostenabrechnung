import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { workflowId } = body;

        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        const supabase = createClient(supabaseUrl, serviceRoleKey);

        // Fetch workflow and its approvals history
        const { data: workflow } = await supabase
            .from('DocumentApprovalWorkflow')
            .select('*')
            .eq('id', workflowId)
            .single();

        const { data: approvals } = await supabase
            .from('DocumentApproval')
            .select('*')
            .eq('workflow_id', workflowId)
            .order('created_date', { ascending: false })
            .limit(100);

        // Analyze approval patterns
        const analysisPrompt = `Analysiere die folgenden Genehmigungsprozesse und Prüfer-Daten:

Workflow: ${JSON.stringify(workflow)}

Historische Genehmigungen (letzte 100):
${JSON.stringify(approvals)}

Erstelle folgende Optimierungsvorschläge:
1. Optimal Reihenfolge der Prüfer basierend auf durchschnittlicher Genehmigungsdauer
2. Prüfer-Zuweisungen basierend auf Fachkompetenz aus historischen Daten
3. Potenzielle Engpässe und Optimierungsmöglichkeiten
4. Zeitoptimierungen (parallele vs. sequenzielle Genehmigungen)

Antworte in folgendem JSON-Format:
{
  "optimal_order": [{"email": "string", "reason": "string"}],
  "approver_recommendations": [{"current": "string", "suggested": "string", "reason": "string"}],
  "bottlenecks": [{"stage": "number", "issue": "string", "solution": "string"}],
  "time_optimization": {"current_avg_days": "number", "optimized_avg_days": "number", "savings_percent": "number"},
  "parallel_opportunities": [{"stages": ["number"], "potential_time_savings": "string"}]
}`;

        const optimizationResult = await base44.integrations.Core.InvokeLLM({
            prompt: analysisPrompt,
            response_json_schema: {
                type: "object",
                properties: {
                    optimal_order: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                email: { type: "string" },
                                reason: { type: "string" }
                            }
                        }
                    },
                    approver_recommendations: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                current: { type: "string" },
                                suggested: { type: "string" },
                                reason: { type: "string" }
                            }
                        }
                    },
                    bottlenecks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                stage: { type: "number" },
                                issue: { type: "string" },
                                solution: { type: "string" }
                            }
                        }
                    },
                    time_optimization: {
                        type: "object",
                        properties: {
                            current_avg_days: { type: "number" },
                            optimized_avg_days: { type: "number" },
                            savings_percent: { type: "number" }
                        }
                    },
                    parallel_opportunities: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                stages: { type: "array", items: { type: "number" } },
                                potential_time_savings: { type: "string" }
                            }
                        }
                    }
                }
            }
        });

        // Store optimization suggestions
        await supabase.from('WorkflowAutomation').insert({
            workflow_id: workflowId,
            automation_type: 'optimization_suggestion',
            config: optimizationResult,
            is_active: false,
            created_by: user.email
        }).catch(() => null);

        return Response.json({
            workflowId,
            optimizations: optimizationResult,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});