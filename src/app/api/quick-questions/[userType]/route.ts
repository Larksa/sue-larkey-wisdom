import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, UserType } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { userType: string } }
) {
  try {
    const userType = params.userType.toUpperCase() as UserType;
    
    // Validate user type
    if (!['TEACHER', 'PARENT', 'CARER', 'PROFESSIONAL'].includes(userType)) {
      return NextResponse.json(
        { error: 'Invalid user type' },
        { status: 400 }
      );
    }
    
    // Get all active questions for this user type
    const allQuestions = await prisma.quickQuestion.findMany({
      where: {
        userType,
        isActive: true,
      },
      orderBy: [
        { priority: 'desc' },
        { usageCount: 'asc' },
        { lastUsedAt: 'asc' },
      ],
    });
    
    if (allQuestions.length === 0) {
      return NextResponse.json({ questions: [] });
    }
    
    // Select 4 questions with some randomization
    // Mix popular (high priority) with less used questions
    const selectedQuestions = [];
    const popularQuestions = allQuestions.filter(q => q.category === 'popular');
    const generalQuestions = allQuestions.filter(q => q.category !== 'popular');
    
    // Try to get 2 popular and 2 general questions
    const popularSample = popularQuestions
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);
    
    const generalSample = generalQuestions
      .sort(() => 0.5 - Math.random())
      .slice(0, 2);
    
    selectedQuestions.push(...popularSample, ...generalSample);
    
    // If we don't have enough, fill from all questions
    if (selectedQuestions.length < 4) {
      const remaining = allQuestions
        .filter(q => !selectedQuestions.find(sq => sq.id === q.id))
        .sort(() => 0.5 - Math.random())
        .slice(0, 4 - selectedQuestions.length);
      
      selectedQuestions.push(...remaining);
    }
    
    // Shuffle final selection
    const shuffled = selectedQuestions
      .slice(0, 4)
      .sort(() => 0.5 - Math.random())
      .map(q => ({
        id: q.id,
        question: q.question,
        category: q.category,
      }));
    
    // Update usage stats asynchronously (don't wait)
    const questionIds = shuffled.map(q => q.id);
    prisma.quickQuestion.updateMany({
      where: { id: { in: questionIds } },
      data: {
        usageCount: { increment: 1 },
        lastUsedAt: new Date(),
      },
    }).catch(console.error);
    
    return NextResponse.json({ 
      questions: shuffled,
      userType: userType.toLowerCase(),
    });
    
  } catch (error) {
    console.error('Error fetching quick questions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}