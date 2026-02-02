import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { documentId, documentContent, documentType } = body;

        // Call LLM with document context
        const analysisPrompt = `Analysiere das folgende Dokument vom Typ "${documentType}" und extrahiere strukturierte Informationen:

${documentContent}

Bitte liefere folgende Informationen in JSON-Format:
{
  "key_information": {
    "names": [],
    "dates": [],
    "amounts": [],
    "contract_terms": []
  },
  "risks": [
    { "type": "string", "severity": "low|medium|high", "description": "string", "recommendation": "string" }
  ],
  "summary": "string",
  "action_items": [],
  "compliance_issues": []
}`;

        const analysisResult = await base44.integrations.Core.InvokeLLM({
            prompt: analysisPrompt,
            response_json_schema: {
                type: "object",
                properties: {
                    key_information: {
                        type: "object",
                        properties: {
                            names: { type: "array", items: { type: "string" } },
                            dates: { type: "array", items: { type: "string" } },
                            amounts: { type: "array", items: { type: "string" } },
                            contract_terms: { type: "array", items: { type: "string" } }
                        }
                    },
                    risks: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                type: { type: "string" },
                                severity: { type: "string" },
                                description: { type: "string" },
                                recommendation: { type: "string" }
                            }
                        }
                    },
                    summary: { type: "string" },
                    action_items: { type: "array", items: { type: "string" } },
                    compliance_issues: { type: "array", items: { type: "string" } }
                }
            }
        });

        // Store analysis result
        await base44.asServiceRole.entities.DocumentInsight.create({
            document_id: documentId,
            analysis_type: 'ai_analysis',
            insights: analysisResult,
            risk_level: assessRiskLevel(analysisResult.risks),
            created_by: user.email
        }).catch(() => null);

        return Response.json({
            documentId,
            analysis: analysisResult,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});

function assessRiskLevel(risks) {
    if (!risks || risks.length === 0) return 'low';
    const hasHigh = risks.some(r => r.severity === 'high');
    const hasMedium = risks.some(r => r.severity === 'medium');
    return hasHigh ? 'high' : hasMedium ? 'medium' : 'low';
}