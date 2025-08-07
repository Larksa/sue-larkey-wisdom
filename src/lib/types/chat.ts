import { AgentId, AgentInsight } from './agents';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  activeAgents?: AgentId[];
  agentInsights?: AgentInsight[];
  confidence?: number;
  processingTime?: number;
  tokensUsed?: number;
  userType?: 'teacher' | 'parent' | 'carer' | 'professional';
  subscriptionTier?: 'free' | 'starter' | 'pro';
  sources?: string[];
  tipSheets?: Array<{
    id: string;
    title: string;
    url: string;
    category?: string;
  }>;
  recommendedResources?: {
    blogs: Array<{
      title: string;
      url: string;
      relevance: string;
      readTime?: string;
    }>;
    courses: Array<{
      title: string;
      description: string;
      url: string;
      duration?: string;
      level?: 'beginner' | 'intermediate' | 'advanced';
    }>;
    products: Array<{
      name: string;
      purpose: string;
      ageRange?: string;
      url?: string;
    }>;
  };
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  context: SessionContext;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface SessionContext {
  topics: string[];
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  studentProfile?: StudentProfile;
  primaryConcerns: string[];
  goals: string[];
}

export interface StudentProfile {
  age?: number;
  grade?: string;
  diagnosis?: string[];
  strengths: string[];
  challenges: string[];
  currentSupports: string[];
  communicationLevel: 'non-verbal' | 'limited-verbal' | 'verbal' | 'highly-verbal';
  sensoryNeeds?: string[];
}

export interface ChatRequest {
  question: string;
  sessionId?: string;
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  context?: Partial<SessionContext>;
}

export interface ChatResponse {
  answer: string;
  sessionId: string;
  messageId: string;
  metadata: MessageMetadata;
  suggestedFollowUps?: string[];
  relatedResources?: RelatedResource[];
}

export interface RelatedResource {
  title: string;
  type: 'course' | 'book' | 'template' | 'article';
  description: string;
  url?: string;
}

export interface StreamingChatResponse {
  chunk: string;
  isComplete: boolean;
  metadata?: Partial<MessageMetadata>;
  error?: string;
}

export interface ChatUsage {
  userId: string;
  date: Date;
  questionsAsked: number;
  tokensUsed: number;
  agentActivations: Record<AgentId, number>;
}

export interface ChatLimits {
  dailyQuestions: number;
  monthlyQuestions: number;
  maxTokensPerQuestion: number;
  maxAgentsPerQuestion: number;
  contextWindowSize: number;
}