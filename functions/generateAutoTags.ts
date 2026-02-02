import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Generates AI-powered tags for documents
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
      return Response.json({ error: 'Document ID required' }, { status: 400 });
    }

    // Fetch document
    const document = await base44.asServiceRole.entities.Document.get(documentId);
    
    if (!document) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Get document content/metadata for tagging
    const documentData = {
      name: document.name || '',
      document_type: document.document_type || '',
      notes: document.notes || '',
      tags: document.tags || [],
      file_type: document.file_type || ''
    };

    // Generate tags using AI
    const prompt = `
      Analyze this document and suggest relevant tags:
      - Name: ${documentData.name}
      - Type: ${documentData.document_type}
      - File Type: ${documentData.file_type}
      - Notes: ${documentData.notes}
      - Existing Tags: ${documentData.tags.join(', ')}

      Suggest 5-8 tags in these categories:
      - Content type (e.g., "invoice", "contract", "report")
      - Department (e.g., "finance", "hr", "legal")
      - Project/Client (if detectable)
      - Compliance (e.g., "confidential", "gdpr-relevant")
      - Workflow (e.g., "needs-review", "approved")

      Return as JSON:
      {
        "tags": [
          {"tag": "tag-name", "category": "content|department|project|compliance|workflow", "confidence": 0.95}
        ]
      }
    `;

    const aiResponse = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          tags: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                tag: { type: 'string' },
                category: { type: 'string' },
                confidence: { type: 'number' }
              }
            }
          }
        }
      }
    });

    // Store AI tags
    const createdTags = [];
    for (const tagData of aiResponse.tags || []) {
      try {
        const autoTag = await base44.asServiceRole.entities.AutoTag.create({
          document_id: documentId,
          tag: tagData.tag.toLowerCase().trim(),
          confidence_score: Math.min(tagData.confidence || 0.8, 1),
          tag_source: 'ai_content',
          category: mapCategory(tagData.category),
          ai_model_version: '1.0',
          user_approved: false,
          generated_at: new Date().toISOString()
        });
        createdTags.push(autoTag);
      } catch (error) {
        console.error(`Failed to create tag ${tagData.tag}:`, error);
      }
    }

    // Log activity
    await base44.asServiceRole.entities.ActivityLog.create({
      document_id: documentId,
      activity_type: 'tagged',
      actor_email: user.email,
      actor_name: user.full_name,
      action_description: `AI generated ${createdTags.length} tag suggestions`,
      metadata: {
        tag_count: createdTags.length,
        auto_generated: true
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      tags: createdTags,
      count: createdTags.length
    });
  } catch (error) {
    console.error('Auto-tagging error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function mapCategory(category) {
  const mapping = {
    'content': 'content',
    'document_type': 'document_type',
    'department': 'department',
    'project': 'project',
    'compliance': 'compliance',
    'workflow': 'workflow'
  };
  return mapping[category] || 'content';
}