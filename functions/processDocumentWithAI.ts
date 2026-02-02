import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Processes a document with AI to extract insights
 * Generates summary, tags, category predictions, and compliance flags
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, documentName } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    const startTime = Date.now();

    // Get document
    const documents = await base44.entities.Document.list();
    const doc = documents?.find(d => d.id === documentId);

    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Create or update AI insight record
    let insight = await base44.asServiceRole.entities.AIDocumentInsight.filter({
      document_id: documentId
    });

    const insightId = insight?.[0]?.id || null;

    // Update status to processing
    if (insightId) {
      await base44.asServiceRole.entities.AIDocumentInsight.update(insightId, {
        processing_status: 'processing'
      });
    } else {
      const newInsight = await base44.asServiceRole.entities.AIDocumentInsight.create({
        document_id: documentId,
        insight_type: 'summary',
        processing_status: 'processing'
      });
      insight = [newInsight];
    }

    try {
      // Call LLM for analysis
      const analysisResponse = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyze this document:
Name: ${documentName}
Type: ${doc.document_type}
Notes: ${doc.notes || 'None'}

Provide a JSON response with:
1. summary: 2-3 sentence summary
2. tags: array of 3-5 relevant tags
3. predicted_category: single category
4. key_points: array of 3-5 important points
5. sentiment: positive/neutral/negative
6. compliance_flags: array with flag_type, description, severity`,
        response_json_schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            predicted_category: { type: 'string' },
            key_points: { type: 'array', items: { type: 'string' } },
            sentiment: { type: 'string' },
            compliance_flags: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  flag_type: { type: 'string' },
                  description: { type: 'string' },
                  severity: { type: 'string' }
                }
              }
            }
          }
        }
      });

      const processingTime = Date.now() - startTime;

      // Update insight with results
      await base44.asServiceRole.entities.AIDocumentInsight.update(insight[0].id, {
        summary: analysisResponse.summary,
        tags: analysisResponse.tags,
        predicted_category: analysisResponse.predicted_category,
        key_points: analysisResponse.key_points,
        sentiment: analysisResponse.sentiment,
        compliance_flags: analysisResponse.compliance_flags,
        processing_status: 'completed',
        processing_time_ms: processingTime,
        confidence_score: 0.92, // Default confidence
        model_version: '1.0'
      });

      // Log action
      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'document_ai_processed',
        actor_email: user.email,
        actor_role: user.role,
        resource_type: 'document',
        resource_id: documentId,
        action: 'ai_process',
        status: 'success',
        metadata: {
          processing_time_ms: processingTime,
          tags_count: analysisResponse.tags?.length || 0,
          compliance_flags_count: analysisResponse.compliance_flags?.length || 0
        }
      });

      return Response.json({
        success: true,
        insight: analysisResponse,
        processingTime
      });
    } catch (error) {
      // Update insight with error
      await base44.asServiceRole.entities.AIDocumentInsight.update(insight[0].id, {
        processing_status: 'failed',
        processing_error: error.message
      });

      throw error;
    }
  } catch (error) {
    console.error('Document processing error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});