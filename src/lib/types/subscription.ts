export type SubscriptionTier = 'free' | 'starter' | 'pro';

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: PlanFeature[];
  limits: PlanLimits;
  stripePriceId?: string;
}

export interface PlanFeature {
  name: string;
  included: boolean;
  value?: string | number;
}

export interface PlanLimits {
  questionsPerDay: number;
  questionsPerMonth: number;
  agentsAvailable: number;
  maxTokensPerQuestion: number;
  contextMemory: number;
  iepTemplates: boolean;
  voiceInput: boolean;
  prioritySupport: boolean;
  exportFormats: string[];
}

export interface UserSubscription {
  id: string;
  userId: string;
  plan: SubscriptionTier;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'unpaid';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  trialEnd?: Date;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UsageTracking {
  userId: string;
  date: Date;
  questionsToday: number;
  questionsThisMonth: number;
  tokensUsedToday: number;
  tokensUsedThisMonth: number;
  lastQuestionAt?: Date;
  resetDaily: Date;
  resetMonthly: Date;
}

export interface UsageStatus {
  canAsk: boolean;
  remainingToday: number;
  remainingThisMonth: number;
  plan: SubscriptionTier;
  limits: PlanLimits;
  nextResetDaily: Date;
  nextResetMonthly: Date;
  upgradeRecommended: boolean;
}

export const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
  free: {
    id: 'free',
    name: 'Free Trial',
    description: 'Try Sue Larkey\'s autism expertise',
    price: 0,
    currency: 'USD',
    interval: 'month',
    features: [
      { name: '1 question per day', included: true },
      { name: '3 core agents', included: true },
      { name: 'Basic strategies', included: true },
      { name: 'Mobile friendly', included: true },
      { name: 'IEP templates', included: false },
      { name: 'Voice input', included: false },
      { name: 'Priority support', included: false },
    ],
    limits: {
      questionsPerDay: 1,
      questionsPerMonth: 30,
      agentsAvailable: 3,
      maxTokensPerQuestion: 500000,
      contextMemory: 5,
      iepTemplates: false,
      voiceInput: false,
      prioritySupport: false,
      exportFormats: [],
    },
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    description: 'For parents and carers getting started',
    price: 5,
    currency: 'USD',
    interval: 'month',
    features: [
      { name: '20 questions per month', included: true },
      { name: '6 specialized agents', included: true },
      { name: 'Detailed strategies', included: true },
      { name: 'Session history', included: true },
      { name: 'Basic IEP templates', included: true },
      { name: 'Voice input', included: true },
      { name: 'Email support', included: true },
    ],
    limits: {
      questionsPerDay: 5,
      questionsPerMonth: 20,
      agentsAvailable: 6,
      maxTokensPerQuestion: 750000,
      contextMemory: 10,
      iepTemplates: true,
      voiceInput: true,
      prioritySupport: false,
      exportFormats: ['pdf', 'txt'],
    },
    stripePriceId: process.env.STRIPE_STARTER_PRICE_ID,
  },
  pro: {
    id: 'pro',
    name: 'Professional',
    description: 'For teachers and professionals',
    price: 30,
    currency: 'USD',
    interval: 'month',
    features: [
      { name: 'Unlimited questions', included: true },
      { name: 'All agents available', included: true },
      { name: 'Advanced strategies', included: true },
      { name: 'Full session history', included: true },
      { name: 'All IEP templates', included: true },
      { name: 'Voice input', included: true },
      { name: 'Priority support', included: true },
      { name: 'Export to all formats', included: true },
    ],
    limits: {
      questionsPerDay: 999,
      questionsPerMonth: 9999,
      agentsAvailable: 15,
      maxTokensPerQuestion: 1000000,
      contextMemory: 50,
      iepTemplates: true,
      voiceInput: true,
      prioritySupport: true,
      exportFormats: ['pdf', 'docx', 'txt', 'html'],
    },
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID,
  },
};