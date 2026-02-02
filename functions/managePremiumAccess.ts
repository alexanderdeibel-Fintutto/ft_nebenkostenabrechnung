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

    const { action, user_email, tier = 'premium', expires_in_days = 30 } = await req.json();

    if (!action) {
      return Response.json({ error: 'action required' }, { status: 400 });
    }

    const targetEmail = user_email || user.email;

    switch (action) {
      case 'upgrade': {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + expires_in_days);

        const { data, error } = await supabase
          .from('premium_purchases')
          .insert([{
            user_email: targetEmail,
            tier: tier,
            purchased_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString(),
            status: 'active',
            payment_method: 'stripe'
          }])
          .select();

        if (error) throw error;

        // Send welcome email
        await base44.integrations.Core.SendEmail({
          to: targetEmail,
          subject: '✨ Willkommen in Premium! NK-Abrechnung',
          body: `Hallo,\n\nDein Premium-Upgrade ist aktiviert! Du hast jetzt Zugriff auf:\n\n✅ Unbegrenzte Abrechnungen\n✅ AI Cost Allocation\n✅ Vermietify Sync\n✅ REST API Access\n✅ Batch Operations\n✅ Erweiterte Analytics\n\nViel Erfolg mit deinen Abrechnungen!\n\nFinTuttO Team`
        });

        return Response.json({
          success: true,
          action: 'upgrade',
          user_email: targetEmail,
          tier: tier,
          expires_at: expiresAt.toISOString()
        });
      }

      case 'downgrade': {
        const { error } = await supabase
          .from('premium_purchases')
          .update({ status: 'cancelled' })
          .eq('user_email', targetEmail)
          .eq('status', 'active');

        if (error) throw error;

        return Response.json({
          success: true,
          action: 'downgrade',
          user_email: targetEmail
        });
      }

      case 'check': {
        const { data, error } = await supabase
          .from('premium_purchases')
          .select('*')
          .eq('user_email', targetEmail)
          .eq('status', 'active')
          .gt('expires_at', new Date().toISOString())
          .order('expires_at', { ascending: false })
          .limit(1);

        if (error) throw error;

        const isPremium = data && data.length > 0;
        const subscription = isPremium ? data[0] : null;

        return Response.json({
          user_email: targetEmail,
          is_premium: isPremium,
          subscription: subscription ? {
            tier: subscription.tier,
            expires_at: subscription.expires_at,
            days_remaining: subscription.expires_at ? 
              Math.ceil((new Date(subscription.expires_at) - new Date()) / (1000 * 60 * 60 * 24)) : 
              null
          } : null
        });
      }

      case 'extend': {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + expires_in_days);

        const { error } = await supabase
          .from('premium_purchases')
          .update({ expires_at: expiresAt.toISOString() })
          .eq('user_email', targetEmail)
          .eq('status', 'active');

        if (error) throw error;

        return Response.json({
          success: true,
          action: 'extend',
          user_email: targetEmail,
          new_expires_at: expiresAt.toISOString()
        });
      }

      default:
        return Response.json({ error: 'Unknown action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Premium access error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});