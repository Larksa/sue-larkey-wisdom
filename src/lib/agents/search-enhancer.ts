import { KnowledgeBase } from '@/lib/types/knowledge';

interface SearchPerspective {
  name: string;
  keywords: string[];
  questions: string[];
  focusAreas: string[];
}

interface EnhancedSearchQuery {
  original: string;
  perspectives: SearchPerspective[];
  expandedQueries: string[];
  topicFocus: string[];
}

export class SearchEnhancer {
  private perspectives: SearchPerspective[] = [
    {
      name: 'sensory',
      keywords: ['sensory', 'touch', 'sound', 'visual', 'smell', 'taste', 'texture', 'noise', 'light', 'fidget', 'stim'],
      questions: [
        'What sensory tools or strategies might help?',
        'Are there sensory triggers to consider?',
        'What sensory supports could be provided?'
      ],
      focusAreas: ['sensory tools', 'sensory breaks', 'sensory environment', 'sensory regulation']
    },
    {
      name: 'behavioral',
      keywords: ['behavior', 'behaviour', 'meltdown', 'tantrum', 'aggression', 'hitting', 'biting', 'running', 'escape'],
      questions: [
        'What might be triggering this behavior?',
        'What replacement behaviors could work?',
        'How can we prevent or reduce this behavior?'
      ],
      focusAreas: ['behavior management', 'positive behavior support', 'replacement behaviors', 'triggers']
    },
    {
      name: 'communication',
      keywords: ['communication', 'speech', 'language', 'verbal', 'non-verbal', 'AAC', 'PECS', 'signing', 'social'],
      questions: [
        'How can we improve communication?',
        'What communication supports are needed?',
        'Are there communication barriers to address?'
      ],
      focusAreas: ['communication tools', 'social scripts', 'visual communication', 'AAC systems']
    },
    {
      name: 'environmental',
      keywords: ['classroom', 'home', 'environment', 'space', 'setup', 'structure', 'routine', 'schedule', 'transition'],
      questions: [
        'How can we modify the environment?',
        'What environmental changes would help?',
        'Are there environmental triggers?'
      ],
      focusAreas: ['classroom setup', 'home modifications', 'visual schedules', 'structured routines']
    },
    {
      name: 'emotional',
      keywords: ['anxiety', 'emotion', 'feeling', 'stress', 'worry', 'fear', 'angry', 'frustrated', 'overwhelmed'],
      questions: [
        'What emotional regulation strategies could help?',
        'How can we reduce anxiety?',
        'What calming techniques work?'
      ],
      focusAreas: ['emotional regulation', 'anxiety management', 'calming strategies', 'coping skills']
    },
    {
      name: 'learning',
      keywords: ['learning', 'academic', 'homework', 'school', 'reading', 'writing', 'math', 'attention', 'focus'],
      questions: [
        'What learning accommodations are needed?',
        'How can we adapt the curriculum?',
        'What teaching strategies work best?'
      ],
      focusAreas: ['learning accommodations', 'teaching strategies', 'curriculum adaptations', 'focus tools']
    },
    {
      name: 'social',
      keywords: ['social', 'friend', 'peer', 'play', 'interaction', 'relationship', 'group', 'sharing', 'turn-taking'],
      questions: [
        'How can we support social interactions?',
        'What social skills need development?',
        'How can we facilitate friendships?'
      ],
      focusAreas: ['social skills', 'peer interactions', 'friendship building', 'social groups']
    },
    {
      name: 'daily-living',
      keywords: ['toilet', 'toileting', 'eating', 'sleeping', 'dressing', 'hygiene', 'self-care', 'independence'],
      questions: [
        'What daily living skills need support?',
        'How can we build independence?',
        'What visual supports would help with routines?'
      ],
      focusAreas: ['toileting strategies', 'eating support', 'sleep routines', 'self-care skills']
    }
  ];

  analyzeQuestion(question: string, userType: string): EnhancedSearchQuery {
    const questionLower = question.toLowerCase();
    const relevantPerspectives = this.identifyRelevantPerspectives(questionLower);
    const expandedQueries = this.generateExpandedQueries(question, relevantPerspectives, userType);
    const topicFocus = this.extractTopics(questionLower);

    return {
      original: question,
      perspectives: relevantPerspectives,
      expandedQueries,
      topicFocus
    };
  }

  private identifyRelevantPerspectives(questionLower: string): SearchPerspective[] {
    const relevant: SearchPerspective[] = [];
    
    // Always include at least 2-3 perspectives for diversity
    let matchCount = 0;
    
    for (const perspective of this.perspectives) {
      let isRelevant = false;
      
      // Check if any keywords match
      for (const keyword of perspective.keywords) {
        if (questionLower.includes(keyword)) {
          isRelevant = true;
          matchCount++;
          break;
        }
      }
      
      if (isRelevant) {
        relevant.push(perspective);
      }
    }
    
    // If we have fewer than 3 perspectives, add complementary ones
    if (relevant.length < 3) {
      // Always consider sensory and environmental as they apply broadly
      if (!relevant.find(p => p.name === 'sensory')) {
        relevant.push(this.perspectives.find(p => p.name === 'sensory')!);
      }
      if (!relevant.find(p => p.name === 'environmental')) {
        relevant.push(this.perspectives.find(p => p.name === 'environmental')!);
      }
      if (relevant.length < 3 && !relevant.find(p => p.name === 'emotional')) {
        relevant.push(this.perspectives.find(p => p.name === 'emotional')!);
      }
    }
    
    return relevant.slice(0, 5); // Limit to 5 perspectives max
  }

  private generateExpandedQueries(
    originalQuestion: string, 
    perspectives: SearchPerspective[],
    userType: string
  ): string[] {
    const queries: string[] = [originalQuestion];
    
    // Add perspective-specific queries
    for (const perspective of perspectives) {
      // Add a query that combines the original with the perspective
      queries.push(`${originalQuestion} - ${perspective.name} strategies and supports`);
      
      // Add specific questions from this perspective
      const relevantQuestion = perspective.questions[0];
      queries.push(`For "${originalQuestion}": ${relevantQuestion}`);
    }
    
    // Add user-type specific queries
    if (userType === 'teacher') {
      queries.push(`${originalQuestion} - classroom strategies and accommodations`);
    } else if (userType === 'parent') {
      queries.push(`${originalQuestion} - home strategies and family support`);
    }
    
    // Add a query for practical tools and products
    queries.push(`${originalQuestion} - practical tools, products, and resources`);
    
    // Add a query for alternative approaches
    queries.push(`${originalQuestion} - alternative strategies and lesser-known approaches`);
    
    return queries;
  }

  private extractTopics(questionLower: string): string[] {
    const topics: string[] = [];
    
    // Common autism-related topics to look for
    const topicKeywords = {
      'transitions': ['transition', 'change', 'moving', 'switching'],
      'sensory': ['sensory', 'touch', 'sound', 'noise', 'texture'],
      'behavior': ['behavior', 'behaviour', 'meltdown', 'tantrum'],
      'communication': ['talking', 'speech', 'communication', 'language'],
      'social': ['friend', 'social', 'peer', 'play'],
      'anxiety': ['anxiety', 'worried', 'stress', 'nervous'],
      'routine': ['routine', 'schedule', 'structure', 'predictable'],
      'school': ['school', 'classroom', 'teacher', 'learning'],
      'home': ['home', 'family', 'parent', 'sibling'],
      'eating': ['eating', 'food', 'meal', 'picky'],
      'sleeping': ['sleep', 'bedtime', 'night'],
      'toileting': ['toilet', 'bathroom', 'potty']
    };
    
    for (const [topic, keywords] of Object.entries(topicKeywords)) {
      for (const keyword of keywords) {
        if (questionLower.includes(keyword)) {
          topics.push(topic);
          break;
        }
      }
    }
    
    // If no specific topics found, add general support
    if (topics.length === 0) {
      topics.push('general-support');
    }
    
    return topics;
  }

  generateSearchPrompts(query: EnhancedSearchQuery): string[] {
    const prompts: string[] = [];
    
    // Create focused search prompts for each expanded query
    for (const expandedQuery of query.expandedQueries) {
      prompts.push(`
Search the Sue Larkey knowledge base for:
"${expandedQuery}"

Focus on finding:
- Specific strategies and techniques
- Real examples and anecdotes from workshops
- Product recommendations and tools
- Age-specific approaches
- Alternative or lesser-known solutions

Extract content that directly addresses this query with practical, actionable advice.
      `);
    }
    
    return prompts;
  }

  combineSearchResults(results: string[]): string {
    // Combine and deduplicate results from multiple searches
    const combined = new Set<string>();
    const sections: string[] = [];
    
    for (const result of results) {
      // Parse out unique strategies and avoid duplicates
      const lines = result.split('\n');
      for (const line of lines) {
        if (line.trim() && !combined.has(line.trim())) {
          combined.add(line.trim());
          sections.push(line);
        }
      }
    }
    
    return sections.join('\n');
  }
}

export function getSearchEnhancer(): SearchEnhancer {
  return new SearchEnhancer();
}