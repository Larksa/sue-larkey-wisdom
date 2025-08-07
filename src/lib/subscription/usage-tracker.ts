import { 
  UsageTracking, 
  UsageStatus, 
  SubscriptionTier,
  SUBSCRIPTION_PLANS,
  UserSubscription
} from '@/lib/types/subscription';

export class UsageTracker {
  private userId: string;
  private subscription: UserSubscription | null = null;
  private usage: UsageTracking | null = null;
  
  constructor(userId: string) {
    this.userId = userId;
  }
  
  private getAbsoluteUrl(path: string): string {
    // In server-side context, we need absolute URLs
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return `${baseUrl}${path}`;
  }
  
  async loadUserData(): Promise<void> {
    this.subscription = await this.getUserSubscription();
    this.usage = await this.getUsageTracking();
  }
  
  private async getUserSubscription(): Promise<UserSubscription | null> {
    try {
      const response = await fetch(this.getAbsoluteUrl(`/api/subscription/status?userId=${this.userId}`));
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to load subscription:', error);
    }
    
    return {
      id: `sub_${this.userId}`,
      userId: this.userId,
      plan: 'free',
      status: 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      cancelAtPeriodEnd: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
  
  private async getUsageTracking(): Promise<UsageTracking> {
    try {
      const response = await fetch(this.getAbsoluteUrl(`/api/usage/tracking?userId=${this.userId}`));
      if (response.ok) {
        const data = await response.json();
        return {
          ...data,
          date: new Date(data.date),
          lastQuestionAt: data.lastQuestionAt ? new Date(data.lastQuestionAt) : undefined,
          resetDaily: new Date(data.resetDaily),
          resetMonthly: new Date(data.resetMonthly),
        };
      }
    } catch (error) {
      console.error('Failed to load usage:', error);
    }
    
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    nextMonth.setDate(1);
    nextMonth.setHours(0, 0, 0, 0);
    
    return {
      userId: this.userId,
      date: now,
      questionsToday: 0,
      questionsThisMonth: 0,
      tokensUsedToday: 0,
      tokensUsedThisMonth: 0,
      resetDaily: tomorrow,
      resetMonthly: nextMonth,
    };
  }
  
  async canAskQuestion(): Promise<boolean> {
    if (!this.subscription || !this.usage) {
      await this.loadUserData();
    }
    
    const status = await this.getUsageStatus();
    return status.canAsk;
  }
  
  async getUsageStatus(): Promise<UsageStatus> {
    if (!this.subscription || !this.usage) {
      await this.loadUserData();
    }
    
    const plan = SUBSCRIPTION_PLANS[this.subscription!.plan];
    const limits = plan.limits;
    
    const now = new Date();
    let usage = this.usage!;
    
    if (now >= usage.resetDaily) {
      usage.questionsToday = 0;
      usage.tokensUsedToday = 0;
      usage.resetDaily = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
    
    if (now >= usage.resetMonthly) {
      usage.questionsThisMonth = 0;
      usage.tokensUsedThisMonth = 0;
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      nextMonth.setDate(1);
      usage.resetMonthly = nextMonth;
    }
    
    const remainingToday = Math.max(0, limits.questionsPerDay - usage.questionsToday);
    const remainingThisMonth = Math.max(0, limits.questionsPerMonth - usage.questionsThisMonth);
    
    const canAsk = remainingToday > 0 && remainingThisMonth > 0;
    
    const upgradeRecommended = 
      (usage.questionsThisMonth >= limits.questionsPerMonth * 0.8) ||
      (this.subscription!.plan === 'free' && usage.questionsToday >= 1);
    
    return {
      canAsk,
      remainingToday,
      remainingThisMonth,
      plan: this.subscription!.plan,
      limits,
      nextResetDaily: usage.resetDaily,
      nextResetMonthly: usage.resetMonthly,
      upgradeRecommended,
    };
  }
  
  async recordQuestion(tokensUsed: number): Promise<void> {
    if (!this.usage) {
      await this.loadUserData();
    }
    
    this.usage!.questionsToday++;
    this.usage!.questionsThisMonth++;
    this.usage!.tokensUsedToday += tokensUsed;
    this.usage!.tokensUsedThisMonth += tokensUsed;
    this.usage!.lastQuestionAt = new Date();
    
    await this.saveUsage();
  }
  
  private async saveUsage(): Promise<void> {
    try {
      await fetch(this.getAbsoluteUrl('/api/usage/record'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.userId,
          questionsToday: this.usage!.questionsToday,
          questionsThisMonth: this.usage!.questionsThisMonth,
          tokensUsedToday: this.usage!.tokensUsedToday,
          tokensUsedThisMonth: this.usage!.tokensUsedThisMonth,
          lastQuestionAt: this.usage!.lastQuestionAt,
        }),
      });
    } catch (error) {
      console.error('Failed to save usage:', error);
    }
  }
  
  getAvailableAgents(): number {
    if (!this.subscription) {
      return 3;
    }
    
    const plan = SUBSCRIPTION_PLANS[this.subscription.plan];
    return plan.limits.agentsAvailable;
  }
  
  hasFeature(feature: keyof typeof SUBSCRIPTION_PLANS.free.limits): boolean {
    if (!this.subscription) {
      return false;
    }
    
    const plan = SUBSCRIPTION_PLANS[this.subscription.plan];
    const value = plan.limits[feature];
    
    if (typeof value === 'boolean') {
      return value;
    }
    
    return value > 0;
  }
}

export class SubscriptionManager {
  private static getAbsoluteUrl(path: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return `${baseUrl}${path}`;
  }
  
  static async upgradeSubscription(
    userId: string,
    newPlan: SubscriptionTier,
    stripePaymentMethodId?: string
  ): Promise<UserSubscription> {
    const response = await fetch(this.getAbsoluteUrl('/api/subscription/upgrade'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        plan: newPlan,
        paymentMethodId: stripePaymentMethodId,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to upgrade subscription');
    }
    
    return await response.json();
  }
  
  static async cancelSubscription(userId: string): Promise<void> {
    const response = await fetch(this.getAbsoluteUrl('/api/subscription/cancel'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to cancel subscription');
    }
  }
  
  static async getSubscriptionStatus(userId: string): Promise<UserSubscription | null> {
    const response = await fetch(this.getAbsoluteUrl(`/api/subscription/status?userId=${userId}`));
    
    if (!response.ok) {
      return null;
    }
    
    return await response.json();
  }
}