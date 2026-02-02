import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Advanced search with AI recommendations
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      query,
      filters = {},
      sortBy = 'updated_date',
      sortOrder = 'desc',
      limit = 50,
      offset = 0,
      includeAIRecommendations = false
    } = await req.json();

    if (!query?.trim()) {
      return Response.json({ error: 'Query required' }, { status: 400 });
    }

    // Build filter object
    const searchFilter = {
      ...filters,
      created_by: user.email
    };

    // Handle date filters
    if (filters.dateFrom || filters.dateTo) {
      searchFilter.created_date = {};
      if (filters.dateFrom) {
        searchFilter.created_date['$gte'] = new Date(filters.dateFrom).toISOString();
      }
      if (filters.dateTo) {
        searchFilter.created_date['$lte'] = new Date(filters.dateTo).toISOString();
      }
    }

    // Execute search
    let results = await base44.entities.Document.filter(
      searchFilter,
      `${sortOrder === 'desc' ? '-' : ''}${sortBy}`,
      limit + 1,
      offset
    );

    // Filter by query text (name, notes, document_type)
    if (query && query.trim()) {
      const queryLower = query.toLowerCase();
      results = results.filter(doc =>
        (doc.name?.toLowerCase().includes(queryLower) ||
         doc.notes?.toLowerCase().includes(queryLower) ||
         doc.document_type?.toLowerCase().includes(queryLower) ||
         doc.tags?.some(t => t.toLowerCase().includes(queryLower)))
      );
    }

    const hasMore = results.length > limit;
    const documents = results.slice(0, limit);

    // Get AI recommendations if requested
    let aiRecommendations = null;
    if (includeAIRecommendations && documents.length > 0) {
      try {
        const docsContext = documents.slice(0, 5).map(d => `${d.name} (${d.document_type})`).join(', ');
        
        const llmResponse = await base44.integrations.Core.InvokeLLM({
          prompt: `User searched for: "${query}"
          
Found documents: ${docsContext}

Provide:
1. Whether the search results are relevant (yes/no)
2. Suggested alternative search terms
3. Suggested filters to refine results
4. Document organization recommendations

Return as JSON.`,
          response_json_schema: {
            type: 'object',
            properties: {
              relevant: { type: 'boolean' },
              alternativeTerms: { type: 'array', items: { type: 'string' } },
              suggestedFilters: {
                type: 'array',
                items: { type: 'string' }
              },
              organizationTips: {
                type: 'array',
                items: { type: 'string' }
              }
            }
          }
        });

        aiRecommendations = llmResponse;
      } catch (error) {
        console.error('Failed to get AI recommendations:', error);
      }
    }

    // Log search activity
    try {
      await base44.asServiceRole.entities.AuditLog.create({
        entity_type: 'document',
        action: 'search',
        actor_email: user.email,
        actor_name: user.full_name,
        resource_id: 'search',
        resource_name: `Search: ${query}`,
        resource_type: 'search',
        status: 'success',
        metadata: {
          query,
          filters,
          results_count: documents.length,
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to log search:', error);
    }

    return Response.json({
      success: true,
      documents,
      total: documents.length,
      hasMore,
      query,
      filters,
      aiRecommendations
    });
  } catch (error) {
    console.error('Search error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});