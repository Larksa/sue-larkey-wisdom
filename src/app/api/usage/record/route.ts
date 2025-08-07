import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, tokens } = body;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    // Get or create subscription
    let subscription = await prisma.subscription.findUnique({
      where: { userId }
    });
    
    if (!subscription) {
      subscription = await prisma.subscription.create({
        data: {
          userId,
          plan: 'FREE',
          questionsToday: 0,
          questionsThisMonth: 0,
          resetDaily: new Date(Date.now() + 24 * 60 * 60 * 1000),
          resetMonthly: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1),
          currentPeriodEnd: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1) // Add required field
        }
      });
    }
    
    // Check if resets are needed
    const now = new Date();
    const updates: any = {};
    
    if (subscription.resetDaily < now) {
      updates.questionsToday = 1;
      updates.resetDaily = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    } else {
      updates.questionsToday = subscription.questionsToday + 1;
    }
    
    if (subscription.resetMonthly < now) {
      updates.questionsThisMonth = 1;
      updates.resetMonthly = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    } else {
      updates.questionsThisMonth = subscription.questionsThisMonth + 1;
    }
    
    // Update subscription with new counts
    const updatedSubscription = await prisma.subscription.update({
      where: { userId },
      data: updates
    });
    
    // Create usage record
    await prisma.usage.create({
      data: {
        userId,
        questionCount: 1,
        tokensUsed: tokens || 0,
        date: now
      }
    });
    
    return NextResponse.json({
      success: true,
      questionsToday: updatedSubscription.questionsToday,
      questionsThisMonth: updatedSubscription.questionsThisMonth
    });
    
  } catch (error) {
    console.error('Error recording usage:', error);
    return NextResponse.json(
      { error: 'Failed to record usage' },
      { status: 500 }
    );
  }
}