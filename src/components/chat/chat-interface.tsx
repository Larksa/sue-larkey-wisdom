'use client';

import { useState, useEffect } from 'react';
import { useChatSession } from '@/lib/hooks/use-chat-session';
import { ChatHeader } from './chat-header';
import { ChatMessageList } from './chat-message-list';
import { ChatInput } from './chat-input';
import { QuickQuestions } from './quick-questions';
import { ProcessingIndicator } from './processing-indicator';

interface ChatInterfaceProps {
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  userId?: string;
}

export function ChatInterface({ userType, userId }: ChatInterfaceProps) {
  const [showQuickQuestions, setShowQuickQuestions] = useState(true);
  
  const {
    sessions,
    activeSession,
    isLoading,
    error,
    streamingMessage,
    processingStatus,
    activeAgents,
    createNewSession,
    setActiveSessionId,
    sendMessage,
    cancelMessage,
    deleteSession,
  } = useChatSession({ userType });

  useEffect(() => {
    if (activeSession && activeSession.messages.length > 0) {
      setShowQuickQuestions(false);
    }
  }, [activeSession]);

  const handleQuickQuestion = (question: string) => {
    // Add user message immediately for optimistic UI update
    const optimisticMessage: any = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date(),
    };
    
    // Hide quick questions and show the message immediately
    setShowQuickQuestions(false);
    
    // Send the actual message
    sendMessage(question);
  };

  const handleSendMessage = (content: string) => {
    setShowQuickQuestions(false);
    sendMessage(content);
  };

  const messages = activeSession?.messages || [];
  const displayMessages = [...messages];
  
  if (streamingMessage) {
    displayMessages.push({
      id: 'streaming',
      role: 'assistant',
      content: streamingMessage,
      timestamp: new Date(),
    });
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <ChatHeader
        session={activeSession}
        sessions={sessions}
        onNewSession={createNewSession}
        onSelectSession={setActiveSessionId}
        onDeleteSession={deleteSession}
        userType={userType}
      />

      <div className="flex-1 overflow-hidden relative">
        {showQuickQuestions && messages.length === 0 ? (
          <QuickQuestions
            userType={userType}
            onSelectQuestion={handleQuickQuestion}
          />
        ) : (
          <ChatMessageList
            messages={displayMessages}
            isLoading={isLoading && !streamingMessage}
            userType={userType}
          />
        )}

        {processingStatus && (
          <ProcessingIndicator
            status={processingStatus}
            activeAgents={activeAgents}
          />
        )}

        {error && (
          <div className="absolute bottom-20 left-4 right-4 bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}
      </div>

      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        onCancel={cancelMessage}
        disabled={false}
        placeholder={`Ask your ${userType === 'teacher' ? 'classroom' : userType === 'parent' ? 'parenting' : 'support'} question...`}
      />
    </div>
  );
}