import { config } from 'dotenv';
import { GeminiClient } from '../lib/gemini/client';

// Load environment variables
config({ path: './.env' });

console.log('🧪 Testing Gemini API Integration...\n');

async function testGeminiClient() {
  try {
    // Check for API key
    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY not found in environment variables');
      return;
    }
    console.log('✅ GEMINI_API_KEY found in environment');
    
    // Test 1: Initialize client
    console.log('\n1️⃣ Testing Gemini Client Initialization');
    const client = new GeminiClient();
    console.log('✅ Gemini client initialized');
    
    // Test 2: Token counting
    console.log('\n2️⃣ Testing Token Counting');
    const testText = 'How can I help my student with autism who experiences sensory overload in the classroom?';
    const tokenCount = await client.countTokens(testText);
    console.log(`✅ Token count for test text: ${tokenCount} tokens`);
    
    // Test 3: Question analysis
    console.log('\n3️⃣ Testing Question Analysis');
    const analysis = await client.analyzeQuestion(testText, { userType: 'teacher' });
    console.log('✅ Question analyzed successfully');
    console.log('   Analysis result:', typeof analysis === 'object' ? 'Structured data' : 'Text response');
    
    // Test 4: Knowledge search (with mock knowledge base)
    console.log('\n4️⃣ Testing Knowledge Search');
    const mockKnowledge = `
    SENSORY STRATEGIES:
    - Create quiet spaces in the classroom
    - Use noise-canceling headphones
    - Provide fidget tools
    - Implement movement breaks
    - Use visual schedules
    `;
    const searchResult = await client.searchKnowledge(
      'sensory overload strategies',
      mockKnowledge
    );
    console.log('✅ Knowledge search completed');
    console.log(`   Results length: ${searchResult.length} characters`);
    
    // Test 5: Response generation
    console.log('\n5️⃣ Testing Response Generation');
    const response = await client.generateResponse(
      testText,
      searchResult,
      [],
      'teacher'
    );
    console.log('✅ Response generated successfully');
    console.log(`   Response preview: ${response.substring(0, 100)}...`);
    
    // Test 6: Streaming (simulated)
    console.log('\n6️⃣ Testing Streaming Response');
    let streamedChunks = 0;
    await client.generateStreamingResponse(
      'What is a visual schedule?',
      'Visual schedules are tools that use pictures or symbols to show activities in sequence.',
      [],
      'parent',
      (chunk) => {
        streamedChunks++;
        process.stdout.write('.');
      }
    );
    console.log(`\n✅ Streaming completed with ${streamedChunks} chunks`);
    
    console.log('\n✨ All Gemini API tests passed successfully!');
  } catch (error: any) {
    console.error('\n❌ Gemini API test failed:', error.message);
    if (error.message?.includes('API key')) {
      console.log('💡 Make sure your GEMINI_API_KEY is valid and has access to Gemini 1.5 models');
    }
  }
}

testGeminiClient();