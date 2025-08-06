'use client';

interface QuickQuestionsProps {
  userType: 'teacher' | 'parent' | 'carer' | 'professional';
  onSelectQuestion: (question: string) => void;
}

const quickQuestions = {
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
  const questions = quickQuestions[userType] || quickQuestions.teacher;

  return (
    <div className="px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Questions for {userType === 'teacher' ? 'Teachers' : userType === 'parent' ? 'Parents' : userType === 'carer' ? 'Carers' : 'Professionals'}
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {questions.map((question, index) => (
            <button
              key={index}
              onClick={() => onSelectQuestion(question)}
              className="text-left p-4 bg-white border border-gray-200 rounded-lg hover:border-purple-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 text-sm font-semibold">
                    {index + 1}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{question}</p>
              </div>
            </button>
          ))}
        </div>
        
        <div className="mt-8 p-4 bg-purple-50 rounded-lg">
          <p className="text-sm text-purple-900">
            💡 <strong>Tip:</strong> You can ask follow-up questions to get more specific strategies tailored to your situation.
          </p>
        </div>
      </div>
    </div>
  );
}