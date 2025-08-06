export type AgentCategory = 
  | 'core'
  | 'learning'
  | 'emotional'
  | 'social'
  | 'specialized';

export type AgentId = 
  | 'sensory-processing'
  | 'behavior-analysis'
  | 'communication-strategy'
  | 'executive-function'
  | 'anxiety-management'
  | 'iep-planning'
  | 'social-skills'
  | 'emotional-regulation'
  | 'learning-differences'
  | 'transition-planning';

export interface QuestionContext {
  question: string;
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  previousMessages?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  sessionId: string;
  userId: string;
  subscriptionTier: 'free' | 'starter' | 'pro';
}

export interface AgentInsight {
  agentId: AgentId;
  confidence: number;
  keyFindings: string[];
  recommendedStrategies: string[];
  relevantKnowledge: KnowledgeReference[];
  processingTime: number;
}

export interface KnowledgeReference {
  source: string;
  section: string;
  relevance: number;
  content: string;
}

export interface Agent {
  id: AgentId;
  name: string;
  category: AgentCategory;
  description: string;
  specializedKeywords: string[];
  semanticConcepts: string[];
  minSubscriptionTier: 'free' | 'starter' | 'pro';
  
  shouldActivate(context: QuestionContext): boolean;
  
  process(
    question: string,
    knowledgeBase: any
  ): Promise<AgentInsight>;
  
  enhanceSearchTerms(baseTerms: string[]): string[];
}

export interface AgentActivation {
  agentId: AgentId;
  reason: string;
  priority: number;
}

export interface OrchestratorConfig {
  maxAgents: number;
  timeoutMs: number;
  parallelProcessing: boolean;
  synthesisStrategy: 'merge' | 'prioritize' | 'consensus';
}

export interface AgentResponse {
  question: string;
  activeAgents: AgentId[];
  insights: AgentInsight[];
  synthesizedResponse: string;
  confidence: number;
  processingTime: number;
  tokensUsed: number;
}