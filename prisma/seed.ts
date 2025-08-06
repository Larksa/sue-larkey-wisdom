import { PrismaClient, UserType } from '@prisma/client';

const prisma = new PrismaClient();

const quickQuestions = {
  TEACHER: [
    // Sensory & Environment
    'How can I help a student with sensory overload in my classroom?',
    'What strategies work for transitions between activities?',
    'How do I create visual schedules for my students?',
    'What are effective calm-down strategies for meltdowns?',
    'How can I set up a sensory corner in my classroom?',
    'What noise reduction strategies work best in classrooms?',
    
    // Behavior & Communication
    'How do I handle repetitive behaviors during lessons?',
    'What communication boards work best for non-verbal students?',
    'How can I support a student who scripts or echoes?',
    'What strategies help with attention and focus issues?',
    
    // Academic Support
    'How do I differentiate lessons for autistic learners?',
    'What are effective ways to teach social skills in class?',
    'How can I help with handwriting difficulties?',
    'What strategies work for group work participation?',
    
    // IEP & Planning
    'How do I write effective IEP goals for autism?',
    'What accommodations should I consider for testing?',
    'How can I track progress effectively?',
    'What data collection methods work best?',
  ],
  
  PARENT: [
    // Daily Routines
    'How can I help my child with homework routines?',
    'What strategies help with bedtime and sleep issues?',
    'How do I handle meltdowns at home?',
    'What social skills can I practice with my child?',
    'How can I prepare my child for changes in routine?',
    'What morning routine strategies work best?',
    
    // Communication & Social
    'How do I help my child make friends?',
    'What are effective ways to teach emotional regulation?',
    'How can I support language development at home?',
    'What play activities support social development?',
    
    // Sensory & Behavior
    'How do I manage food sensitivities and picky eating?',
    'What sensory activities can we do at home?',
    'How do I handle public meltdowns?',
    'What strategies help with toilet training?',
    
    // School & Community
    'How do I advocate for my child at school?',
    'What should I tell my child about their autism diagnosis?',
    'How can I prepare my child for medical appointments?',
    'What community activities are autism-friendly?',
  ],
  
  CARER: [
    // Building Relationships
    'How do I build trust with a child with autism?',
    'What are essential sensory tools to have available?',
    'How can I support communication development?',
    'What daily routines work best for consistency?',
    
    // Behavior Support
    'How do I respond to challenging behaviors?',
    'What de-escalation techniques are most effective?',
    'How can I identify triggers for meltdowns?',
    'What positive behavior support strategies work?',
    
    // Daily Care
    'How do I help with personal care routines?',
    'What strategies support independent living skills?',
    'How can I make transitions easier?',
    'What visual supports should I use?',
    
    // Family Support
    'How do I collaborate effectively with families?',
    'What information should I document daily?',
    'How can I support siblings of autistic children?',
    'What respite care strategies are most helpful?',
  ],
  
  PROFESSIONAL: [
    // Assessment & Intervention
    'What evidence-based interventions are most effective?',
    'How do I write effective IEP goals?',
    'What assessment tools are recommended?',
    'How can I support families effectively?',
    
    // Therapy Approaches
    'What sensory integration techniques work best?',
    'How do I implement social skills programs?',
    'What communication strategies are evidence-based?',
    'How can I measure intervention outcomes?',
    
    // Collaboration
    'How do I collaborate with multidisciplinary teams?',
    'What training should support staff receive?',
    'How can I advocate for inclusive practices?',
    'What are best practices for transition planning?',
    
    // Specific Interventions
    'How do I address executive function challenges?',
    'What strategies help with anxiety in autism?',
    'How can I support emotional regulation?',
    'What approaches work for behavior analysis?',
  ],
};

async function seed() {
  console.log('🌱 Starting seed...');
  
  // Clear existing quick questions
  await prisma.quickQuestion.deleteMany();
  console.log('✅ Cleared existing quick questions');
  
  // Insert quick questions for each user type
  for (const [userType, questions] of Object.entries(quickQuestions)) {
    console.log(`📝 Creating questions for ${userType}...`);
    
    const data = questions.map((question, index) => ({
      userType: userType as UserType,
      question,
      priority: Math.floor(Math.random() * 10), // Random priority for rotation
      category: index < 6 ? 'popular' : 'general',
      isActive: true,
    }));
    
    await prisma.quickQuestion.createMany({ data });
    console.log(`✅ Created ${questions.length} questions for ${userType}`);
  }
  
  const totalCount = await prisma.quickQuestion.count();
  console.log(`\n🎉 Seed completed! Created ${totalCount} quick questions total.`);
}

seed()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });