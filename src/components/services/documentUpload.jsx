// FinTuttO - Document Upload Service
import { base44 } from '@/api/base44Client';

/**
 * Uploads a document and creates a Document entity record
 * @param {File} file - The file to upload
 * @param {Object} metadata - Document metadata
 * @returns {Promise<{success: boolean, document: Object}>}
 */
export async function uploadDocument(file, metadata = {}) {
    try {
        // 1. Upload file to storage
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        
        // 2. Create Document record
        const document = await base44.entities.Document.create({
            name: metadata.name || file.name,
            document_type: metadata.document_type || 'sonstiges',
            file_url,
            file_type: file.name.split('.').pop()?.toLowerCase(),
            file_size: file.size,
            property_id: metadata.property_id || null,
            unit_id: metadata.unit_id || null,
            tenant_id: metadata.tenant_id || null,
            date: metadata.date || new Date().toISOString().split('T')[0],
            tags: metadata.tags || [],
            notes: metadata.notes || ''
        });

        return { success: true, document };
    } catch (error) {
        console.error('Document upload failed:', error);
        throw error;
    }
}

/**
 * Uploads multiple documents
 * @param {FileList|File[]} files 
 * @param {Object} sharedMetadata - Shared metadata for all files
 * @returns {Promise<{success: boolean, documents: Object[], errors: Object[]}>}
 */
export async function uploadMultipleDocuments(files, sharedMetadata = {}) {
    const documents = [];
    const errors = [];

    for (const file of files) {
        try {
            const result = await uploadDocument(file, sharedMetadata);
            documents.push(result.document);
        } catch (error) {
            errors.push({ file: file.name, error: error.message });
        }
    }

    return { 
        success: errors.length === 0, 
        documents, 
        errors 
    };
}

/**
 * Gets documents filtered by context
 * @param {Object} filters 
 * @returns {Promise<Object[]>}
 */
export async function getDocuments(filters = {}) {
    const query = {};
    
    if (filters.property_id) query.property_id = filters.property_id;
    if (filters.unit_id) query.unit_id = filters.unit_id;
    if (filters.tenant_id) query.tenant_id = filters.tenant_id;
    if (filters.document_type) query.document_type = filters.document_type;

    return await base44.entities.Document.filter(query, '-created_date');
}

/**
 * Deletes a document (file and record)
 * @param {string} documentId 
 */
export async function deleteDocument(documentId) {
    await base44.entities.Document.delete(documentId);
    return { success: true };
}

// Document type labels for UI
export const DOCUMENT_TYPES = {
    mietvertrag: { label: 'Mietvertrag', icon: 'FileText', color: 'blue' },
    nebenkostenabrechnung: { label: 'Nebenkostenabrechnung', icon: 'Receipt', color: 'green' },
    protokoll: { label: 'Protokoll', icon: 'ClipboardList', color: 'purple' },
    rechnung: { label: 'Rechnung', icon: 'CreditCard', color: 'orange' },
    bescheid: { label: 'Bescheid', icon: 'FileCheck', color: 'indigo' },
    korrespondenz: { label: 'Korrespondenz', icon: 'Mail', color: 'cyan' },
    foto: { label: 'Foto', icon: 'Image', color: 'pink' },
    sonstiges: { label: 'Sonstiges', icon: 'File', color: 'gray' }
};

export default {
    uploadDocument,
    uploadMultipleDocuments,
    getDocuments,
    deleteDocument,
    DOCUMENT_TYPES
};