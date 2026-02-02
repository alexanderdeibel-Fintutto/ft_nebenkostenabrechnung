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

    const { user_email, reason = 'payment_failed' } = await req.json();
    const targetEmail = user_email || user.email;

    // Check if should be suspended
    const { data: sub } = await supabase
      .from('premium_purchases')
      .select('*')
      .eq('user_email', targetEmail)
      .eq('status', 'failed')
      .limit(1);

    if (!sub || sub.length === 0) {
      return Response.json({ error: 'No failed subscription found' }, { status: 404 });
    }

    const failedSub = sub[0];
    const daysSinceFailed = Math.floor(
      (new Date() - new Date(failedSub.updated_date)) / (1000 * 60 * 60 * 24)
    );

    // Suspend after 7 days
    if (daysSinceFailed >= 7) {
      // Revoke premium access
      await supabase
        .from('premium_purchases')
        .update({ status: 'suspended' })
        .eq('user_email', targetEmail);

      // Send suspension email
      await base44.integrations.Core.SendEmail({
        to: targetEmail,
        subject: '🛑 Dein Premium-Zugang wurde deaktiviert',
        body: `Dein Premium-Abonnement wurde wegen ausstehender Zahlung deaktiviert.\n\nUm wieder Zugang zu erhalten, bitte update deine Zahlungsmethode und kontaktiere uns.\n\nSupport: support@nk-abrechnung.de`
      });

      return Response.json({
        success: true,
        action: 'suspended',
        user_email: targetEmail,
        reason: 'payment_failed_7_days'
      });
    }

    return Response.json({
      suspended: false,
      days_until_suspension: Math.max(0, 7 - daysSinceFailed)
    });
  } catch (error) {
    console.error('Account suspension error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});