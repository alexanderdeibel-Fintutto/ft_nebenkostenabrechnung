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

    const { days = 14 } = await req.json();

    // Check if already has trial or premium
    const { data: existingTrial } = await supabase
      .from('trial_period')
      .select('*')
      .eq('user_email', user.email)
      .eq('is_active', true)
      .limit(1);

    if (existingTrial && existingTrial.length > 0) {
      return Response.json({
        error: 'Trial already active',
        trial: existingTrial[0]
      }, { status: 400 });
    }

    // Check if already premium
    const { data: premium } = await supabase
      .from('premium_purchases')
      .select('*')
      .eq('user_email', user.email)
      .eq('status', 'active')
      .limit(1);

    if (premium && premium.length > 0) {
      return Response.json({
        error: 'Already has premium',
        is_premium: true
      }, { status: 400 });
    }

    // Create trial
    const trialStart = new Date();
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + days);

    const { data: trial, error } = await supabase
      .from('trial_period')
      .insert([{
        user_email: user.email,
        trial_start: trialStart.toISOString(),
        trial_end: trialEnd.toISOString(),
        trial_days: days,
        is_active: true
      }])
      .select();

    if (error) throw error;

    // Send welcome email
    await base44.integrations.Core.SendEmail({
      to: user.email,
      subject: '🎁 Deine 14-Tage Premium Trial startet jetzt!',
      body: `Hallo ${user.full_name},\n\nDu hast Zugriff auf alle Premium-Features für 14 Tage kostenlos!\n\nVerfügbare Features:\n✅ Unbegrenzte Abrechnungen\n✅ AI Cost Allocation\n✅ Vermietify Sync\n✅ REST API\n\nStarte jetzt: NK-Abrechnung > Dashboard\n\nEs fallen keine Gebühren an, solange du nicht upgrade-st.\n\nFinTuttO Team`
    });

    return Response.json({
      success: true,
      trial: trial[0],
      days_remaining: days
    });
  } catch (error) {
    console.error('Trial setup error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});