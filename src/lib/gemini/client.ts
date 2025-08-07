import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { GEMINI_CONFIG, getGeminiClient, SYSTEM_PROMPTS } from './config';

export class GeminiClient {
  private client: GoogleGenerativeAI;
  private flashModel: GenerativeModel;
  private proModel: GenerativeModel;
  
  constructor() {
    this.client = getGeminiClient();
    this.flashModel = this.client.getGenerativeModel({
      model: GEMINI_CONFIG.models.flash,
      generationConfig: {
        temperature: GEMINI_CONFIG.temperature.search,
        maxOutputTokens: GEMINI_CONFIG.maxOutputTokens.search,
        topK: GEMINI_CONFIG.topK,
        topP: GEMINI_CONFIG.topP,
      },
      safetySettings: GEMINI_CONFIG.safetySettings,
    });
    
    this.proModel = this.client.getGenerativeModel({
      model: GEMINI_CONFIG.models.pro,
      generationConfig: {
        temperature: GEMINI_CONFIG.temperature.response,
        maxOutputTokens: GEMINI_CONFIG.maxOutputTokens.response,
        topK: GEMINI_CONFIG.topK,
        topP: GEMINI_CONFIG.topP,
      },
      safetySettings: GEMINI_CONFIG.safetySettings,
    });
  }
  
  async searchKnowledge(
    query: string,
    knowledgeBase: string,
    retries = 3
  ): Promise<string> {
    const prompt = `${SYSTEM_PROMPTS.knowledgeSearch}\n\nKnowledge Base:\n${knowledgeBase}\n\nQuery: ${query}`;
    
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const result = await this.flashModel.generateContent(prompt);
        const response = await result.response;
        return response.text();
      } catch (error) {
        console.error(`Gemini search attempt ${attempt + 1} failed:`, error);
        if (attempt === retries - 1) throw error;
        await this.delay(Math.pow(2, attempt) * 1000);
      }
    }
    
    throw new Error('Failed to search knowledge after retries');
  }
  
  async multiPassSearch(
    queries: string[],
    knowledgeBase: string,
    retries = 2
  ): Promise<string[]> {
    const results: string[] = [];
    
    // Process queries in parallel batches of 3 to avoid overwhelming the API
    const batchSize = 3;
    for (let i = 0; i < queries.length; i += batchSize) {
      const batch = queries.slice(i, i + batchSize);
      const batchPromises = batch.map(query => 
        this.searchKnowledge(query, knowledgeBase, retries)
      );
      
      try {
        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);
      } catch (error) {
        console.error('Batch search failed:', error);
        // Continue with partial results
      }
    }
    
    return results;
  }
  
  async analyzeQuestion(
    question: string,
    context?: any,
    retries = 3
  ): Promise<any> {
    const prompt = `${SYSTEM_PROMPTS.agentAnalysis}\n\nQuestion: ${question}\n\nContext: ${JSON.stringify(context || {})}`;
    
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const result = await this.flashModel.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        try {
          return JSON.parse(text);
        } catch {
          return { analysis: text };
        }
      } catch (error) {
        console.error(`Gemini analysis attempt ${attempt + 1} failed:`, error);
        if (attempt === retries - 1) throw error;
        await this.delay(Math.pow(2, attempt) * 1000);
      }
    }
    
    throw new Error('Failed to analyze question after retries');
  }
  
  async generateResponse(
    question: string,
    searchResults: string,
    agentInsights: string | any[],
    userType: string,
    retries = 3,
    conversationContext?: string
  ): Promise<string> {
    const basePrompt = `${SYSTEM_PROMPTS.sueLarkeyVoice}\n${SYSTEM_PROMPTS.responseGeneration}`;
    
    let contextSection = '';
    if (conversationContext) {
      contextSection = `\n## CONVERSATION CONTEXT:\n${conversationContext}\n`;
    }
    
    const prompt = `${basePrompt}${contextSection}
    
Question: ${question}
User Type: ${userType}

Relevant Knowledge:
${searchResults}

Agent Insights:
${typeof agentInsights === 'string' ? agentInsights : JSON.stringify(agentInsights, null, 2)}

Please provide a response as Sue Larkey following the conversation-aware guidelines above:`;
    
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const result = await this.proModel.generateContent(prompt);
        const response = await result.response;
        return response.text();
      } catch (error) {
        console.error(`Gemini response attempt ${attempt + 1} failed:`, error);
        if (attempt === retries - 1) throw error;
        await this.delay(Math.pow(2, attempt) * 1000);
      }
    }
    
    throw new Error('Failed to generate response after retries');
  }
  
  async generateStreamingResponse(
    question: string,
    searchResults: string,
    agentInsights: string | any[],
    userType: string,
    onChunk: (chunk: string) => void,
    conversationContext?: string
  ): Promise<void> {
    const basePrompt = `${SYSTEM_PROMPTS.sueLarkeyVoice}\n${SYSTEM_PROMPTS.responseGeneration}`;
    
    let contextSection = '';
    if (conversationContext) {
      contextSection = `\n## CONVERSATION CONTEXT:\n${conversationContext}\n`;
    }
    
    const prompt = `${basePrompt}${contextSection}
    
Question: ${question}
User Type: ${userType}

Relevant Knowledge:
${searchResults}

Agent Insights:
${typeof agentInsights === 'string' ? agentInsights : JSON.stringify(agentInsights, null, 2)}

Please provide a response as Sue Larkey following the conversation-aware guidelines above:`;
    
    try {
      const result = await this.proModel.generateContentStream(prompt);
      
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          onChunk(text);
        }
      }
    } catch (error) {
      console.error('Streaming generation failed:', error);
      throw error;
    }
  }
  
  async countTokens(text: string): Promise<number> {
    try {
      const model = this.client.getGenerativeModel({ model: GEMINI_CONFIG.models.flash });
      const result = await model.countTokens(text);
      return result.totalTokens;
    } catch (error) {
      console.error('Token counting failed:', error);
      return Math.ceil(text.length / 4);
    }
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

let geminiClientInstance: GeminiClient | null = null;

export function getGeminiClientInstance(): GeminiClient {
  if (!geminiClientInstance) {
    geminiClientInstance = new GeminiClient();
  }
  return geminiClientInstance;
}