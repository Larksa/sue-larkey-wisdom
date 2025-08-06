'use client';

import { useState, useEffect } from 'react';

interface QuickQuestionsProps {
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  onSelectQuestion: (question: string) => void;
}

interface QuickQuestion {
  id: string;
  question: string;
  category?: string;
}

// Fallback questions if API fails
const fallbackQuestions = {
  teacher: [
    'How can I help a student with sensory overload in my classroom?',
    'What strategies work for transitions between activities?',
    'How do I create visual schedules for my students?',
    'What are effective calm-down strategies for meltdowns?',
  ],
  parent: [
    'How can I help my child with homework routines?',
    'What strategies help with bedtime and sleep issues?',
    'How do I handle meltdowns at home?',
    'What social skills can I practice with my child?',
  ],
  carer: [
    'How do I build trust with a child with autism?',
    'What are essential sensory tools to have available?',
    'How can I support communication development?',
    'What daily routines work best for consistency?',
  ],
  professional: [
    'What evidence-based interventions are most effective?',
    'How do I write effective IEP goals?',
    'What assessment tools are recommended?',
    'How can I support families effectively?',
  ],
};

export function QuickQuestions({ userType, onSelectQuestion }: QuickQuestionsProps) {
  const [questions, setQuestions] = useState<QuickQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      const cacheKey = `quick-questions-${userType}`;
      const cacheExpiry = `quick-questions-${userType}-expiry`;
      
      // Check cache first
      const cached = localStorage.getItem(cacheKey);
      const expiry = localStorage.getItem(cacheExpiry);
      
      if (cached && expiry && new Date().getTime() < parseInt(expiry)) {
        try {
          setQuestions(JSON.parse(cached));
          setIsLoading(false);
          return;
        } catch (e) {
          console.error('Failed to parse cached questions:', e);
        }
      }
      
      // Fetch from API
      try {
        const response = await fetch(`/api/quick-questions/${userType}`);
        if (response.ok) {
          const data = await response.json();
          const fetchedQuestions = data.questions || [];
          
          if (fetchedQuestions.length > 0) {
            setQuestions(fetchedQuestions);
            
            // Cache for 24 hours
            localStorage.setItem(cacheKey, JSON.stringify(fetchedQuestions));
            localStorage.setItem(
              cacheExpiry,
              (new Date().getTime() + 24 * 60 * 60 * 1000).toString()
            );
          } else {
            // Use fallback if no questions from API
            setQuestions(
              fallbackQuestions[userType].map((q, i) => ({
                id: `fallback-${i}`,
                question: q,
              }))
            );
          }
        } else {
          throw new Error('Failed to fetch questions');
        }
      } catch (error) {
        console.error('Error fetching quick questions:', error);
        // Use fallback questions
        setQuestions(
          fallbackQuestions[userType].map((q, i) => ({
            id: `fallback-${i}`,
            question: q,
          }))
        );
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchQuestions();
  }, [userType]);

  return (
    <div className="px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Questions for {userType === 'teacher' ? 'Teachers' : userType === 'parent' ? 'Parents' : userType === 'carer' ? 'Carers' : 'Professionals'}
        </h2>
        
        {isLoading ? (
          <div className="grid gap-3 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-4 bg-gray-100 rounded-lg animate-pulse"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {questions.map((q, index) => (
              <button
                key={q.id}
                onClick={() => onSelectQuestion(q.question)}
                className="text-left p-4 bg-white border border-gray-200 rounded-lg hover:border-purple-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 text-sm font-semibold">
                      {index + 1}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{q.question}</p>
                </div>
              </button>
            ))}
          </div>
        )}
        
        <div className="mt-8 p-4 bg-purple-50 rounded-lg">
          <p className="text-sm text-purple-900">
            💡 <strong>Tip:</strong> You can ask follow-up questions to get more specific strategies tailored to your situation.
          </p>
        </div>
      </div>
    </div>
  );
}