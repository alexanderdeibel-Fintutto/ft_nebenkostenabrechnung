import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { loadAllMyDocuments, archiveCalculation } from '../services/documents';
import { toast } from 'sonner';

export default function useDocuments() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  async function loadDocuments() {
    setLoading(true);
    setError(null);
    
    const result = await loadAllMyDocuments();
    
    if (result.success) {
      setDocuments(result.documents);
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  }

  async function deleteDocument(documentId) {
    const result = await archiveCalculation(documentId);
    
    if (result.success) {
      setDocuments(prev => prev.filter(doc => doc.id !== documentId));
      toast.success('Dokument gelöscht');
      return { success: true };
    } else {
      toast.error('Fehler beim Löschen');
      return { success: false, error: result.error };
    }
  }

  async function shareDocument(docId, email) {
    try {
      const { data, error } = await supabase
        .from('user_documents')
        .update({ shared_with: email, shared_at: new Date().toISOString() })
        .eq('id', docId);
      
      if (error) throw error;
      
      toast.success('Dokument geteilt');
      loadDocuments();
      return { success: true };
    } catch (err) {
      console.error('Error sharing document:', err);
      toast.error('Fehler beim Teilen');
      return { success: false, error: err.message };
    }
  }

  return {
    documents,
    loading,
    error,
    refresh: loadDocuments,
    archiveDocument: deleteDocument,
    shareDocument
  };
}