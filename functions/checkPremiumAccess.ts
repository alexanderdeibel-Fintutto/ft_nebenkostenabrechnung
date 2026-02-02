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

    const { feature } = await req.json();

    // Check if user has active premium subscription
    const { data: subscription, error: subError } = await supabase
      .from('premium_purchases')
      .select('*')
      .eq('user_email', user.email)
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .order('expires_at', { ascending: false })
      .limit(1);

    if (subError) throw subError;

    const isPremium = subscription && subscription.length > 0;

    // Define which features require premium
    const premiumFeatures = [
      'multi_property',
      'bulk_contract_import',
      'ai_cost_allocation',
      'custom_cost_types',
      'meter_auto_import',
      'correction_mode',
      'detailed_analytics',
      'batch_operations',
      'vermietify_sync',
      'api_access'
    ];

    const featureRequiresPremium = feature && premiumFeatures.includes(feature);

    // Check usage limits (free plan)
    if (!isPremium && featureRequiresPremium) {
      // Track usage
      const { data: usage } = await supabase
        .from('usage_tracking')
        .select('*')
        .eq('user_email', user.email)
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      const statements_this_month = usage?.length || 0;
      const free_limit = 10;

      return Response.json({
        has_access: statements_this_month < free_limit,
        is_premium: false,
        usage: {
          statements_this_month,
          limit: free_limit,
          remaining: Math.max(0, free_limit - statements_this_month)
        },
        feature: feature,
        reason: statements_this_month >= free_limit ? 'limit_reached' : 'premium_required'
      });
    }

    return Response.json({
      has_access: isPremium || !featureRequiresPremium,
      is_premium: isPremium,
      feature: feature,
      subscription: isPremium ? {
        tier: subscription[0].tier,
        expires_at: subscription[0].expires_at
      } : null
    });
  } catch (error) {
    console.error('Premium check error:', error);
    return Response.json({
      error: error.message
    }, { status: 500 });
  }
});