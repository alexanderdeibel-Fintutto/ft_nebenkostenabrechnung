import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const supabaseUrl = 'https://aaefocdqgdgexkcrjhks.supabase.co';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_KEY');

Deno.serve(async (req) => {
  try {
    // 1. Base44 Auth
    const base44 = createClientFromRequest(req);
    let user;
    try {
      user = await base44.auth.me();
    } catch (authError) {
      console.warn('Auth error - continuing without user:', authError.message);
      return Response.json({
        success: false,
        error: 'Auth failed',
        skipped: true
      }, { status: 401 });
    }

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Prüfe ob bereits synchronisiert
    if (user.supabase_user_id) {
      return Response.json({
        success: true,
        supabase_user_id: user.supabase_user_id,
        isNew: false,
        alreadySynced: true
      });
    }

    // 3. Optional: Supabase Service Key check
    if (!supabaseServiceKey) {
      console.warn('SUPABASE_SERVICE_KEY not configured - skipping Supabase sync');
      return Response.json({
        success: true,
        supabase_user_id: null,
        isNew: false,
        skipped: true,
        message: 'Supabase sync disabled'
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const email = user.email ? user.email.toLowerCase() : '';
    if (!email) {
      return Response.json({ error: 'User email is missing' }, { status: 400 });
    }
    
    const fullName = user.full_name || '';
    const nameParts = fullName ? fullName.split(' ') : [];
    const firstName = user.first_name || (nameParts.length > 0 ? nameParts[0] : null);
    const lastName = user.last_name || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : null);

    // 4. Prüfe ob User in Supabase existiert
    const { data: existingUser, error: selectError } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('Supabase select error:', selectError);
      return Response.json({ 
        error: 'Failed to check existing user',
        details: selectError.message 
      }, { status: 500 });
    }

    let supabaseUserId;

    if (existingUser) {
      // User existiert bereits
      supabaseUserId = existingUser.id;
    } else {
      // 5. Neuen User in Supabase anlegen
      const { data: newUser, error: insertError } = await supabase
        .from('user_profiles')
        .insert({
          email: email,
          first_name: firstName,
          last_name: lastName,
          display_name: firstName ? `${firstName} ${lastName || ''}`.trim() : email,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select('id')
        .single();

      if (insertError) {
        console.error('Supabase insert error:', insertError);
        return Response.json({ 
          error: 'Failed to create user profile',
          details: insertError.message 
        }, { status: 500 });
      }

      supabaseUserId = newUser.id;
    }

    // 6. Supabase UUID auf Base44 User speichern (optional - kann fehlschlagen)
    try {
      await base44.auth.updateMe({
        supabase_user_id: supabaseUserId
      });
    } catch (updateError) {
      console.warn('Could not update user with supabase_user_id:', updateError);
      // Continue anyway - sync was successful
    }

    return Response.json({
      success: true,
      supabase_user_id: supabaseUserId,
      isNew: !existingUser,
      email: email
    });

  } catch (error) {
    console.error('Sync error:', error);
    return Response.json({ 
      error: 'Sync failed',
      details: error.message 
    }, { status: 500 });
  }
});