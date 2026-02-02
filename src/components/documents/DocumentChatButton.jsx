import React, { useState } from 'react';
import { supabase, getCurrentUser } from '../services/messaging';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function DocumentChatButton({ documentId, documentTitle }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleOpenChat() {
    setLoading(true);
    
    try {
      const user = await getCurrentUser();
      
      // Prüfen ob bereits Conversation existiert
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('document_id', documentId)
        .eq('org_id', user.id)
        .single();

      if (existing) {
        // Zur existierenden Conversation navigieren
        navigate(createPageUrl('Messaging'));
        return;
      }

      // Neue Conversation erstellen
      const { data: conversation, error } = await supabase
        .from('conversations')
        .insert({
          org_id: user.id,
          conversation_type: 'document',
          title: `Diskussion: ${documentTitle}`,
          document_id: documentId,
          created_by: user.id,
          source_app: 'ft_calc_nebenkostenabrechnung'
        })
        .select()
        .single();

      if (error) throw error;

      // Member hinzufügen
      await supabase.from('conversation_members').insert({
        conversation_id: conversation.id,
        user_id: user.id,
        role: 'owner',
        user_app: 'ft_calc_nebenkostenabrechnung',
        user_type: 'landlord'
      });

      toast.success('Chat erstellt');
      navigate(createPageUrl('Messaging'));
    } catch (error) {
      console.error('Error opening chat:', error);
      toast.error('Fehler beim Öffnen des Chats');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handleOpenChat}
      disabled={loading}
      variant="outline"
      size="sm"
      className="gap-2"
    >
      <MessageSquare className="w-4 h-4" />
      {loading ? 'Lädt...' : 'Diskutieren'}
    </Button>
  );
}