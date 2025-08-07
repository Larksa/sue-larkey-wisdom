import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getGeminiClientInstance } from '@/lib/gemini/client';
import { getEnhancedKnowledgeLoader } from '@/lib/knowledge/enhanced-loader';
import { getSearchEnhancer } from '@/lib/agents/search-enhancer';
import { getResourceRecommender } from '@/lib/knowledge/resource-recommender';
import { UsageTracker } from '@/lib/subscription/usage-tracker';
import { SueLarkeyResponseHandler } from '@/lib/agents/sue-larkey-handler';
import { v4 as uuidv4 } from 'uuid';

const chatRequestSchema = z.object({
  question: z.string().min(1).max(1000),
  sessionId: z.string().optional(),
  userType: z.enum(['teacher', 'parent', 'carer', 'professional']),
  context: z.object({
    previousMessages: z.array(z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })).optional(),
    studentProfile: z.object({
      age: z.number().optional(),
      grade: z.string().optional(),
      challenges: z.array(z.string()).optional(),
    }).optional(),
  }).optional(),
});

type StreamChunk = {
  type: 'status' | 'agent' | 'content' | 'metadata' | 'error' | 'complete';
  data: Record<string, unknown>;
};

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();
  let usageTracker: UsageTracker | null = null;
  
  try {
    const body = await request.json();
    const validatedData = chatRequestSchema.parse(body);
    
    const userId = request.headers.get('x-user-id') || 'anonymous';
    const sessionId = validatedData.sessionId || uuidv4();
    const messageId = uuidv4();
    
    usageTracker = new UsageTracker(userId);
    const canAsk = await usageTracker.canAskQuestion();
    
    if (!canAsk) {
      const status = await usageTracker.getUsageStatus();
      return new Response(
        JSON.stringify({
          error: 'Usage limit reached',
          status,
          upgradeUrl: '/dashboard/subscription',
        }),
        { 
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    
    const stream = new ReadableStream({
      async start(controller) {
        let isClosed = false;
        
        const sendChunk = (chunk: StreamChunk) => {
          if (!isClosed) {
            try {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`)
              );
            } catch (e) {
              console.error('Failed to send chunk:', e);
            }
          }
        };
        
        try {
          
          sendChunk({ 
            type: 'status', 
            data: { message: 'Analyzing your question...', stage: 'analysis' } 
          });
          
          const gemini = getGeminiClientInstance();
          const knowledgeLoader = await getEnhancedKnowledgeLoader();
          const searchEnhancer = getSearchEnhancer();
          const resourceRecommender = getResourceRecommender();
          const sueLarkeyHandler = new SueLarkeyResponseHandler();
          
          // Apply Sue Larkey's problem-solving framework
          const frameworkAnalysis = sueLarkeyHandler.applyFramework(
            validatedData.question,
            validatedData.userType
          );
          
          // Analyze question from multiple perspectives
          const enhancedQuery = searchEnhancer.analyzeQuestion(
            validatedData.question,
            validatedData.userType
          );
          
          // Show active agents based on actual perspectives
          const activeAgentNames = enhancedQuery.perspectives.map(p => p.name);
          sendChunk({ 
            type: 'agent', 
            data: { 
              message: 'Activating specialized agents...',
              agents: activeAgentNames,
              stage: 'agent-activation',
            } 
          });
          
          sendChunk({ 
            type: 'status', 
            data: { message: 'Searching knowledge base from multiple perspectives...', stage: 'search' } 
          });
          
          const knowledgeContext = await knowledgeLoader.getFullContext();
          
          // Perform optimized search - reduce to 2 searches for speed
          const searchPrompts = searchEnhancer.generateSearchPrompts(enhancedQuery);
          let searchResults = '';
          
          try {
            // Do just 2 targeted searches instead of 5
            const quickSearchResults = await Promise.race([
              gemini.multiPassSearch(
                searchPrompts.slice(0, 2), // Just 2 searches
                knowledgeContext,
                1 // Single retry
              ),
              new Promise<string[]>((_, reject) => 
                setTimeout(() => reject(new Error('Search timeout')), 5000)
              )
            ]);
            
            searchResults = searchEnhancer.combineSearchResults(quickSearchResults);
          } catch (error) {
            console.log('Multi-pass search timed out, using single search');
            // Fall back to single search if multi-pass fails or times out
            searchResults = await gemini.searchKnowledge(
              validatedData.question,
              knowledgeContext
            );
          }
          
          // Get relevant tip sheets and resources
          const topicsFromQuestion = extractTopics(validatedData.question);
          const relevantTipSheets = knowledgeLoader.getRelevantTipSheets(topicsFromQuestion);
          
          // Get recommended resources
          const recommendedResources = resourceRecommender.recommendResources(
            enhancedQuery.topicFocus,
            validatedData.userType,
            validatedData.question
          );
          
          sendChunk({ 
            type: 'status', 
            data: { message: 'Generating expert response...', stage: 'generation' } 
          });
          
          const contextMessages = validatedData.context?.previousMessages?.slice(-5) || [];
          
          let fullResponse = '';
          let chunkCount = 0;
          const startTime = Date.now();
          
          // Use new conversation-aware formatting
          const responseStructure = sueLarkeyHandler.formatWithConversationContext(
            frameworkAnalysis,
            validatedData.question,
            validatedData.userType,
            contextMessages
          );
          
          // Generate conversation context for Gemini prompt
          const conversationContextSummary = responseStructure.contextSummary;
          
          try {
            
            // Create ultra-simplified agent insights for Gemini - plain text only to prevent streaming failures
            let simplifiedInsightsText = '';
            
            // Only add insights if they're valid - use plain text format
            if (frameworkAnalysis && frameworkAnalysis.strategies.length > 0) {
              simplifiedInsightsText = `Analysis: ${frameworkAnalysis.behaviorType} behavior. ` +
                `Child perspective: ${frameworkAnalysis.perspectiveAnalysis.substring(0, 150)}... ` +
                `Key strategies: ${frameworkAnalysis.strategies.slice(0, 2).map(s => s.description.substring(0, 80)).join(', ')}.`;
            }
            
            try {
              await Promise.race([
                gemini.generateStreamingResponse(
                  validatedData.question,
                  searchResults,
                  simplifiedInsightsText, // Plain text insights to prevent streaming failures
                  validatedData.userType,
                  (chunk) => {
                    fullResponse += chunk;
                    chunkCount++;
                    sendChunk({ 
                      type: 'content', 
                      data: { content: chunk, chunkIndex: chunkCount } 
                    });
                  },
                  conversationContextSummary // Add conversation context
                ),
                new Promise((_, reject) => 
                  setTimeout(() => reject(new Error('Response generation timeout')), 30000) // Increased to 30 seconds
                )
              ]);
            } catch (streamError) {
              console.log('Streaming failed, trying fallback response generation');
              
              // Fallback: Generate a non-streaming response
              const fallbackResponse = await gemini.generateResponse(
                validatedData.question,
                searchResults,
                simplifiedInsightsText,
                validatedData.userType,
                3, // retries
                conversationContextSummary // Add conversation context
              );
              
              // Send the fallback response in chunks to simulate streaming
              const chunkSize = 100;
              for (let i = 0; i < fallbackResponse.length; i += chunkSize) {
                const chunk = fallbackResponse.slice(i, i + chunkSize);
                fullResponse += chunk;
                chunkCount++;
                sendChunk({ 
                  type: 'content', 
                  data: { content: chunk, chunkIndex: chunkCount } 
                });
                // Small delay to simulate streaming
                await new Promise(resolve => setTimeout(resolve, 50));
              }
            }
          } catch (error) {
            console.error('Response generation failed completely:', error);
            
            // Emergency fallback response
            const emergencyResponse = responseStructure.opening + 
              "\n\nI understand your concern. " + frameworkAnalysis.perspectiveAnalysis +
              "\n\nHere are some strategies to try:\n" +
              frameworkAnalysis.strategies.map((s, i) => 
                `${i + 1}. ${s.description}\n`
              ).join('') +
              "\n\n" + responseStructure.closing;
            
            fullResponse = emergencyResponse;
            sendChunk({ 
              type: 'content', 
              data: { content: emergencyResponse, chunkIndex: 1 } 
            });
          }
          
          const processingTime = Date.now() - startTime;
          const tokensUsed = await gemini.countTokens(
            knowledgeContext + searchResults + fullResponse
          );
          
          await usageTracker.recordQuestion(tokensUsed);
          
          // Get source attributions for the response
          const sourceAttributions = knowledgeLoader.getSourceAttribution(fullResponse);
          
          sendChunk({ 
            type: 'metadata', 
            data: {
              messageId,
              sessionId,
              processingTime,
              tokensUsed,
              confidence: 0.92,
              activeAgents: activeAgentNames,
              suggestedFollowUps: generateFollowUps(validatedData.question, validatedData.userType),
              sources: sourceAttributions,
              tipSheets: relevantTipSheets,
              recommendedResources: recommendedResources,
            } 
          });
          
          sendChunk({ 
            type: 'complete', 
            data: { 
              message: 'Response complete',
              fullResponse,
            } 
          });
          
        } catch (error) {
          console.error('Stream processing error:', error);
          sendChunk({
            type: 'error',
            data: { 
              message: 'An error occurred while processing your question. Please try again.',
              error: error.message,
            },
          });
        } finally {
          isClosed = true;
          try {
            controller.close();
          } catch (e) {
            // Controller might already be closed
          }
        }
      },
    });
    
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Session-Id': sessionId,
        'X-Message-Id': messageId,
      },
    });
    
  } catch (error) {
    console.error('API route error:', error);
    
    if (error instanceof z.ZodError) {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid request data',
          details: error.errors,
        }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error.message,
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

function extractTopics(question: string): string[] {
  const topics: string[] = [];
  const questionLower = question.toLowerCase();
  
  const topicKeywords = [
    'sensory', 'behavior', 'communication', 'anxiety', 'social',
    'IEP', 'visual', 'routine', 'transition', 'meltdown',
    'classroom', 'executive function', 'toileting', 'sleep',
    'homework', 'eating', 'school', 'home'
  ];
  
  topicKeywords.forEach(keyword => {
    if (questionLower.includes(keyword)) {
      topics.push(keyword);
    }
  });
  
  return topics;
}

function generateFollowUps(question: string, userType: string): string[] {
  const followUps: Record<string, string[]> = {
    teacher: [
      'How can I adapt this strategy for different age groups?',
      'What visual supports would work best?',
      'How do I track progress with this approach?',
      'What if the strategy doesn\'t work initially?',
    ],
    parent: [
      'How can I practice this at home?',
      'When should I seek additional support?',
      'How do I explain this to siblings?',
      'What materials do I need?',
    ],
    carer: [
      'How can I coordinate this with the family?',
      'What professional development would help?',
      'How do I document this intervention?',
      'What are the safety considerations?',
    ],
    professional: [
      'What evidence supports this approach?',
      'How does this align with best practices?',
      'What training is recommended?',
      'How do I measure outcomes?',
    ],
  };
  
  return followUps[userType] || followUps.teacher;
}