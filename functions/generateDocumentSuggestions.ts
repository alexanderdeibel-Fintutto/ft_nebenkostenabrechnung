import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates AI-powered organization suggestions for a document
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Get document
    const docs = await base44.entities.Document.list();
    const document = docs?.find(d => d.id === documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get existing suggestions
    const existingSuggestions = await base44.asServiceRole.entities.DocumentSuggestion.filter({
      document_id: documentId
    });

    // Prevent duplicate suggestions
    const existingTypes = new Set(existingSuggestions?.map(s => s.suggestion_type) || []);

    // Get AI insights if available
    const insights = await base44.asServiceRole.entities.AIDocumentInsight.filter({
      document_id: documentId
    });

    const insight = insights?.[0];

    // Generate suggestions via AI
    const prompt = `
      Dokument: "${document.name}"
      Typ: ${document.document_type || 'unbekannt'}
      Notizen: ${document.notes || 'keine'}
      Tags vorhanden: ${document.tags?.join(', ') || 'keine'}
      
      ${insight?.summary ? `AI Zusammenfassung: ${insight.summary}` : ''}
      ${insight?.key_points ? `Schlüsselpunkte: ${insight.key_points.join(', ')}` : ''}
      
      Bitte generieren Sie 3-5 praktische Vorschläge zur Verbesserung der Dokumentorganisation.
      Format: JSON-Array mit Objekten { 
        suggestion_type: string (tag|category|template|workflow|sharing|retention|organization),
        suggestion_text: string,
        reasoning: string,
        suggested_value: string,
        action_type: string,
        confidence_score: number (0-1)
      }
      
      Suggestions sollen konkret und sofort implementierbar sein.
    `;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          suggestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                suggestion_type: { type: 'string' },
                suggestion_text: { type: 'string' },
                reasoning: { type: 'string' },
                suggested_value: { type: 'string' },
                action_type: { type: 'string' },
                confidence_score: { type: 'number' }
              }
            }
          }
        }
      }
    });

    const suggestions = aiResponse.suggestions || [];

    // Create suggestion records
    const createdSuggestions = [];

    for (const sugg of suggestions) {
      // Skip if we already have this type
      if (existingTypes.has(sugg.suggestion_type)) {
        continue;
      }

      const suggestionRecord = await base44.asServiceRole.entities.DocumentSuggestion.create({
        document_id: documentId,
        suggestion_type: sugg.suggestion_type,
        suggestion_text: sugg.suggestion_text,
        reasoning: sugg.reasoning,
        suggested_value: sugg.suggested_value,
        action_type: sugg.action_type,
        confidence_score: sugg.confidence_score || 0.7,
        status: 'pending',
        ai_model_version: 'gpt-4-turbo'
      });

      createdSuggestions.push(suggestionRecord);
    }

    // Log action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'suggestions_generated',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: documentId,
      action: 'generate_suggestions',
      status: 'success',
      metadata: {
        suggestion_count: createdSuggestions.length
      }
    });

    return Response.json({
      success: true,
      suggestions: createdSuggestions,
      count: createdSuggestions.length
    });
  } catch (error) {
    console.error('Suggestion generation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});