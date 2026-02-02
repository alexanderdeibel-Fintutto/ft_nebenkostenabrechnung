import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Advanced document search with full-text search and filters
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      queryText = '',
      filters = {},
      sortBy = 'updated_date',
      sortOrder = 'desc',
      limit = 50,
      offset = 0
    } = await req.json();

    // Build query filter
    const query = {};

    // Full-text search on name and notes
    if (queryText) {
      query.$or = [
        { name: { $regex: queryText, $options: 'i' } },
        { notes: { $regex: queryText, $options: 'i' } },
        { tags: { $in: [queryText] } }
      ];
    }

    // Apply filters
    if (filters.document_types?.length) {
      query.document_type = { $in: filters.document_types };
    }

    if (filters.tags?.length) {
      query.tags = { $in: filters.tags };
    }

    if (filters.date_from || filters.date_to) {
      query.date = {};
      if (filters.date_from) {
        query.date.$gte = filters.date_from;
      }
      if (filters.date_to) {
        query.date.$lte = filters.date_to;
      }
    }

    if (filters.is_archived !== undefined) {
      query.archived = filters.is_archived;
    }

    if (filters.is_favorite !== undefined) {
      query.is_favorite = filters.is_favorite;
    }

    if (filters.file_size_range) {
      query.file_size = {};
      if (filters.file_size_range.min) {
        query.file_size.$gte = filters.file_size_range.min;
      }
      if (filters.file_size_range.max) {
        query.file_size.$lte = filters.file_size_range.max;
      }
    }

    // Execute search
    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const results = await base44.asServiceRole.entities.Document.filter(
      query,
      `${sortOrder === 'desc' ? '-' : ''}${sortBy}`,
      limit
    );

    const totalCount = results?.length || 0;

    // Enrich results with security info
    const enrichedResults = await Promise.all(
      (results || []).map(async (doc) => {
        try {
          const securityInfo = await base44.asServiceRole.entities.DocumentSecurity.filter({
            document_id: doc.id
          });
          
          return {
            ...doc,
            security: securityInfo?.[0] || null
          };
        } catch {
          return doc;
        }
      })
    );

    // Log search action
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'document_search',
      actor_email: user.email,
      actor_role: user.role,
      resource_type: 'document',
      resource_id: 'bulk_search',
      action: 'search',
      status: 'success',
      metadata: {
        queryText,
        filterCount: Object.keys(filters).length,
        resultsCount: totalCount
      }
    });

    return Response.json({
      success: true,
      results: enrichedResults,
      total: totalCount,
      offset,
      limit
    });
  } catch (error) {
    console.error('Search error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});