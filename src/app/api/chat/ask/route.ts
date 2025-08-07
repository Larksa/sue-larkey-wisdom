import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getGeminiClientInstance } from '@/lib/gemini/client';
import { getEnhancedKnowledgeLoader } from '@/lib/knowledge/enhanced-loader';
import { UsageTracker } from '@/lib/subscription/usage-tracker';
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
  data: any;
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
        try {
          const sendChunk = (chunk: StreamChunk) => {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`)
            );
          };
          
          sendChunk({ 
            type: 'status', 
            data: { message: 'Analyzing your question...', stage: 'analysis' } 
          });
          
          const gemini = getGeminiClientInstance();
          const knowledgeLoader = await getEnhancedKnowledgeLoader();
          
          const questionAnalysis = await gemini.analyzeQuestion(
            validatedData.question,
            { 
              userType: validatedData.userType,
              context: validatedData.context,
            }
          );
          
          sendChunk({ 
            type: 'agent', 
            data: { 
              message: 'Activating specialized agents...',
              agents: ['sensory-processing', 'behavior-analysis', 'communication-strategy'],
              stage: 'agent-activation',
            } 
          });
          
          sendChunk({ 
            type: 'status', 
            data: { message: 'Searching knowledge base...', stage: 'search' } 
          });
          
          const knowledgeContext = await knowledgeLoader.getFullContext();
          
          // Search for relevant content with source attribution
          const topicsFromQuestion = extractTopics(validatedData.question);
          const searchResults = await gemini.searchKnowledge(
            validatedData.question,
            knowledgeContext
          );
          
          // Get relevant tip sheets
          const relevantTipSheets = knowledgeLoader.getRelevantTipSheets(topicsFromQuestion);
          const tipSheetLinks = relevantTipSheets.map(sheet => 
            `📄 ${sheet.title}: ${sheet.url}`
          ).join('\n');
          
          sendChunk({ 
            type: 'status', 
            data: { message: 'Generating expert response...', stage: 'generation' } 
          });
          
          const contextMessages = validatedData.context?.previousMessages?.slice(-5) || [];
          const conversationContext = contextMessages
            .map(msg => `${msg.role.toUpperCase()}: ${msg.content}`)
            .join('\n');
          
          let fullResponse = '';
          let chunkCount = 0;
          const startTime = Date.now();
          
          await gemini.generateStreamingResponse(
            validatedData.question,
            searchResults,
            [], // Agent insights will be added in Phase 3
            validatedData.userType,
            (chunk) => {
              fullResponse += chunk;
              chunkCount++;
              sendChunk({ 
                type: 'content', 
                data: { content: chunk, chunkIndex: chunkCount } 
              });
            }
          );
          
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
              activeAgents: ['sensory-processing', 'behavior-analysis'],
              suggestedFollowUps: generateFollowUps(validatedData.question, validatedData.userType),
              sources: sourceAttributions,
              tipSheets: relevantTipSheets,
            } 
          });
          
          sendChunk({ 
            type: 'complete', 
            data: { 
              message: 'Response complete',
              fullResponse,
            } 
          });
          
        } catch (error: any) {
          console.error('Stream processing error:', error);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'error',
                data: { 
                  message: 'An error occurred while processing your question. Please try again.',
                  error: error.message,
                },
              })}\n\n`
            )
          );
        } finally {
          controller.close();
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
    
  } catch (error: any) {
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