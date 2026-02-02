import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

/**
 * Setup Supabase Tabellen für Cross-App Integration
 * Admin-only: POST /functions/v1/setupCrossAppTables
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 403 });
    }

    const supabase = base44.asServiceRole.supabase;

    // 1. Document Shares Tabelle
    await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS document_shares (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          document_id TEXT NOT NULL,
          source_app TEXT NOT NULL,
          source_user_email TEXT NOT NULL,
          target_app TEXT NOT NULL,
          target_user_email TEXT NOT NULL,
          access_level TEXT DEFAULT 'view' CHECK (access_level IN ('view', 'comment', 'edit')),
          shared_at TIMESTAMP DEFAULT now(),
          expires_at TIMESTAMP,
          status TEXT DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
          metadata JSONB,
          created_at TIMESTAMP DEFAULT now(),
          updated_at TIMESTAMP DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_document_shares_document_id ON document_shares(document_id);
        CREATE INDEX IF NOT EXISTS idx_document_shares_target_user ON document_shares(target_user_email);
        CREATE INDEX IF NOT EXISTS idx_document_shares_source_app ON document_shares(source_app);
        CREATE INDEX IF NOT EXISTS idx_document_shares_target_app ON document_shares(target_app);

        ALTER TABLE document_shares ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can view their shares" ON document_shares
          FOR SELECT USING (
            auth.jwt() ->> 'email' = source_user_email OR
            auth.jwt() ->> 'email' = target_user_email
          );

        CREATE POLICY "Users can create shares for their docs" ON document_shares
          FOR INSERT WITH CHECK (
            auth.jwt() ->> 'email' = source_user_email
          );

        CREATE POLICY "Users can revoke their shares" ON document_shares
          FOR UPDATE USING (
            auth.jwt() ->> 'email' = source_user_email
          );
      `
    });

    // 2. Document Syncs Tabelle
    await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS document_syncs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          document_id TEXT NOT NULL,
          source_app TEXT NOT NULL,
          target_app TEXT NOT NULL,
          user_email TEXT NOT NULL,
          sync_status TEXT DEFAULT 'pending' CHECK (sync_status IN ('pending', 'in_progress', 'completed', 'failed')),
          error_message TEXT,
          response_data JSONB,
          synced_at TIMESTAMP,
          completed_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT now(),
          updated_at TIMESTAMP DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_document_syncs_document_id ON document_syncs(document_id);
        CREATE INDEX IF NOT EXISTS idx_document_syncs_user_email ON document_syncs(user_email);
        CREATE INDEX IF NOT EXISTS idx_document_syncs_status ON document_syncs(sync_status);
        CREATE INDEX IF NOT EXISTS idx_document_syncs_apps ON document_syncs(source_app, target_app);

        ALTER TABLE document_syncs ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can view their syncs" ON document_syncs
          FOR SELECT USING (
            auth.jwt() ->> 'email' = user_email
          );
      `
    });

    // 3. Cross-App Activities Tabelle
    await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS cross_app_activities (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_email TEXT NOT NULL,
          activity_type TEXT NOT NULL,
          document_id TEXT,
          source_app TEXT NOT NULL,
          target_app TEXT,
          metadata JSONB,
          timestamp TIMESTAMP DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_activities_user_email ON cross_app_activities(user_email);
        CREATE INDEX IF NOT EXISTS idx_activities_document_id ON cross_app_activities(document_id);
        CREATE INDEX IF NOT EXISTS idx_activities_timestamp ON cross_app_activities(timestamp DESC);

        ALTER TABLE cross_app_activities ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can view their activities" ON cross_app_activities
          FOR SELECT USING (
            auth.jwt() ->> 'email' = user_email
          );
      `
    });

    // 4. Document Exports Tabelle
    await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS document_exports (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          document_id TEXT NOT NULL,
          user_email TEXT NOT NULL,
          target_app TEXT NOT NULL,
          export_format TEXT NOT NULL,
          file_path TEXT NOT NULL,
          file_size INTEGER,
          exported_at TIMESTAMP DEFAULT now(),
          created_at TIMESTAMP DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_exports_document_id ON document_exports(document_id);
        CREATE INDEX IF NOT EXISTS idx_exports_user_email ON document_exports(user_email);
        CREATE INDEX IF NOT EXISTS idx_exports_target_app ON document_exports(target_app);

        ALTER TABLE document_exports ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can view their exports" ON document_exports
          FOR SELECT USING (
            auth.jwt() ->> 'email' = user_email
          );
      `
    });

    // 5. Bulk Operations Log
    await supabase.rpc('execute_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS bulk_operations_log (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          operation_type TEXT NOT NULL,
          user_email TEXT NOT NULL,
          documents_count INTEGER,
          apps_count INTEGER,
          results JSONB,
          completed_at TIMESTAMP DEFAULT now()
        );

        CREATE INDEX IF NOT EXISTS idx_bulk_ops_user ON bulk_operations_log(user_email);
        CREATE INDEX IF NOT EXISTS idx_bulk_ops_type ON bulk_operations_log(operation_type);
      `
    });

    return Response.json({
      success: true,
      message: 'All tables created successfully',
      tables: [
        'document_shares',
        'document_syncs',
        'cross_app_activities',
        'document_exports',
        'bulk_operations_log'
      ]
    });

  } catch (error) {
    console.error('Setup tables error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});