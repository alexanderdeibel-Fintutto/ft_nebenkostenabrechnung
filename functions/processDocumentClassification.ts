import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Verarbeitet Dokument-Klassifizierung und triggert Workflows
 * Wird aufgerufen nach OCR/Document-Classification
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { document_id, classification, urgency, classification_confidence } = await req.json();

    if (!document_id || !classification) {
      return Response.json({ error: 'Missing params' }, { status: 400 });
    }

    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Wenn Dokument als "dringend" klassifiziert, triggere Benachrichtigungen
    if (urgency === 'urgent' || urgency === 'critical') {
      try {
        await base44.asServiceRole.functions.invoke('executeAIWorkflowRules', {
          trigger_type: 'document_classification',
          trigger_data: {
            document_id,
            classification,
            urgency,
            confidence: classification_confidence,
            user_email: user.email
          }
        });
      } catch (error) {
        console.error('Workflow trigger failed:', error);
      }
    }

    // Log die Klassifizierung
    await base44.asServiceRole.entities.AIUsageLog.create({
      user_email: user.email,
      feature: 'document_classification',
      model: 'classification',
      input_tokens: 0,
      output_tokens: 0,
      cost_eur: 0,
      success: true,
      context_type: 'document_analysis',
      request_metadata: {
        document_id,
        classification,
        urgency,
        confidence: classification_confidence
      }
    });

    return Response.json({
      success: true,
      document_id,
      classification,
      urgency,
      workflow_triggered: urgency === 'urgent' || urgency === 'critical'
    });

  } catch (error) {
    console.error('Classification error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
});