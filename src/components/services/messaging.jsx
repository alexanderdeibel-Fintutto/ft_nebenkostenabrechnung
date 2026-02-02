import { createClient } from '@supabase/supabase-js';
import APP_CONFIG from '../config/appConfig';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://aaefocdqgdgexkcrjhks.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZWZvY2RxZ2RnZXhrY3JqaGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3NjA0NzAsImV4cCI6MjA4NDMzNjQ3MH0.qsLTEZo7shbafWY9w4Fo7is9GDW-1Af1wup_iCy2vVQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ============================================================================
// USER HELPERS
// ============================================================================

let cachedUser = null;

export async function getCurrentUser() {
  if (cachedUser) return cachedUser;
  
  const { data: { user } } = await supabase.auth.getUser();
  cachedUser = user;
  return user;
}

export async function getUserProfile() {
  const user = await getCurrentUser();
  if (!user) return null;
  
  const { data } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  return data;
}

export async function getPrimaryOrg() {
  const user = await getCurrentUser();
  if (!user) return null;
  
  return { id: user.id }; // org_id = user.id für single-tenant
}

// ============================================================================
// CONVERSATIONS
// ============================================================================

export async function getMyConversations({ 
  type = null, 
  buildingId = null,
  limit = 50 
} = {}) {
  const user = await getCurrentUser();
  if (!user) return [];
  
  let query = supabase
    .from('v_my_conversations')
    .select('*')
    .order('last_message_at', { ascending: false })
    .limit(limit);
  
  if (type) query = query.eq('conversation_type', type);
  if (buildingId) query = query.eq('building_id', buildingId);
  
  const { data, error } = await query;
  if (error) {
    console.error('Get Conversations Error:', error);
    return [];
  }
  return data || [];
}

export async function createDirectConversation(recipientUserId, initialMessage = null) {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: 'User not authenticated' };
  
  const org = await getPrimaryOrg();
  
  // Prüfen ob bereits Conversation existiert
  const { data: existing } = await supabase
    .from('conversation_members')
    .select('conversation_id')
    .eq('user_id', user.id);
  
  if (existing?.length > 0) {
    const convIds = existing.map(m => m.conversation_id);
    
    const { data: conv } = await supabase
      .from('conversations')
      .select('*, conversation_members!inner(*)')
      .in('id', convIds)
      .eq('conversation_type', 'direct')
      .eq('conversation_members.user_id', recipientUserId)
      .single();
    
    if (conv) return { success: true, conversation: conv };
  }
  
  // Neue Conversation erstellen
  const { data: conversation, error } = await supabase
    .from('conversations')
    .insert({
      org_id: org?.id,
      conversation_type: 'direct',
      created_by: user.id,
      source_app: APP_CONFIG.id
    })
    .select()
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Members hinzufügen
  await supabase.from('conversation_members').insert([
    {
      conversation_id: conversation.id,
      user_id: user.id,
      role: 'owner',
      user_app: APP_CONFIG.id,
      user_type: 'landlord'
    },
    {
      conversation_id: conversation.id,
      user_id: recipientUserId,
      role: 'member',
      user_type: 'tenant'
    }
  ]);
  
  if (initialMessage) {
    await sendMessage(conversation.id, initialMessage);
  }
  
  return { success: true, conversation };
}

export async function getConversation(conversationId) {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      *,
      conversation_members (
        user_id,
        role,
        user_type,
        user_app
      )
    `)
    .eq('id', conversationId)
    .single();
  
  if (error) return null;
  return data;
}

// ============================================================================
// MESSAGES
// ============================================================================

export async function getMessages(conversationId, { limit = 50, before = null } = {}) {
  let query = supabase
    .from('messages')
    .select(`
      *,
      message_attachments (*),
      reply_to:reply_to_id (
        id, content, sender_name
      )
    `)
    .eq('conversation_id', conversationId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (before) {
    query = query.lt('created_at', before);
  }
  
  const { data, error } = await query;
  if (error) {
    console.error('Get Messages Error:', error);
    return [];
  }
  
  // Als gelesen markieren
  await markConversationRead(conversationId);
  
  return (data || []).reverse();
}

export async function sendMessage(conversationId, content, options = {}) {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: 'User not authenticated' };
  
  const profile = await getUserProfile();
  
  const messageData = {
    conversation_id: conversationId,
    sender_id: user.id,
    sender_name: profile?.full_name || user.email,
    sender_type: 'landlord',
    sender_app: APP_CONFIG.id,
    content,
    content_type: options.type || 'text',
    reply_to_id: options.replyTo || null,
    mentions: options.mentions || []
  };
  
  const { data, error } = await supabase
    .from('messages')
    .insert(messageData)
    .select()
    .single();
  
  if (error) return { success: false, error: error.message };
  
  return { success: true, message: data };
}

export async function sendImageMessage(conversationId, file, caption = '') {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: 'User not authenticated' };
  
  // Bild hochladen
  const fileName = `messages/${conversationId}/${Date.now()}_${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(fileName, file);
  
  if (uploadError) return { success: false, error: uploadError.message };
  
  const { data: { publicUrl } } = supabase.storage
    .from('documents')
    .getPublicUrl(fileName);
  
  // Nachricht erstellen
  const profile = await getUserProfile();
  const { data: message, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      sender_name: profile?.full_name || user.email,
      sender_type: 'landlord',
      sender_app: APP_CONFIG.id,
      content: caption || 'Bild',
      content_type: 'image'
    })
    .select()
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Attachment erstellen
  await supabase.from('message_attachments').insert({
    message_id: message.id,
    file_url: publicUrl,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
    attachment_type: 'image'
  });
  
  return { success: true, message };
}

async function markConversationRead(conversationId) {
  const user = await getCurrentUser();
  if (!user) return;
  
  await supabase
    .from('conversation_members')
    .update({ 
      last_read_at: new Date().toISOString(),
      unread_count: 0
    })
    .eq('conversation_id', conversationId)
    .eq('user_id', user.id);
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export async function getUnreadNotifications() {
  const { data, error } = await supabase
    .from('v_my_unread_notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  
  if (error) return [];
  return data || [];
}

export async function markNotificationRead(notificationId) {
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId);
}

export async function markAllNotificationsRead() {
  const user = await getCurrentUser();
  if (!user) return;
  
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .is('read_at', null);
}

// ============================================================================
// REALTIME SUBSCRIPTIONS
// ============================================================================

export function subscribeToConversation(conversationId, callback) {
  return supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}

export function subscribeToNotifications(userId, callback) {
  return supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      },
      (payload) => callback(payload.new)
    )
    .subscribe();
}

// ============================================================================
// TASKS MIT KOMMUNIKATION
// ============================================================================

export async function createDamageReport({
  buildingId,
  unitId,
  title,
  description,
  priority = 'normal',
  photos = []
}) {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: 'User not authenticated' };
  
  const org = await getPrimaryOrg();
  
  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      org_id: org?.id,
      building_id: buildingId,
      unit_id: unitId,
      title,
      description,
      task_type: 'damage_report',
      priority,
      status: 'open',
      source_app: APP_CONFIG.id,
      created_by: user.id,
      reported_by: user.id,
      reported_by_type: 'landlord'
    })
    .select('*, conversations(*)')
    .single();
  
  if (error) return { success: false, error: error.message };
  
  // Task-Watcher hinzufügen
  await supabase.from('task_watchers').insert({
    task_id: task.id,
    user_id: user.id,
    watch_reason: 'creator',
    user_app: APP_CONFIG.id,
    user_type: 'landlord'
  });
  
  return { success: true, task };
}

export async function updateTaskStatus(taskId, newStatus, comment = null) {
  const { error } = await supabase.rpc('update_task_status', {
    p_task_id: taskId,
    p_new_status: newStatus,
    p_comment: comment
  });
  
  if (error) return { success: false, error: error.message };
  return { success: true };
}