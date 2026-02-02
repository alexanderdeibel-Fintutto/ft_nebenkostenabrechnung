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

    const {
      feature,
      action,
      resource_id,
      count = 1,
      metadata = {}
    } = await req.json();

    if (!feature || !action) {
      return Response.json({ error: 'feature and action required' }, { status: 400 });
    }

    // Premium-Features sind kostenpflichtig
    const premiumFeatures = {
      'statements_created': { free_limit: 10, cost_per_month: 0 },
      'custom_cost_types': { free_limit: 5, cost_per_month: 0 },
      'api_calls': { free_limit: 100, cost_per_day: 0 },
      'batch_operations': { free_limit: 5, cost_per_month: 0 },
      'analytics_export': { free_limit: 2, cost_per_month: 0 },
      'vermietify_sync': { free_limit: 0, requires_premium: true }
    };

    // Track usage
    const { data, error } = await supabase
      .from('usage_tracking')
      .insert([{
        user_email: user.email,
        feature: feature,
        action: action,
        resource_id: resource_id,
        count: count,
        ip_address: req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip'),
        user_agent: req.headers.get('user-agent'),
        metadata: metadata,
        status: 'success'
      }])
      .select();

    if (error) throw error;

    // Check if limit exceeded (for free users)
    const isPremium = await checkPremiumStatus(user.email);
    
    if (!isPremium && premiumFeatures[feature]) {
      const limit = premiumFeatures[feature].free_limit;
      
      // Count usage this month
      const monthStart = new Date();
      monthStart.setDate(1);
      
      const { data: monthlyUsage } = await supabase
        .from('usage_tracking')
        .select('count')
        .eq('user_email', user.email)
        .eq('feature', feature)
        .gte('created_at', monthStart.toISOString());

      const totalUsage = monthlyUsage?.reduce((sum, u) => sum + (u.count || 1), 0) || 0;

      if (totalUsage > limit) {
        return Response.json({
          tracked: true,
          limit_exceeded: true,
          feature: feature,
          usage: totalUsage,
          limit: limit,
          reason: 'free_tier_limit'
        });
      }
    }

    return Response.json({
      tracked: true,
      limit_exceeded: false,
      feature: feature,
      usage_id: data?.[0]?.id
    });
  } catch (error) {
    console.error('Usage tracking error:', error);
    return Response.json({
      error: error.message,
      tracked: false
    }, { status: 500 });
  }
});

async function checkPremiumStatus(email) {
  try {
    const { data } = await supabase
      .from('premium_purchases')
      .select('*')
      .eq('user_email', email)
      .eq('status', 'active')
      .gt('expires_at', new Date().toISOString())
      .limit(1);

    return data && data.length > 0;
  } catch {
    return false;
  }
}