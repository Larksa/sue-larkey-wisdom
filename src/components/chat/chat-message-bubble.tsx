'use client';

import { useState } from 'react';
import { ChatMessage } from '@/lib/types/chat';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  userType: string;
}

export function ChatMessageBubble({ message, userType }: ChatMessageBubbleProps) {
  const isUser = message.role === 'user';
  const [resourcesExpanded, setResourcesExpanded] = useState(false);
  
  const hasResources = message.metadata?.recommendedResources && (
    (message.metadata.recommendedResources.blogs?.length ?? 0) > 0 ||
    (message.metadata.recommendedResources.courses?.length ?? 0) > 0 ||
    (message.metadata.recommendedResources.products?.length ?? 0) > 0
  );
  
  const totalResourceCount = 
    (message.metadata?.recommendedResources?.blogs?.length ?? 0) +
    (message.metadata?.recommendedResources?.courses?.length ?? 0) +
    (message.metadata?.recommendedResources?.products?.length ?? 0);
  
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
                    {message.metadata.tipSheets.map((sheet, idx) => (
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
              
              {/* Collapsible Resources Section */}
              {hasResources && (
                <div className="mt-3 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => setResourcesExpanded(!resourcesExpanded)}
                    className="w-full py-1 flex items-center justify-between text-xs text-gray-600 hover:text-purple-600 transition-colors group"
                  >
                    <span className="flex items-center gap-1">
                      {resourcesExpanded ? (
                        <ChevronUpIcon className="w-3 h-3" />
                      ) : (
                        <ChevronDownIcon className="w-3 h-3" />
                      )}
                      📚 Recommended Resources & Next Steps
                    </span>
                    {!resourcesExpanded && (
                      <span className="text-xs text-gray-400 group-hover:text-purple-500">
                        {totalResourceCount} resources
                      </span>
                    )}
                  </button>
                  
                  {resourcesExpanded && (
                    <div className="mt-2 space-y-3 text-xs">
                      {/* Blog posts section */}
                      {message.metadata.recommendedResources?.blogs && 
                       message.metadata.recommendedResources.blogs.length > 0 && (
                        <div className="pl-3">
                          <h4 className="font-semibold text-gray-700 mb-1">
                            📖 Related Articles
                          </h4>
                          <div className="space-y-1">
                            {message.metadata.recommendedResources.blogs.map((blog, idx) => (
                              <a
                                key={idx}
                                href={blog.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-blue-600 hover:text-blue-800"
                              >
                                {blog.title}
                                {blog.readTime && (
                                  <span className="text-gray-500 ml-1">
                                    ({blog.readTime})
                                  </span>
                                )}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Courses section */}
                      {message.metadata.recommendedResources?.courses && 
                       message.metadata.recommendedResources.courses.length > 0 && (
                        <div className="pl-3">
                          <h4 className="font-semibold text-gray-700 mb-1">
                            🎓 Recommended Courses
                          </h4>
                          <div className="space-y-1">
                            {message.metadata.recommendedResources.courses.map((course, idx) => (
                              <div key={idx}>
                                <a
                                  href={course.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  {course.title}
                                </a>
                                {course.duration && (
                                  <span className="text-gray-500 ml-1">
                                    - {course.duration}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Products section */}
                      {message.metadata.recommendedResources?.products && 
                       message.metadata.recommendedResources.products.length > 0 && (
                        <div className="pl-3">
                          <h4 className="font-semibold text-gray-700 mb-1">
                            🛍️ Helpful Resources
                          </h4>
                          <div className="space-y-1">
                            {message.metadata.recommendedResources.products.map((product, idx) => (
                              <div key={idx} className="text-gray-700">
                                {product.url ? (
                                  <a
                                    href={product.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800"
                                  >
                                    {product.name}
                                  </a>
                                ) : (
                                  <span className="font-medium">{product.name}</span>
                                )}
                                <span className="text-gray-600 ml-1">
                                  - {product.purpose}
                                </span>
                                {product.ageRange && (
                                  <span className="text-gray-500 ml-1">
                                    ({product.ageRange})
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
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