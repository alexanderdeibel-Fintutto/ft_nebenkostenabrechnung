import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');

// Default Limits per Tier per App
const DEFAULT_LIMITS = {
  vermietify: {
    free: { objects: 1, units: 3, documents: 10, users: 1 },
    starter: { objects: 3, units: 15, documents: 100, users: 1 },
    basic: { objects: 10, units: 50, documents: -1, users: 2 },
    pro: { objects: 25, units: 150, documents: -1, users: 5 },
    business: { objects: -1, units: -1, documents: -1, users: -1 }
  },
  hausmeisterpro: {
    free: { objects: 5, tasks_per_month: 20, photos_per_month: 50, users: 1 },
    starter: { objects: 25, tasks_per_month: -1, photos_per_month: -1, users: 1 },
    pro: { objects: 100, tasks_per_month: -1, photos_per_month: -1, users: 5 }
  },
  mieterportal: {
    free: { ai_queries: 0, documents: 5 },
    plus: { ai_queries: -1, documents: -1 }
  },
  mietrecht: {
    free: { queries_per_day: 5 },
    premium: { queries_per_day: -1 }
  }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    const { action, appId, limitKey, currentCount } = await req.json();

    // Supabase Client erstellen
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Action Router
    switch (action) {
      case 'getUserAppAccess': {
        if (!user) {
          return Response.json({
            success: true,
            has_access: true,
            access_type: 'free_tier',
            limits: DEFAULT_LIMITS[appId]?.free || {},
            org_id: null
          });
        }

        // Prüfe ob User eigene Subscription hat
        const userTier = user.selected_plan || 'free';
        const limits = DEFAULT_LIMITS[appId]?.[userTier] || DEFAULT_LIMITS[appId]?.free || {};

        return Response.json({
          success: true,
          has_access: true,
          access_type: userTier === 'free' ? 'free_tier' : 'own_subscription',
          limits,
          org_id: null,
          tier: userTier
        });
      }

      case 'checkLimit': {
        const userTier = user?.selected_plan || 'free';
        const limits = DEFAULT_LIMITS[appId]?.[userTier] || DEFAULT_LIMITS[appId]?.free || {};
        const limit = limits[limitKey];

        if (limit === undefined) {
          return Response.json({
            success: true,
            allowed: true,
            remaining: Infinity,
            limit: -1
          });
        }

        if (limit === -1) {
          return Response.json({
            success: true,
            allowed: true,
            remaining: Infinity,
            limit: -1
          });
        }

        const remaining = Math.max(0, limit - (currentCount || 0));

        return Response.json({
          success: true,
          allowed: currentCount < limit,
          remaining,
          limit
        });
      }

      default:
        return Response.json({ 
          success: true,
          message: 'Supabase service ready',
          url: supabaseUrl 
        });
    }
  } catch (error) {
    console.error('Supabase function error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});