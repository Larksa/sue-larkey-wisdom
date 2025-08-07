import { useState, useEffect, useCallback, useRef } from 'react';
import { ChatMessage, ChatSession } from '@/lib/types/chat';
import { v4 as uuidv4 } from 'uuid';

interface UseChatSessionOptions {
  maxSessions?: number;
  persistToLocalStorage?: boolean;
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
}

interface StreamChunk {
  type: 'status' | 'agent' | 'content' | 'metadata' | 'error' | 'complete';
  data: any;
}

export function useChatSession(options: UseChatSessionOptions) {
  const {
    maxSessions = 10,
    persistToLocalStorage = true,
    userType,
  } = options;

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamingMessage, setStreamingMessage] = useState<string>('');
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [activeAgents, setActiveAgents] = useState<string[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load sessions from localStorage on mount
  useEffect(() => {
    if (persistToLocalStorage && typeof window !== 'undefined') {
      const storedSessions = localStorage.getItem('chat-sessions');
      if (storedSessions) {
        try {
          const parsed = JSON.parse(storedSessions);
          setSessions(parsed);
          if (parsed.length > 0 && !activeSessionId) {
            setActiveSessionId(parsed[0].id);
          }
        } catch (e) {
          console.error('Failed to load sessions from localStorage:', e);
        }
      }
    }
  }, [persistToLocalStorage]);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    if (persistToLocalStorage && typeof window !== 'undefined') {
      localStorage.setItem('chat-sessions', JSON.stringify(sessions));
    }
  }, [sessions, persistToLocalStorage]);

  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      id: uuidv4(),
      userId: 'current-user', // Replace with actual user ID
      title: 'New Chat',
      messages: [],
      context: {
        topics: [],
        userType,
        primaryConcerns: [],
        goals: [],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
    };

    setSessions(prev => {
      const updated = [newSession, ...prev];
      if (updated.length > maxSessions) {
        updated.pop();
      }
      return updated;
    });
    setActiveSessionId(newSession.id);
    return newSession.id;
  }, [userType, maxSessions]);

  const getActiveSession = useCallback(() => {
    return sessions.find(s => s.id === activeSessionId);
  }, [sessions, activeSessionId]);

  const addMessage = useCallback((sessionId: string, message: ChatMessage) => {
    setSessions(prev => prev.map(session => {
      if (session.id === sessionId) {
        const updatedSession = {
          ...session,
          messages: [...session.messages, message],
          updatedAt: new Date(),
        };
        
        // Auto-generate title from first user message
        if (session.title === 'New Chat' && message.role === 'user') {
          updatedSession.title = message.content.slice(0, 50) + 
            (message.content.length > 50 ? '...' : '');
        }
        
        return updatedSession;
      }
      return session;
    }));
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    let sessionId = activeSessionId;
    
    // Create new session if needed
    if (!sessionId) {
      sessionId = createNewSession();
    }

    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date(),
      metadata: { userType },
    };

    // Add message immediately for instant UI feedback
    addMessage(sessionId, userMessage);
    
    // Reset states but keep user message visible
    setIsLoading(true);
    setError(null);
    setStreamingMessage('');
    setProcessingStatus('Initializing...');
    setActiveAgents([]);

    const activeSession = sessions.find(s => s.id === sessionId);
    const previousMessages = activeSession?.messages.slice(-10).map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })) || [];

    try {
      abortControllerRef.current = new AbortController();
      
      const response = await fetch('/api/chat/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'current-user', // Replace with actual user ID
        },
        body: JSON.stringify({
          question: content,
          sessionId,
          userType,
          context: {
            previousMessages,
            studentProfile: activeSession?.context.studentProfile,
          },
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        if (response.status === 429) {
          const data = await response.json();
          throw new Error(`Daily limit reached. ${data.status.remainingThisMonth} questions remaining this month. Upgrade for unlimited access.`);
        }
        throw new Error(`Failed to send message: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = '';
      let messageId = uuidv4();
      let metadata: any = {};

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data: StreamChunk = JSON.parse(line.slice(6));
                
                switch (data.type) {
                  case 'status':
                    setProcessingStatus(data.data.message);
                    break;
                  case 'agent':
                    setActiveAgents(data.data.agents || []);
                    setProcessingStatus(data.data.message);
                    break;
                  case 'content':
                    assistantMessage += data.data.content;
                    setStreamingMessage(assistantMessage);
                    break;
                  case 'metadata':
                    metadata = data.data;
                    messageId = data.data.messageId || messageId;
                    break;
                  case 'complete':
                    const finalMessage: ChatMessage = {
                      id: messageId,
                      role: 'assistant',
                      content: data.data.fullResponse || assistantMessage,
                      timestamp: new Date(),
                      metadata: {
                        ...metadata,
                        activeAgents: metadata.activeAgents || [],
                        confidence: metadata.confidence || 0,
                        processingTime: metadata.processingTime || 0,
                        tokensUsed: metadata.tokensUsed || 0,
                        sources: metadata.sources || [],
                        tipSheets: metadata.tipSheets || [],
                        recommendedResources: metadata.recommendedResources || undefined,
                      },
                    };
                    addMessage(sessionId, finalMessage);
                    setStreamingMessage('');
                    setProcessingStatus('');
                    setActiveAgents([]);
                    break;
                  case 'error':
                    throw new Error(data.data.message);
                }
              } catch (e) {
                console.error('Failed to parse stream chunk:', e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError('Message cancelled');
      } else {
        setError(err.message || 'Failed to send message');
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [activeSessionId, sessions, userType, addMessage, createNewSession]);

  const cancelMessage = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      setStreamingMessage('');
      setProcessingStatus('');
      setActiveAgents([]);
    }
  }, []);

  const deleteSession = useCallback((sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      const remaining = sessions.filter(s => s.id !== sessionId);
      setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
    }
  }, [activeSessionId, sessions]);

  const clearAllSessions = useCallback(() => {
    setSessions([]);
    setActiveSessionId(null);
    if (persistToLocalStorage && typeof window !== 'undefined') {
      localStorage.removeItem('chat-sessions');
    }
  }, [persistToLocalStorage]);

  return {
    sessions,
    activeSessionId,
    activeSession: getActiveSession(),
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
    clearAllSessions,
  };
}