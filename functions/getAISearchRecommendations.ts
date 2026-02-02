import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Get AI-powered search recommendations
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { partialQuery = '', recentSearches = [] } = await req.json();

    // Get user's recent documents for context
    const recentDocs = await base44.entities.Document.filter(
      { created_by: user.email },
      '-updated_date',
      10
    );

    const docContext = recentDocs
      .map(d => `${d.name} (${d.document_type})`)
      .join(', ');

    // Generate recommendations using AI
    const llmResponse = await base44.integrations.Core.InvokeLLM({
      prompt: `User is searching for: "${partialQuery}"
      
Recent searches: ${recentSearches.join(', ')}
User's recent documents: ${docContext}

Suggest 5-8 search queries that would be helpful. Consider:
- Related document types
- Common document organization patterns
- Recent search history
- Document names in their account

Return as JSON with "suggestions" array of strings.`,
      response_json_schema: {
        type: 'object',
        properties: {
          suggestions: {
            type: 'array',
            items: { type: 'string' }
          },
          reasoning: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      }
    });

    return Response.json({
      success: true,
      suggestions: llmResponse.suggestions || [],
      reasoning: llmResponse.reasoning || []
    });
  } catch (error) {
    console.error('Search recommendations error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});