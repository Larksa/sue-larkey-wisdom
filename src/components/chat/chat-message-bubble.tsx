'use client';

import { ChatMessage } from '@/lib/types/chat';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  userType: string;
}

export function ChatMessageBubble({ message, userType }: ChatMessageBubbleProps) {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex items-start space-x-2 max-w-[85%] md:max-w-[70%]`}>
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">SL</span>
          </div>
        )}
        
        <div
          className={`rounded-lg px-4 py-3 ${
            isUser
              ? 'bg-purple-600 text-white'
              : 'bg-white border border-gray-200 text-gray-900'
          }`}
        >
          <div className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </div>
          
          {message.metadata && !isUser && (
            <div className="mt-2 pt-2 border-t border-gray-100">
              {message.metadata.activeAgents && message.metadata.activeAgents.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {message.metadata.activeAgents.map((agent) => (
                    <span
                      key={agent}
                      className="inline-block px-2 py-0.5 text-xs bg-purple-50 text-purple-700 rounded-full"
                    >
                      {agent.replace('-', ' ')}
                    </span>
                  ))}
                </div>
              )}
              
              {message.metadata.sources && message.metadata.sources.length > 0 && (
                <div className="text-xs text-gray-500 mb-2">
                  <span className="font-semibold">Sources:</span>
                  <div className="ml-2">
                    {message.metadata.sources.map((source, idx) => (
                      <div key={idx}>• {source}</div>
                    ))}
                  </div>
                </div>
              )}
              
              {message.metadata.tipSheets && message.metadata.tipSheets.length > 0 && (
                <div className="text-xs bg-blue-50 p-2 rounded mt-2">
                  <span className="font-semibold text-blue-900">📄 Relevant Tip Sheets:</span>
                  <div className="mt-1">
                    {message.metadata.tipSheets.map((sheet: any, idx: number) => (
                      <a
                        key={idx}
                        href={sheet.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-blue-700 hover:text-blue-900 underline"
                      >
                        {sheet.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        {isUser && (
          <div className="flex-shrink-0 w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">
              {userType[0].toUpperCase()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}