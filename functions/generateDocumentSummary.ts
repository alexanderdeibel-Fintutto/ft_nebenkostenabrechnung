import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates AI-powered document summaries in multiple formats
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { documentId, summaryType = 'executive' } = await req.json();

    if (!documentId) {
      return Response.json({ error: 'Missing document ID' }, { status: 400 });
    }

    // Get document
    const docs = await base44.entities.Document.list();
    const document = docs?.find(d => d.id === documentId);

    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get document content from AI insights or use document notes
    const insights = await base44.asServiceRole.entities.AIDocumentInsight.filter({
      document_id: documentId
    });

    const insight = insights?.[0];
    const documentContent = insight?.summary || document.notes || 'No content';

    const startTime = Date.now();

    // Generate summary via AI
    const summaryPrompt = getSummaryPrompt(summaryType, documentContent);

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt: summaryPrompt,
      response_json_schema: {
        type: 'object',
        properties: {
          summary_text: { type: 'string' },
          key_entities: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                entity_type: { type: 'string' },
                entity_text: { type: 'string' },
                frequency: { type: 'integer' }
              }
            }
          },
          sentiment_analysis: {
            type: 'object',
            properties: {
              overall_sentiment: { type: 'string' },
              sentiment_score: { type: 'number' },
              tone: { type: 'string' }
            }
          },
          topics: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                topic: { type: 'string' },
                relevance_score: { type: 'number' }
              }
            }
          },
          action_items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                action: { type: 'string' },
                assignee: { type: 'string' },
                deadline: { type: 'string' },
                priority: { type: 'string' }
              }
            }
          }
        }
      }
    });

    const processingTime = Date.now() - startTime;

    // Count words
    const originalWordCount = documentContent.split(/\s+/).length;
    const summaryWordCount = aiResponse.summary_text.split(/\s+/).length;
    const compressionRatio = summaryWordCount / originalWordCount;

    // Create summary record
    const summary = await base44.asServiceRole.entities.DocumentSummary.create({
      document_id: documentId,
      summary_type: summaryType,
      summary_text: aiResponse.summary_text,
      length_original_words: originalWordCount,
      length_summary_words: summaryWordCount,
      compression_ratio: compressionRatio,
      key_entities: aiResponse.key_entities || [],
      sentiment_analysis: aiResponse.sentiment_analysis,
      topics: aiResponse.topics || [],
      action_items: aiResponse.action_items || [],
      language: 'de',
      processing_status: 'completed',
      processing_time_ms: processingTime,
      generated_at: new Date().toISOString(),
      ai_model_version: 'gpt-4-turbo'
    });

    // Log activity
    await base44.asServiceRole.entities.ActivityLog.create({
      document_id: documentId,
      activity_type: 'suggestion_applied',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: `${summaryType} Zusammenfassung generiert`,
      metadata: {
        summary_type: summaryType,
        word_count_original: originalWordCount,
        word_count_summary: summaryWordCount,
        compression_ratio: compressionRatio,
        processing_time_ms: processingTime
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      summary: summary,
      stats: {
        original_words: originalWordCount,
        summary_words: summaryWordCount,
        compression: `${Math.round((1 - compressionRatio) * 100)}%`,
        processing_time_ms: processingTime
      }
    });
  } catch (error) {
    console.error('Summary generation error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function getSummaryPrompt(summaryType, content) {
  const basePrompt = `Analyzing the following document:\n\n${content}\n\n`;

  const typePrompts = {
    executive: `Create a concise 2-3 paragraph executive summary highlighting key points, decisions, and outcomes. 
    Extract key entities (people, companies, locations, dates, amounts), identified sentiment, main topics, and any critical action items.`,
    
    detailed: `Create a comprehensive detailed summary covering all major points and supporting details. 
    Include key entities, sentiment analysis, main topics, and all identified action items with context.`,
    
    bullet_points: `Summarize the document as well-organized bullet points under major sections/topics.
    Include key entities, sentiment, main topics, and action items in bullet format.`,
    
    timeline: `Create a chronological timeline summary of events, decisions, and milestones mentioned in the document.
    Include dates where available, key entities involved, and relevant action items with deadlines.`
  };

  return basePrompt + (typePrompts[summaryType] || typePrompts.executive) + 
    `\n\nReturn JSON with: summary_text, key_entities, sentiment_analysis, topics, action_items.`;
}