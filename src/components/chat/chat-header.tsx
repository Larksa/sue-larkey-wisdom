'use client';

import { ChatSession } from '@/lib/types/chat';

interface ChatHeaderProps {
  session: ChatSession | undefined;
  sessions: ChatSession[];
  onNewSession: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  userType: string;
}

export function ChatHeader({
  session,
  sessions,
  onNewSession,
  onSelectSession,
  onDeleteSession,
  userType,
}: ChatHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">SL</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Sue Larkey AI Assistant
            </h1>
            <p className="text-xs text-gray-500">30+ Years Autism Expertise</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={onNewSession}
            className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            New Chat
          </button>
          
          {sessions.length > 1 && (
            <select
              value={session?.id || ''}
              onChange={(e) => onSelectSession(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5"
            >
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </div>
  );
}