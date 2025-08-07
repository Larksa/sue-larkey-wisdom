import { z } from 'zod';

// Types for conversation tracking
export interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

export interface ConversationContext {
  messageCount: number;
  isFirstMessage: boolean;
  topicsDiscussed: string[];
  strategiesShared: string[];
  lastAssistantResponse?: string;
  conversationTone: 'initial' | 'continuing' | 'followup';
}

export interface ResponseVariation {
  openingStyle: 'story-led' | 'building-on' | 'direct-answer' | 'clarifying' | 'connecting';
  storyPlacement: 'opening' | 'middle' | 'end' | 'none';
  shouldAvoidRepetition: string[];
}

export class ConversationTracker {
  
  /**
   * Analyze conversation history to determine response context
   */
  analyzeConversation(messages: ConversationMessage[]): ConversationContext {
    const assistantMessages = messages.filter(m => m.role === 'assistant');
    const messageCount = messages.length;
    const isFirstMessage = assistantMessages.length === 0;
    
    // Extract topics from user messages
    const topicsDiscussed = this.extractTopics(
      messages.filter(m => m.role === 'user').map(m => m.content)
    );
    
    // Extract strategies mentioned in assistant responses
    const strategiesShared = this.extractStrategies(
      assistantMessages.map(m => m.content)
    );
    
    // Determine conversation tone
    let conversationTone: 'initial' | 'continuing' | 'followup' = 'initial';
    if (assistantMessages.length >= 2) {
      conversationTone = 'continuing';
    } else if (assistantMessages.length === 1) {
      conversationTone = 'followup';
    }
    
    return {
      messageCount,
      isFirstMessage,
      topicsDiscussed,
      strategiesShared,
      lastAssistantResponse: assistantMessages[assistantMessages.length - 1]?.content,
      conversationTone
    };
  }
  
  /**
   * Determine how to vary the response based on conversation context
   */
  getResponseVariation(context: ConversationContext, currentQuestion: string): ResponseVariation {
    // First message gets full Sue Larkey treatment with story opening
    if (context.isFirstMessage) {
      return {
        openingStyle: 'story-led',
        storyPlacement: 'opening',
        shouldAvoidRepetition: []
      };
    }
    
    // Analyze current question to determine best variation
    const questionLower = currentQuestion.toLowerCase();
    const isFollowUpQuestion = this.isFollowUpQuestion(questionLower, context.lastAssistantResponse);
    const isClarification = this.isClarificationQuestion(questionLower);
    const isNewTopic = !context.topicsDiscussed.some(topic => 
      questionLower.includes(topic.toLowerCase())
    );
    
    // Determine opening style based on context
    let openingStyle: ResponseVariation['openingStyle'];
    if (isFollowUpQuestion) {
      openingStyle = 'building-on';
    } else if (isClarification) {
      openingStyle = 'clarifying';
    } else if (isNewTopic && context.conversationTone === 'continuing') {
      openingStyle = 'connecting';
    } else {
      openingStyle = 'direct-answer';
    }
    
    // Vary story placement - don't always put at beginning after first message
    const storyPlacement = this.determineStoryPlacement(context.messageCount, openingStyle);
    
    // Build repetition avoidance list
    const shouldAvoidRepetition = this.buildAvoidanceList(context);
    
    return {
      openingStyle,
      storyPlacement,
      shouldAvoidRepetition
    };
  }
  
  /**
   * Extract main topics from user messages
   */
  private extractTopics(userMessages: string[]): string[] {
    const topics: string[] = [];
    const commonTopics = [
      'meltdown', 'shutdown', 'tantrum', 'sensory', 'communication', 
      'behavior', 'school', 'homework', 'transition', 'routine',
      'social skills', 'anxiety', 'sleep', 'eating', 'toileting'
    ];
    
    userMessages.forEach(message => {
      const messageLower = message.toLowerCase();
      commonTopics.forEach(topic => {
        if (messageLower.includes(topic) && !topics.includes(topic)) {
          topics.push(topic);
        }
      });
    });
    
    return topics;
  }
  
  /**
   * Extract strategy numbers and types mentioned in previous responses
   */
  private extractStrategies(assistantMessages: string[]): string[] {
    const strategies: string[] = [];
    const strategyPattern = /Strategy #(\d+)|strategy (\d+)/gi;
    
    assistantMessages.forEach(message => {
      const matches = [...message.matchAll(strategyPattern)];
      matches.forEach(match => {
        const strategyNum = match[1] || match[2];
        if (strategyNum && !strategies.includes(`Strategy #${strategyNum}`)) {
          strategies.push(`Strategy #${strategyNum}`);
        }
      });
    });
    
    return strategies;
  }
  
  /**
   * Check if current question is following up on previous response
   */
  private isFollowUpQuestion(questionLower: string, lastResponse?: string): boolean {
    if (!lastResponse) return false;
    
    const followUpIndicators = [
      'what if that doesn\'t work', 'but what about', 'how long should', 
      'when should i', 'what happens if', 'can you explain more',
      'how do i know', 'what about', 'yes but'
    ];
    
    return followUpIndicators.some(indicator => 
      questionLower.includes(indicator)
    );
  }
  
  /**
   * Check if question is asking for clarification
   */
  private isClarificationQuestion(questionLower: string): boolean {
    const clarificationIndicators = [
      'what do you mean', 'can you explain', 'i don\'t understand',
      'how exactly', 'what does that mean', 'confused about'
    ];
    
    return clarificationIndicators.some(indicator => 
      questionLower.includes(indicator)
    );
  }
  
  /**
   * Determine where to place story elements in response
   */
  private determineStoryPlacement(messageCount: number, openingStyle: ResponseVariation['openingStyle']): ResponseVariation['storyPlacement'] {
    // Never use story opening after message count > 2 unless it's a new topic connection
    if (messageCount > 2 && openingStyle !== 'connecting') {
      const placements: ResponseVariation['storyPlacement'][] = ['middle', 'end', 'none'];
      return placements[messageCount % placements.length];
    }
    
    if (openingStyle === 'story-led' || openingStyle === 'connecting') {
      return 'opening';
    }
    
    // Vary placement for continuing conversations
    return messageCount % 3 === 0 ? 'middle' : messageCount % 4 === 0 ? 'end' : 'none';
  }
  
  /**
   * Build list of things to avoid repeating from previous responses
   */
  private buildAvoidanceList(context: ConversationContext): string[] {
    const avoid: string[] = [];
    
    if (context.lastAssistantResponse) {
      // Extract opening phrases to avoid repeating
      const response = context.lastAssistantResponse.toLowerCase();
      
      if (response.includes('i had an email from a parent')) {
        avoid.push('parent email story opening');
      }
      if (response.includes('i had an email from a teacher')) {
        avoid.push('teacher email story opening');
      }
      if (response.includes('oh, i can hear how')) {
        avoid.push('emotion acknowledgment opening');
      }
    }
    
    // Avoid repeating strategies
    avoid.push(...context.strategiesShared);
    
    return avoid;
  }
  
  /**
   * Generate conversation context summary for prompts
   */
  generateContextSummary(context: ConversationContext, variation: ResponseVariation): string {
    const summary = [];
    
    summary.push(`Conversation Status: ${context.conversationTone.toUpperCase()}`);
    summary.push(`Message Count: ${context.messageCount}`);
    summary.push(`Response Style: ${variation.openingStyle}`);
    summary.push(`Story Placement: ${variation.storyPlacement}`);
    
    if (context.topicsDiscussed.length > 0) {
      summary.push(`Topics Already Discussed: ${context.topicsDiscussed.join(', ')}`);
    }
    
    if (context.strategiesShared.length > 0) {
      summary.push(`Strategies Already Shared: ${context.strategiesShared.join(', ')}`);
    }
    
    if (variation.shouldAvoidRepetition.length > 0) {
      summary.push(`AVOID REPEATING: ${variation.shouldAvoidRepetition.join(', ')}`);
    }
    
    return summary.join('\n');
  }
}