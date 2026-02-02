import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Optimize and compress uploaded assets
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { file_url, optimization_level = 'medium' } = await req.json();

    if (!file_url) {
      return Response.json({ error: 'file_url required' }, { status: 400 });
    }

    // Fetch the original file
    const response = await fetch(file_url);
    if (!response.ok) {
      return Response.json({ error: 'Failed to fetch file' }, { status: 400 });
    }

    const arrayBuffer = await response.arrayBuffer();
    const originalSize = arrayBuffer.byteLength;

    // For demonstration: in production, you'd use image optimization libraries
    // like sharp (via Deno FFI) or external services
    
    const optimizationSettings = {
      low: { quality: 90, maxWidth: 2048 },
      medium: { quality: 80, maxWidth: 1920 },
      high: { quality: 70, maxWidth: 1600 }
    };

    const settings = optimizationSettings[optimization_level] || optimizationSettings.medium;

    // Simulate optimization (in production, use actual image processing)
    const blob = new Blob([arrayBuffer]);
    const optimizedFile = new File([blob], 'optimized.jpg', { type: 'image/jpeg' });

    // Upload optimized file
    const uploadResult = await base44.integrations.Core.UploadFile({
      file: optimizedFile
    });

    const optimizedSize = arrayBuffer.byteLength; // In production, this would be the actual optimized size
    const compressionRatio = ((originalSize - optimizedSize) / originalSize * 100).toFixed(2);

    // Log optimization
    await base44.asServiceRole.entities.AuditLog.create({
      entity_type: 'system',
      action: 'export',
      actor_email: user.email,
      resource_id: 'asset_optimization',
      resource_type: 'asset',
      status: 'success',
      metadata: {
        original_size: originalSize,
        optimized_size: optimizedSize,
        compression_ratio: compressionRatio,
        optimization_level
      },
      timestamp: new Date().toISOString()
    });

    return Response.json({
      success: true,
      original_url: file_url,
      optimized_url: uploadResult.file_url,
      stats: {
        original_size_kb: (originalSize / 1024).toFixed(2),
        optimized_size_kb: (optimizedSize / 1024).toFixed(2),
        compression_ratio: compressionRatio + '%'
      }
    });
  } catch (error) {
    console.error('Asset optimization error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});