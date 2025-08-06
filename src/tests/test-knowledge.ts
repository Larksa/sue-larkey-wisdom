import { KnowledgeLoader } from '../lib/knowledge/loader';
import * as fs from 'fs/promises';
import * as path from 'path';

console.log('🧪 Testing Knowledge Loader...\n');

// First, create some sample knowledge files
async function createSampleKnowledge() {
  const knowledgeBase = './src/data/knowledge';
  
  // Sample course
  const sampleCourse = {
    id: 'course-001',
    title: 'Understanding Sensory Processing in Autism',
    description: 'Learn about sensory processing differences and strategies',
    modules: [
      {
        id: 'module-001',
        title: 'Introduction to Sensory Processing',
        content: 'Sensory processing refers to how the nervous system receives and responds to sensory information.',
        keyPoints: [
          'Eight sensory systems',
          'Sensory seeking vs avoiding',
          'Impact on daily life',
        ],
        practicalExamples: [
          'Using weighted blankets for deep pressure',
          'Creating quiet corners in classrooms',
        ],
        resources: [],
      },
    ],
    targetAudience: ['teacher', 'parent'],
    duration: '2 hours',
    objectives: [
      'Understand sensory processing differences',
      'Identify sensory triggers',
      'Implement sensory strategies',
    ],
  };
  
  // Sample template
  const sampleTemplate = {
    id: 'template-001',
    name: 'Sensory Break Card',
    type: 'visual-schedule',
    description: 'Visual card for requesting sensory breaks',
    fields: [
      {
        name: 'studentName',
        type: 'text',
        label: 'Student Name',
        required: true,
      },
      {
        name: 'breakType',
        type: 'select',
        label: 'Break Type',
        required: true,
        options: ['Movement', 'Quiet', 'Deep Pressure', 'Music'],
      },
    ],
    examples: [],
    instructions: 'Print and laminate for daily use',
  };
  
  // Create directories and files
  await fs.mkdir(path.join(knowledgeBase, 'courses'), { recursive: true });
  await fs.mkdir(path.join(knowledgeBase, 'templates'), { recursive: true });
  await fs.mkdir(path.join(knowledgeBase, 'metadata'), { recursive: true });
  
  await fs.writeFile(
    path.join(knowledgeBase, 'courses', 'sample-course.json'),
    JSON.stringify(sampleCourse, null, 2)
  );
  
  await fs.writeFile(
    path.join(knowledgeBase, 'templates', 'sample-template.json'),
    JSON.stringify(sampleTemplate, null, 2)
  );
  
  console.log('✅ Sample knowledge files created');
}

async function testKnowledgeLoader() {
  try {
    // Create sample files first
    await createSampleKnowledge();
    
    // Test 1: Initialize loader
    console.log('\n1️⃣ Testing Knowledge Loader Initialization');
    const loader = new KnowledgeLoader('./src/data/knowledge');
    console.log('✅ Loader initialized');
    
    // Test 2: Load courses
    console.log('\n2️⃣ Testing Course Loading');
    const courses = await loader.loadCourses();
    console.log(`✅ Loaded ${courses.length} course(s)`);
    if (courses.length > 0) {
      console.log(`   First course: ${courses[0].title}`);
    }
    
    // Test 3: Load templates
    console.log('\n3️⃣ Testing Template Loading');
    const templates = await loader.loadTemplates();
    console.log(`✅ Loaded ${templates.length} template(s)`);
    if (templates.length > 0) {
      console.log(`   First template: ${templates[0].name}`);
    }
    
    // Test 4: Build full context
    console.log('\n4️⃣ Testing Full Context Generation');
    await loader.buildIndex();
    const context = await loader.getFullContext();
    console.log(`✅ Generated context with ${context.length} characters`);
    console.log(`   Context preview: ${context.substring(0, 100)}...`);
    
    // Test 5: Get knowledge base
    console.log('\n5️⃣ Testing Knowledge Base Methods');
    const kb = loader.getKnowledgeBase();
    console.log(`✅ Knowledge base has ${kb.courses.length} courses, ${kb.templates.length} templates`);
    
    console.log('\n✨ Knowledge Loader tests passed successfully!');
  } catch (error) {
    console.error('❌ Error in knowledge loader test:', error);
  }
}

testKnowledgeLoader();