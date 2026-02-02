import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Exportiere Dokument in Format für andere App
 * POST /functions/v1/exportDocumentForApp
 * 
 * Body: {
 *   documentId: string,
 *   targetApp: string,
 *   exportFormat: 'json' | 'csv' | 'pdf' | 'custom'
 * }
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json();
    const { documentId, targetApp, exportFormat = 'json' } = payload;

    if (!documentId || !targetApp) {
      return Response.json({
        error: 'Missing required fields'
      }, { status: 400 });
    }

    // Validiere Zugriff
    const accessValidation = await validateAccess(documentId, user.email, base44);
    if (!accessValidation.success) {
      return Response.json({
        error: 'Access denied'
      }, { status: 403 });
    }

    // Dokument laden
    const doc = await base44.asServiceRole.entities.Document.get(documentId);
    if (!doc) {
      return Response.json({ error: 'Document not found' }, { status: 404 });
    }

    // Exportiere in Zielformat
    let exportedData;
    switch (exportFormat) {
      case 'json':
        exportedData = exportAsJSON(doc, targetApp);
        break;
      case 'csv':
        exportedData = exportAsCSV(doc, targetApp);
        break;
      case 'custom':
        exportedData = transformForTargetApp(doc, targetApp);
        break;
      default:
        exportedData = doc;
    }

    // Upload zu Supabase Storage
    const filename = `${documentId}_export_${targetApp}_${Date.now()}.${getFileExtension(exportFormat)}`;
    const path = `exports/${user.email}/${targetApp}/${filename}`;

    const { data: uploadData, error: uploadError } = await base44.asServiceRole.supabase.storage
      .from('documents')
      .upload(path, JSON.stringify(exportedData), {
        contentType: 'application/json',
        upsert: false
      });

    if (uploadError) throw uploadError;

    // Export-Eintrag loggen
    const { data: exportLog } = await base44.asServiceRole.supabase
      .from('document_exports')
      .insert([{
        document_id: documentId,
        user_email: user.email,
        target_app: targetApp,
        export_format: exportFormat,
        file_path: path,
        exported_at: new Date().toISOString()
      }])
      .select()
      .single();

    // Public URL
    const { data: { publicUrl } } = base44.asServiceRole.supabase.storage
      .from('documents')
      .getPublicUrl(path);

    return Response.json({
      success: true,
      exportId: exportLog?.id,
      fileUrl: publicUrl,
      downloadUrl: `${publicUrl}?download=true`,
      format: exportFormat,
      size: JSON.stringify(exportedData).length
    });

  } catch (error) {
    console.error('Export document error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});

function exportAsJSON(doc, targetApp) {
  return {
    documentId: doc.id,
    sourceApp: doc.source_app,
    targetApp,
    exportedAt: new Date().toISOString(),
    data: {
      name: doc.name,
      type: doc.document_type,
      content: doc,
      metadata: {
        createdBy: doc.created_by,
        createdAt: doc.created_at,
        tags: doc.tags
      }
    }
  };
}

function exportAsCSV(doc, targetApp) {
  const rows = [['Key', 'Value']];
  
  if (doc.result_data) {
    Object.entries(doc.result_data).forEach(([key, value]) => {
      rows.push([key, String(value)]);
    });
  }

  return rows.map(row => row.join(',')).join('\n');
}

function transformForTargetApp(doc, targetApp) {
  // Transformiere für spezifische Zielapp
  const transformers = {
    vermietify: (doc) => ({
      property_data: doc.input_data?.propertyData,
      analysis: doc.result_data,
      source: 'mietrendite_rechner'
    }),
    stb_connect: (doc) => ({
      tax_relevant_data: {
        rental_income: doc.result_data?.mietEinnahmen,
        expenses: doc.result_data?.ausgaben,
        netIncome: doc.result_data?.netto_cashflow
      },
      source: 'mietrendite_rechner'
    })
  };

  const transformer = transformers[targetApp];
  return transformer ? transformer(doc) : exportAsJSON(doc, targetApp);
}

function getFileExtension(format) {
  const extensions = {
    json: 'json',
    csv: 'csv',
    pdf: 'pdf',
    custom: 'json'
  };
  return extensions[format] || 'json';
}

async function validateAccess(documentId, userEmail, base44) {
  const doc = await base44.asServiceRole.entities.Document.get(documentId);
  if (!doc) return { success: false };

  // Owner oder shared
  return {
    success: doc.created_by === userEmail || 
      doc.shared_with?.includes(userEmail) ||
      doc.synced_to_apps?.length > 0
  };
}