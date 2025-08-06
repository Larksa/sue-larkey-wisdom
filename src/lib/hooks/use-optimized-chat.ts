import { useState, useCallback, useRef } from 'react';
import { ChatMessage } from '@/lib/types/chat';
import { v4 as uuidv4 } from 'uuid';

interface OptimizedChatOptions {
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  connectionQuality?: 'high' | 'medium' | 'low';
  enableCostTracking?: boolean;
  enableProgressiveLoading?: boolean;
}

interface StreamChunk {
  type: 'status' | 'agent' | 'content' | 'metadata' | 'error' | 'complete';
  data: any;
}

interface OptimizationMetrics {
  cacheHitRate: number;
  compressionRatio: number;
  tokensSaved: number;
  estimatedSavings: number;
  processingTime: number;
  costIncurred: number;
  connectionQuality?: string;
}

/**
 * Optimized chat hook with advanced cost tracking and performance monitoring
 * Features: Real-time optimization metrics, cost tracking, connection-aware streaming
 */
export function useOptimizedChat(options: OptimizedChatOptions) {
  const {
    userType,
    connectionQuality = 'medium',
    enableCostTracking = true,
    enableProgressiveLoading = true,
  } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamingMessage, setStreamingMessage] = useState<string>('');
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [activeAgents, setActiveAgents] = useState<string[]>([]);
  const [optimizationMetrics, setOptimizationMetrics] = useState<OptimizationMetrics | null>(null);
  const [costTracking, setCostTracking] = useState<{
    sessionCost: number;
    averageCostPerQuestion: number;
    tokensSavedThisSession: number;
  }>({
    sessionCost: 0,
    averageCostPerQuestion: 0,
    tokensSavedThisSession: 0,
  });
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const questionCountRef = useRef(0);

  const sendOptimizedMessage = useCallback(async (
    question: string,
    sessionId: string,
    previousMessages: ChatMessage[] = [],
    studentProfile?: any
  ): Promise<ChatMessage> => {
    setIsLoading(true);
    setError(null);
    setStreamingMessage('');
    setProcessingStatus('');
    setActiveAgents([]);
    setOptimizationMetrics(null);

    questionCountRef.current++;

    return new Promise((resolve, reject) => {
      const messageId = uuidv4();
      let fullResponse = '';
      let metadata: any = {};
      const startTime = Date.now();

      const processStream = async () => {
        try {
          abortControllerRef.current = new AbortController();

          const response = await fetch('/api/chat/ask', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-user-id': 'current-user',
              'x-connection-quality': connectionQuality,
            },
            body: JSON.stringify({
              question,
              sessionId,
              userType,
              context: {
                previousMessages: previousMessages.slice(-10).map(m => ({
                  role: m.role as 'user' | 'assistant',
                  content: m.content,
                })),
                studentProfile,
              },
            }),
            signal: abortControllerRef.current.signal,
          });

          if (!response.ok) {
            if (response.status === 429) {
              const data = await response.json();
              if (data.budgetStatus) {
                throw new Error(`Budget limit reached: ${data.budgetStatus.daily.usage * 100}% of daily budget used`);
              } else {
                throw new Error(`Usage limit reached: ${data.status.remainingThisMonth} questions remaining this month`);
              }
            }
            throw new Error(`API request failed: ${response.statusText}`);
          }

          const reader = response.body?.getReader();
          const decoder = new TextDecoder();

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
                        if (enableProgressiveLoading) {
                          fullResponse += data.data.content;
                          setStreamingMessage(fullResponse);
                        } else {
                          // Buffer content for batch delivery
                          fullResponse += data.data.content;
                        }
                        break;
                        
                      case 'metadata':
                        metadata = data.data;
                        
                        // Update optimization metrics
                        if (data.data.optimizationMetrics) {
                          setOptimizationMetrics({
                            cacheHitRate: data.data.optimizationMetrics.cacheHitRate || 0,
                            compressionRatio: data.data.optimizationMetrics.compressionRatio || 1,
                            tokensSaved: data.data.optimizationMetrics.tokensSaved || 0,
                            estimatedSavings: data.data.optimizationMetrics.estimatedSavings || 0,
                            processingTime: data.data.processingTime || 0,
                            costIncurred: data.data.costIncurred || 0,
                            connectionQuality: data.data.connectionQuality,
                          });
                        }
                        
                        // Update cost tracking
                        if (enableCostTracking && data.data.costIncurred) {
                          setCostTracking(prev => ({
                            sessionCost: prev.sessionCost + data.data.costIncurred,
                            averageCostPerQuestion: (prev.sessionCost + data.data.costIncurred) / questionCountRef.current,
                            tokensSavedThisSession: prev.tokensSavedThisSession + (data.data.optimizationMetrics?.tokensSaved || 0),
                          }));
                        }
                        break;
                        
                      case 'complete':
                        const finalMessage: ChatMessage = {
                          id: metadata.messageId || messageId,
                          role: 'assistant',
                          content: data.data.fullResponse || fullResponse,
                          timestamp: new Date(),
                          metadata: {
                            ...metadata,
                            processingTime: Date.now() - startTime,
                            optimized: true,
                            connectionQuality,
                            optimizationMetrics,
                          },
                        };
                        
                        setStreamingMessage('');
                        setProcessingStatus('');
                        setActiveAgents([]);
                        
                        resolve(finalMessage);
                        return;
                        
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
            reject(new Error('Message cancelled'));
          } else {
            reject(err);
          }
        }
      };

      processStream();
    }).finally(() => {
      setIsLoading(false);
      abortControllerRef.current = null;
    });
  }, [userType, connectionQuality, enableCostTracking, enableProgressiveLoading]);

  const cancelMessage = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      setStreamingMessage('');
      setProcessingStatus('');
      setActiveAgents([]);
    }
  }, []);

  const getOptimizationSummary = useCallback(() => {
    if (!optimizationMetrics) return null;

    return {
      grade: getOptimizationGrade(optimizationMetrics),
      savings: {
        costReduction: optimizationMetrics.estimatedSavings,
        tokensReduced: optimizationMetrics.tokensSaved,
        compressionAchieved: Math.round((1 - optimizationMetrics.compressionRatio) * 100),
      },
      performance: {
        cacheEfficiency: Math.round(optimizationMetrics.cacheHitRate * 100),
        responseTime: optimizationMetrics.processingTime,
        connectionOptimized: optimizationMetrics.connectionQuality === connectionQuality,
      },
    };
  }, [optimizationMetrics, connectionQuality]);

  const getCostProjection = useCallback(() => {
    const questionsPerDay = 20; // Estimate
    const dailyProjection = costTracking.averageCostPerQuestion * questionsPerDay;
    const monthlyProjection = dailyProjection * 30;

    return {
      daily: dailyProjection,
      monthly: monthlyProjection,
      current: costTracking.sessionCost,
      averagePerQuestion: costTracking.averageCostPerQuestion,
      targetAchieved: costTracking.averageCostPerQuestion <= 0.01,
    };
  }, [costTracking]);

  return {
    // State
    isLoading,
    error,
    streamingMessage,
    processingStatus,
    activeAgents,
    optimizationMetrics,
    costTracking,
    
    // Actions
    sendOptimizedMessage,
    cancelMessage,
    
    // Analytics
    getOptimizationSummary,
    getCostProjection,
    
    // Utils
    resetSession: () => {
      questionCountRef.current = 0;
      setCostTracking({
        sessionCost: 0,
        averageCostPerQuestion: 0,
        tokensSavedThisSession: 0,
      });
      setOptimizationMetrics(null);
    },
  };
}

function getOptimizationGrade(metrics: OptimizationMetrics): string {
  const costScore = metrics.costIncurred <= 0.01 ? 4 : metrics.costIncurred <= 0.02 ? 3 : metrics.costIncurred <= 0.03 ? 2 : 1;
  const cacheScore = metrics.cacheHitRate >= 0.3 ? 4 : metrics.cacheHitRate >= 0.2 ? 3 : metrics.cacheHitRate >= 0.1 ? 2 : 1;
  const compressionScore = metrics.compressionRatio <= 0.3 ? 4 : metrics.compressionRatio <= 0.5 ? 3 : metrics.compressionRatio <= 0.7 ? 2 : 1;
  
  const totalScore = costScore + cacheScore + compressionScore;
  
  if (totalScore >= 10) return 'A+';
  if (totalScore >= 8) return 'A';
  if (totalScore >= 6) return 'B';
  if (totalScore >= 4) return 'C';
  return 'D';
}

export type { OptimizedChatOptions, OptimizationMetrics };