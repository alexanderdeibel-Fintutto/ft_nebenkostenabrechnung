/**
 * Supabase Tables Setup für Cross-App Document Sync
 * EINMALIG ausführen um die benötigten Tabellen anzulegen
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Nur Admins dürfen Schema-Änderungen machen
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_KEY');

    if (!supabaseUrl || !supabaseKey) {
      return Response.json({ error: 'Supabase credentials not configured' }, { status: 500 });
    }

    const setupScript = `
-- Zentrale Dokument-Tabelle für ALLE generierten Dokumente
CREATE TABLE IF NOT EXISTS user_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    source_app TEXT NOT NULL,
    source_type TEXT NOT NULL,
    document_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    input_data JSONB NOT NULL,
    result_data JSONB,
    pdf_url TEXT,
    excel_url TEXT,
    synced_to_apps TEXT[] DEFAULT '{}',
    sync_metadata JSONB DEFAULT '{}',
    property_id UUID,
    unit_id UUID,
    is_premium BOOLEAN DEFAULT false,
    purchase_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    expires_at TIMESTAMPTZ,
    status TEXT DEFAULT 'active'
);

-- App-spezifische Dokument-Zuordnungen
CREATE TABLE IF NOT EXISTS app_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id),
    source_document_id UUID REFERENCES user_documents(id),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    folder TEXT,
    property_id UUID,
    file_url TEXT,
    file_type TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    status TEXT DEFAULT 'active'
);

-- Indizes für schnelle Abfragen
CREATE INDEX IF NOT EXISTS idx_user_documents_user ON user_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_source ON user_documents(source_app);
CREATE INDEX IF NOT EXISTS idx_user_documents_type ON user_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_user_documents_synced ON user_documents USING GIN(synced_to_apps);

CREATE INDEX IF NOT EXISTS idx_app_documents_app ON app_documents(app_id);
CREATE INDEX IF NOT EXISTS idx_app_documents_user ON app_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_app_documents_source ON app_documents(source_document_id);

-- RLS Policies für user_documents
ALTER TABLE user_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own documents" ON user_documents;
CREATE POLICY "Users can view own documents"
ON user_documents FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create documents" ON user_documents;
CREATE POLICY "Users can create documents"
ON user_documents FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users can update own documents" ON user_documents;
CREATE POLICY "Users can update own documents"
ON user_documents FOR UPDATE
USING (auth.uid() = user_id);

-- RLS Policies für app_documents
ALTER TABLE app_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own app documents" ON app_documents;
CREATE POLICY "Users can view own app documents"
ON app_documents FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create app documents" ON app_documents;
CREATE POLICY "Users can create app documents"
ON app_documents FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own app documents" ON app_documents;
CREATE POLICY "Users can update own app documents"
ON app_documents FOR UPDATE
USING (auth.uid() = user_id);

-- Storage Bucket für Dokumente
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy
DROP POLICY IF EXISTS "Users can upload own documents" ON storage.objects;
CREATE POLICY "Users can upload own documents"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can view own documents" ON storage.objects;
CREATE POLICY "Users can view own documents"
ON storage.objects FOR SELECT
USING (bucket_id = 'documents');
`;

    // SQL Script ausführen
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey
      },
      body: JSON.stringify({ query: setupScript })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`SQL execution failed: ${errorText}`);
    }

    return Response.json({
      success: true,
      message: 'Supabase tables and policies created successfully',
      tables: ['user_documents', 'app_documents'],
      storage: ['documents bucket']
    });

  } catch (error) {
    console.error('Setup error:', error);
    return Response.json({ 
      error: error.message,
      note: 'You may need to run these SQL commands manually in Supabase SQL Editor'
    }, { status: 500 });
  }
});