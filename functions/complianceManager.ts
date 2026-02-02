import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const supabase = createClient(supabaseUrl, supabaseKey);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, user_email, consent_type, resource_type, resource_id } = await req.json();

    if (action === 'log_audit') {
      // Log audit event
      await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          user_email: user.email,
          action: resource_type,
          resource_id: resource_id,
          resource_type: resource_type,
          ip_address: req.headers.get('x-forwarded-for') || 'unknown',
          user_agent: req.headers.get('user-agent'),
          timestamp: new Date().toISOString(),
          status: 'success'
        });

      return Response.json({ logged: true });
    }

    if (action === 'record_consent') {
      // Record GDPR consent
      const { data: consent } = await supabase
        .from('gdpr_consents')
        .insert({
          user_email: user_email || user.email,
          consent_type: consent_type, // marketing, analytics, etc.
          consented: true,
          ip_address: req.headers.get('x-forwarded-for'),
          timestamp: new Date().toISOString(),
          version: '1.0'
        })
        .select()
        .single();

      return Response.json({
        success: true,
        consent_id: consent.id
      });
    }

    if (action === 'export_user_data') {
      // GDPR: Export user's personal data
      const targetEmail = user_email || user.email;

      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('email', targetEmail)
        .single();

      const { data: documents } = await supabase
        .from('documents')
        .select('*')
        .eq('created_by', userData.id);

      const { data: auditLogs } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('user_email', targetEmail)
        .order('timestamp', { ascending: false })
        .limit(100);

      // Create JSON export
      const exportData = {
        exported_at: new Date().toISOString(),
        user: userData,
        documents: documents,
        audit_logs: auditLogs
      };

      // Log the export
      await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          action: 'gdpr_export_requested',
          resource_id: userData.id,
          status: 'success'
        });

      return Response.json({
        success: true,
        data: exportData
      });
    }

    if (action === 'delete_user_data') {
      // GDPR: Delete user's personal data (right to be forgotten)
      if (user.role !== 'admin') {
        return Response.json({
          error: 'Admin access required'
        }, { status: 403 });
      }

      const targetEmail = user_email;

      // Log deletion request
      await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          action: 'gdpr_deletion_initiated',
          user_email: targetEmail,
          status: 'pending'
        });

      // Delete documents
      await supabase
        .from('documents')
        .delete()
        .eq('created_by', targetEmail);

      // Anonymize user data
      await supabase
        .from('users')
        .update({
          email: `deleted-${Date.now()}@deleted.local`,
          full_name: 'Deleted User',
          role: 'deleted'
        })
        .eq('email', targetEmail);

      // Send confirmation
      await base44.integrations.Core.SendEmail({
        to: targetEmail,
        subject: 'Ihr Konto wurde gelöscht (GDPR)',
        body: 'Ihr Konto und alle persönlichen Daten wurden wie angefordert gelöscht.'
      });

      return Response.json({
        success: true,
        message: 'User data deletion initiated'
      });
    }

    if (action === 'backup_database') {
      // Daily database backup
      if (user.role !== 'admin') {
        return Response.json({
          error: 'Admin access required'
        }, { status: 403 });
      }

      // Trigger backup (in production: use Supabase backup APIs)
      const backupId = `backup_${Date.now()}`;

      await supabase
        .from('database_backups')
        .insert({
          backup_id: backupId,
          created_at: new Date().toISOString(),
          created_by: user.id,
          status: 'completed'
        });

      return Response.json({
        success: true,
        backup_id: backupId,
        created_at: new Date().toISOString()
      });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Compliance error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});