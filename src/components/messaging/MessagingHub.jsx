import React, { useState } from 'react';
import ConversationList from './ConversationList';
import ChatView from './ChatView';

export default function MessagingHub() {
  const [selectedConversation, setSelectedConversation] = useState(null);

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-full md:w-96 flex-shrink-0">
        <ConversationList
          onSelect={setSelectedConversation}
          selectedId={selectedConversation?.id}
        />
      </div>
      <div className="flex-1 hidden md:block">
        <ChatView
          conversationId={selectedConversation?.id}
          conversation={selectedConversation}
        />
      </div>
    </div>
  );
}