'use client';

import { useEffect, useRef } from 'react';
import { ChatMessage } from '@/lib/types/chat';
import { ChatMessageBubble } from './chat-message-bubble';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  userType: string;
}

export function ChatMessageList({ messages, isLoading, userType }: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
      {messages.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-500">
            Ask me anything about autism support strategies, 
            {userType === 'teacher' && ' classroom management,'}
            {userType === 'parent' && ' home support,'}
            {userType === 'carer' && ' daily care strategies,'}
            {' '}and evidence-based interventions.
          </p>
        </div>
      )}
      
      {messages.map((message) => (
        <ChatMessageBubble 
          key={message.id} 
          message={message}
          userType={userType}
        />
      ))}
      
      {isLoading && (
        <div className="flex justify-start">
          <div className="bg-gray-100 rounded-lg px-4 py-3 max-w-[70%]">
            <div className="flex space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      )}
      
      <div ref={bottomRef} />
    </div>
  );
}