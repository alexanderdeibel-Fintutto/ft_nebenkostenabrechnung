import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Batch AI Processing
 * Verarbeitet mehrere AI-Anfragen gleichzeitig
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      requests,     // Array von AI-Requests
      sequential    // Optional: sequentiell statt parallel
    } = await req.json();

    if (!Array.isArray(requests) || requests.length === 0) {
      return Response.json({ 
        success: false, 
        error: 'Requests array erforderlich' 
      }, { status: 400 });
    }

    if (requests.length > 50) {
      return Response.json({ 
        success: false, 
        error: 'Maximum 50 Requests pro Batch' 
      }, { status: 400 });
    }

    const results = [];
    const startTime = Date.now();

    if (sequential) {
      // Sequentielle Verarbeitung
      for (const request of requests) {
        try {
          const response = await base44.functions.invoke('aiCoreService', {
            ...request,
            userId: user.email
          });
          
          results.push({
            success: response.data?.success || false,
            data: response.data,
            request_id: request.id || results.length
          });
        } catch (error) {
          results.push({
            success: false,
            error: error.message,
            request_id: request.id || results.length
          });
        }
      }
    } else {
      // Parallele Verarbeitung
      const promises = requests.map(async (request) => {
        try {
          const response = await base44.functions.invoke('aiCoreService', {
            ...request,
            userId: user.email
          });
          
          return {
            success: response.data?.success || false,
            data: response.data,
            request_id: request.id
          };
        } catch (error) {
          return {
            success: false,
            error: error.message,
            request_id: request.id
          };
        }
      });

      const settled = await Promise.allSettled(promises);
      results.push(...settled.map(r => r.status === 'fulfilled' ? r.value : { success: false, error: r.reason }));
    }

    const totalTime = Date.now() - startTime;
    const successful = results.filter(r => r.success).length;
    const failed = results.length - successful;

    return Response.json({
      success: true,
      results,
      summary: {
        total: results.length,
        successful,
        failed,
        total_time_ms: totalTime,
        avg_time_ms: Math.round(totalTime / results.length)
      }
    });

  } catch (error) {
    console.error('Batch processing error:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});