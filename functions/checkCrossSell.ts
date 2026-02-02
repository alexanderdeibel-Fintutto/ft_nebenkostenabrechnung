import { createClient } from 'npm:@supabase/supabase-js@2.39.0';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const APP_ID = 'ft_calc_nebenkostenabrechnung';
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

    const { userMessage } = await req.json();

    if (!userMessage) {
      return Response.json({ success: true, recommendation: null });
    }

    const messageLower = userMessage.toLowerCase();

    // Cross-Sell Triggers laden
    const { data: triggers, error } = await supabase
      .from('ai_cross_sell_triggers')
      .select('*')
      .eq('from_app_id', APP_ID)
      .eq('is_active', true)
      .order('priority', { ascending: false });

    if (error) {
      console.error('Triggers error:', error);
      return Response.json({ success: true, recommendation: null });
    }

    if (!triggers || triggers.length === 0) {
      return Response.json({ success: true, recommendation: null });
    }

    // Keywords checken
    for (const trigger of triggers) {
      const keywords = trigger.trigger_keywords || [];
      const hasMatch = keywords.some(kw => messageLower.includes(kw.toLowerCase()));

      if (hasMatch) {
        return Response.json({
          success: true,
          recommendation: {
            toApp: trigger.to_app_id,
            appName: trigger.to_app_name,
            message: trigger.message_template,
            priority: trigger.priority
          }
        });
      }
    }

    return Response.json({ success: true, recommendation: null });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});