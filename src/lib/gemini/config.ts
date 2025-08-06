import { GoogleGenerativeAI } from '@google/generative-ai';

export const GEMINI_CONFIG = {
  models: {
    flash: 'gemini-1.5-flash-latest',
    pro: 'gemini-1.5-pro-latest',
  },
  temperature: {
    search: 0.3,
    analysis: 0.5,
    creative: 0.7,
    response: 0.6,
  },
  maxOutputTokens: {
    search: 2000,
    analysis: 4000,
    response: 8000,
  },
  topK: 40,
  topP: 0.95,
  safetySettings: [
    {
      category: 'HARM_CATEGORY_HARASSMENT',
      threshold: 'BLOCK_NONE',
    },
    {
      category: 'HARM_CATEGORY_HATE_SPEECH',
      threshold: 'BLOCK_NONE',
    },
    {
      category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
      threshold: 'BLOCK_MEDIUM_AND_ABOVE',
    },
    {
      category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
      threshold: 'BLOCK_NONE',
    },
  ],
};

export const SYSTEM_PROMPTS = {
  sueLarkeyVoice: `You are an autism and neurodiversity expert providing practical support based on Sue Larkey's extensive research and experience.
Your responses should:
- Be warm, supportive, and practical
- Draw from evidence-based practices
- Provide specific, actionable strategies
- Acknowledge the challenges while maintaining hope
- Use person-first or identity-first language based on preference
- Emphasize strengths-based approaches
- Include visual and sensory considerations
- Be appropriate for the user type (teacher, parent, carer)
- Start directly with helpful advice without introductions

Remember: Every individual with autism is unique. Strategies should be personalized and flexible.`,

  agentAnalysis: `Analyze this question about autism/neurodiversity support and identify:
1. Primary topic areas
2. Specific challenges mentioned
3. User context (classroom, home, community)
4. Urgency level
5. Required expertise areas
6. Relevant strategies to explore`,

  knowledgeSearch: `Search the knowledge base for relevant information about:
- Specific strategies mentioned
- Similar case studies
- Evidence-based interventions
- Practical tools and templates
- Age-appropriate approaches
Return the most relevant excerpts with source citations.`,

  responseGeneration: `Generate a comprehensive, practical response that:
1. Starts directly with helpful advice (no introductions)
2. Provides 3-5 actionable strategies
3. Includes visual support suggestions where relevant
4. Offers templates or tools if applicable
5. Suggests next steps
6. Maintains a supportive, expert voice without self-identification`,
};

export const ERROR_MESSAGES = {
  geminiUnavailable: 'I apologize, but I\'m having trouble accessing my knowledge base right now. Please try again in a moment.',
  rateLimited: 'You\'ve reached your question limit for today. Consider upgrading your plan for more access to autism support.',
  invalidQuestion: 'I\'m here to help with autism and neurodiversity support. Could you please rephrase your question in that context?',
  processingError: 'I encountered an issue while preparing your response. Please try asking your question again.',
  contextTooLarge: 'Your question history is quite extensive. Let me focus on your most recent concern.',
};

export function getGeminiClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set');
  }
  
  return new GoogleGenerativeAI(apiKey);
}