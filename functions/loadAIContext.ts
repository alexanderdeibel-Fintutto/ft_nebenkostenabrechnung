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

    // App-Kontext laden
    const { data: appContext, error: appError } = await supabase
      .from('v_ai_app_context')
      .select('*')
      .eq('app_id', APP_ID)
      .single();

    if (appError) {
      console.error('App context error:', appError);
    }

    // Personas laden
    const { data: personas, error: personasError } = await supabase
      .from('v_ai_persona_context')
      .select('*');

    if (personasError) {
      console.error('Personas error:', personasError);
    }

    // System Prompts laden
    const { data: prompts, error: promptsError } = await supabase
      .from('v_ai_system_prompts')
      .select('*');

    if (promptsError) {
      console.error('Prompts error:', promptsError);
    }

    return Response.json({
      success: true,
      appContext: appContext || null,
      personas: personas || [],
      systemPrompts: prompts || [],
      loadedAt: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});