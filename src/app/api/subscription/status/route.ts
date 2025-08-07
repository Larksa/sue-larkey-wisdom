import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id') || 'anonymous';
    
    // For anonymous users, return free tier
    if (userId === 'anonymous') {
      return NextResponse.json({
        plan: 'free',
        questionsToday: 0,
        questionsThisMonth: 0,
        dailyLimit: 1,
        monthlyLimit: 1,
        canAskQuestion: true
      });
    }
    
    // Get user's subscription from database
    const subscription = await prisma.subscription.findUnique({
      where: { userId }
    });
    
    if (!subscription) {
      // Create free subscription if doesn't exist
      const newSubscription = await prisma.subscription.create({
        data: {
          userId,
          plan: 'free',
          questionsToday: 0,
          questionsThisMonth: 0,
          resetDaily: new Date(),
          resetMonthly: new Date()
        }
      });
      
      return NextResponse.json({
        plan: newSubscription.plan,
        questionsToday: newSubscription.questionsToday,
        questionsThisMonth: newSubscription.questionsThisMonth,
        dailyLimit: 1,
        monthlyLimit: 1,
        canAskQuestion: true
      });
    }
    
    // Check if resets are needed
    const now = new Date();
    let needsUpdate = false;
    const updates: any = {};
    
    if (subscription.resetDaily < now) {
      updates.questionsToday = 0;
      updates.resetDaily = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      needsUpdate = true;
    }
    
    if (subscription.resetMonthly < now) {
      updates.questionsThisMonth = 0;
      updates.resetMonthly = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      needsUpdate = true;
    }
    
    if (needsUpdate) {
      await prisma.subscription.update({
        where: { userId },
        data: updates
      });
    }
    
    const limits = {
      free: { daily: 1, monthly: 1 },
      starter: { daily: 10, monthly: 20 },
      pro: { daily: 1000, monthly: 10000 }
    };
    
    const planLimits = limits[subscription.plan as keyof typeof limits] || limits.free;
    
    return NextResponse.json({
      plan: subscription.plan,
      questionsToday: updates.questionsToday ?? subscription.questionsToday,
      questionsThisMonth: updates.questionsThisMonth ?? subscription.questionsThisMonth,
      dailyLimit: planLimits.daily,
      monthlyLimit: planLimits.monthly,
      canAskQuestion: (updates.questionsToday ?? subscription.questionsToday) < planLimits.daily &&
                      (updates.questionsThisMonth ?? subscription.questionsThisMonth) < planLimits.monthly
    });
    
  } catch (error) {
    console.error('Error getting subscription status:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status' },
      { status: 500 }
    );
  }
}