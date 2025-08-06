import { 
  AgentCategory, 
  AgentId, 
  QuestionContext 
} from '@/lib/types/agents';
import { 
  SubscriptionTier, 
  SUBSCRIPTION_PLANS 
} from '@/lib/types/subscription';
import { 
  ChatMessage, 
  ChatSession, 
  StudentProfile 
} from '@/lib/types/chat';

console.log('🧪 Testing TypeScript Types...\n');

// Test 1: Agent Types
console.log('1️⃣ Testing Agent Types');
const testContext: QuestionContext = {
  question: 'How can I help my student with sensory overload?',
  userType: 'teacher',
  sessionId: 'test-session-123',
  userId: 'test-user-456',
  subscriptionTier: 'pro',
};
console.log('✅ QuestionContext created:', testContext.question);

// Test 2: Subscription Plans
console.log('\n2️⃣ Testing Subscription Plans');
Object.entries(SUBSCRIPTION_PLANS).forEach(([tier, plan]) => {
  console.log(`  ${tier.toUpperCase()} Plan:`);
  console.log(`    - Price: $${plan.price}/${plan.interval}`);
  console.log(`    - Daily Questions: ${plan.limits.questionsPerDay}`);
  console.log(`    - Available Agents: ${plan.limits.agentsAvailable}`);
});

// Test 3: Chat Types
console.log('\n3️⃣ Testing Chat Types');
const testMessage: ChatMessage = {
  id: 'msg-789',
  role: 'user',
  content: 'What strategies can help with executive function?',
  timestamp: new Date(),
  metadata: {
    userType: 'parent',
    confidence: 0.95,
  },
};
console.log('✅ ChatMessage created:', testMessage.content.substring(0, 50) + '...');

// Test 4: Student Profile
console.log('\n4️⃣ Testing Student Profile');
const testProfile: StudentProfile = {
  age: 8,
  grade: '3rd',
  diagnosis: ['Autism Spectrum Disorder'],
  strengths: ['Visual learning', 'Pattern recognition'],
  challenges: ['Transitions', 'Sensory processing'],
  currentSupports: ['Visual schedules', 'Noise-canceling headphones'],
  communicationLevel: 'verbal',
  sensoryNeeds: ['Deep pressure', 'Quiet spaces'],
};
console.log('✅ StudentProfile created for age', testProfile.age);

console.log('\n✨ All type tests passed successfully!');