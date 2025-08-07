import * as fs from 'fs/promises';
import * as path from 'path';
import { 
  KnowledgeBase, 
  Course, 
  Book, 
  Template, 
  KnowledgeMetadata,
  KnowledgeSearchResult,
  KnowledgeLoader as IKnowledgeLoader
} from '@/lib/types/knowledge';

interface ContentSource {
  type: 'book' | 'course' | 'template' | 'tipsheet';
  title: string;
  filename: string;
  content: string;
  metadata?: {
    author?: string;
    year?: string;
    category?: string;
    topics?: string[];
  };
}

interface TipSheet {
  id: string;
  title: string;
  filename: string;
  category: string;
  topics: string[];
  url?: string;
  content?: string;
}

export class EnhancedKnowledgeLoader implements IKnowledgeLoader {
  private basePath: string;
  private courses: Course[] = [];
  private books: Book[] = [];
  private templates: Template[] = [];
  private tipSheets: TipSheet[] = [];
  private metadata: KnowledgeMetadata[] = [];
  private contentSources: ContentSource[] = [];
  private fullContext: string = '';
  private sueLarkeyPatterns: {
    strategies: any[];
    phrases: string[];
    examples: string[];
    references: any[];
  } = {
    strategies: [],
    phrases: [],
    examples: [],
    references: []
  };
  
  constructor(basePath: string = './src/data/knowledge') {
    this.basePath = basePath;
  }
  
  async loadCourses(): Promise<Course[]> {
    const coursesPath = path.join(this.basePath, 'courses');
    
    try {
      const files = await fs.readdir(coursesPath);
      
      // Load JSON courses
      const jsonFiles = files.filter(f => f.endsWith('.json'));
      for (const file of jsonFiles) {
        const content = await fs.readFile(path.join(coursesPath, file), 'utf-8');
        const course = JSON.parse(content) as Course;
        this.courses.push(course);
      }
      
      // Load text-based courses
      const textFiles = files.filter(f => f.endsWith('.txt'));
      for (const file of textFiles) {
        const content = await fs.readFile(path.join(coursesPath, file), 'utf-8');
        const courseTitle = file.replace('.txt', '').replace(/_/g, ' ');
        
        // Parse course content and create structured course
        const course: Course = {
          id: `course-${file}`,
          title: courseTitle,
          description: `Course content from ${courseTitle}`,
          targetAudience: ['teachers', 'parents', 'carers'],
          objectives: this.extractObjectivesFromText(content),
          modules: this.parseTextIntoModules(content, courseTitle),
        };
        
        this.courses.push(course);
        
        // Store as content source for attribution
        this.contentSources.push({
          type: 'course',
          title: courseTitle,
          filename: file,
          content: content,
          metadata: {
            topics: this.extractTopicsFromContent(content)
          }
        });
      }
    } catch (error) {
      console.warn('Error loading courses:', error);
    }
    
    return this.courses;
  }
  
  async loadBooks(): Promise<Book[]> {
    const booksPath = path.join(this.basePath, 'books');
    
    try {
      const files = await fs.readdir(booksPath);
      
      // Load JSON books
      const jsonFiles = files.filter(f => f.endsWith('.json'));
      for (const file of jsonFiles) {
        const content = await fs.readFile(path.join(booksPath, file), 'utf-8');
        const book = JSON.parse(content) as Book;
        this.books.push(book);
      }
      
      // Load text-based books
      const textFiles = files.filter(f => f.endsWith('.txt'));
      for (const file of textFiles) {
        const content = await fs.readFile(path.join(booksPath, file), 'utf-8');
        const bookTitle = file.replace('.txt', '').replace(/_/g, ' ');
        
        // Create structured book from text
        const book: Book = {
          id: `book-${file}`,
          title: bookTitle,
          author: 'Sue Larkey',
          isbn: '',
          publicationYear: this.extractYearFromTitle(bookTitle) || 2024,
          summary: this.extractSummaryFromContent(content),
          chapters: this.parseTextIntoChapters(content, bookTitle),
        };
        
        this.books.push(book);
        
        // Store as content source for attribution
        this.contentSources.push({
          type: 'book',
          title: bookTitle,
          filename: file,
          content: content,
          metadata: {
            author: 'Sue Larkey',
            year: book.publicationYear.toString(),
            topics: this.extractTopicsFromContent(content)
          }
        });
      }
    } catch (error) {
      console.warn('Error loading books:', error);
    }
    
    return this.books;
  }
  
  async loadTemplates(): Promise<Template[]> {
    const templatesPath = path.join(this.basePath, 'templates');
    
    try {
      const files = await fs.readdir(templatesPath);
      
      // Load JSON templates
      const jsonFiles = files.filter(f => f.endsWith('.json'));
      for (const file of jsonFiles) {
        const content = await fs.readFile(path.join(templatesPath, file), 'utf-8');
        const template = JSON.parse(content) as Template;
        this.templates.push(template);
      }
      
      // Track PDF tip sheets
      const pdfFiles = files.filter(f => f.endsWith('.pdf'));
      for (const file of pdfFiles) {
        const title = file.replace('.pdf', '').replace(/_/g, ' ');
        
        const tipSheet: TipSheet = {
          id: `tipsheet-${file}`,
          title: title,
          filename: file,
          category: this.categorizeFromTitle(title),
          topics: this.extractTopicsFromTitle(title),
          url: `/api/tipsheets/${file}`, // API route to serve PDFs
        };
        
        this.tipSheets.push(tipSheet);
        
        // Store reference for attribution
        this.contentSources.push({
          type: 'tipsheet',
          title: title,
          filename: file,
          content: `Tip Sheet: ${title}`,
          metadata: {
            category: tipSheet.category,
            topics: tipSheet.topics
          }
        });
      }
    } catch (error) {
      console.warn('Error loading templates:', error);
    }
    
    return this.templates;
  }
  
  async buildIndex(): Promise<void> {
    await Promise.all([
      this.loadCourses(),
      this.loadBooks(),
      this.loadTemplates(),
      this.loadMetadata(),
    ]);
    
    // Extract Sue Larkey patterns from all content
    this.extractAllPatterns();
    
    this.fullContext = this.buildFullContext();
  }
  
  private buildFullContext(): string {
    const sections: string[] = [];
    
    sections.push('=== SUE LARKEY KNOWLEDGE BASE ===\n');
    sections.push('CRITICAL: You must ONLY use information from this knowledge base.\n');
    sections.push('ALWAYS cite sources using [Source: "Title"] format in your responses.\n');
    sections.push('If asked about something not in this knowledge base, say you don\'t have that information in your materials.\n\n');
    
    // Add content sources
    if (this.contentSources.length > 0) {
      sections.push('\n=== AVAILABLE SOURCES ===\n');
      this.contentSources.forEach(source => {
        sections.push(`- ${source.type.toUpperCase()}: "${source.title}"`);
      });
    }
    
    // Add course content with clear source attribution
    if (this.courses.length > 0) {
      sections.push('\n\n=== PROFESSIONAL DEVELOPMENT COURSES ===\n');
      this.courses.forEach(course => {
        sections.push(`\n[COURSE SOURCE: "${course.title}"]`);
        sections.push(`Course ID: ${course.id}`);
        sections.push(`Description: ${course.description}`);
        sections.push(`Target Audience: ${course.targetAudience.join(', ')}`);
        sections.push(`CITE AS: [Source: "${course.title}"]`);
        
        course.modules.forEach(module => {
          sections.push(`\n  MODULE: ${module.title}`);
          sections.push(`  Content: ${module.content}`);
          if (module.keyPoints.length > 0) {
            sections.push(`  Key Points: ${module.keyPoints.join('; ')}`);
          }
        });
      });
    }
    
    // Add book content with clear source attribution
    if (this.books.length > 0) {
      sections.push('\n\n=== PUBLISHED BOOKS ===\n');
      this.books.forEach(book => {
        sections.push(`\n[BOOK SOURCE: "${book.title}"]`);
        sections.push(`Book ID: ${book.id}`);
        sections.push(`Author: ${book.author}`);
        sections.push(`Year: ${book.publicationYear}`);
        sections.push(`CITE AS: [Source: "${book.title}"]`);
        sections.push(`Summary: ${book.summary}`);
        
        book.chapters.forEach(chapter => {
          sections.push(`\n  CHAPTER ${chapter.number}: ${chapter.title}`);
          sections.push(`  Content Preview: ${chapter.content.substring(0, 500)}...`);
        });
      });
    }
    
    // Add tip sheets
    if (this.tipSheets.length > 0) {
      sections.push('\n\n=== TIP SHEETS AVAILABLE ===\n');
      this.tipSheets.forEach(sheet => {
        sections.push(`\nTIP SHEET: ${sheet.title}`);
        sections.push(`Category: ${sheet.category}`);
        sections.push(`Topics: ${sheet.topics.join(', ')}`);
        sections.push(`Link: ${sheet.url}`);
      });
    }
    
    // Add full text content for searching with clear source markers
    sections.push('\n\n=== FULL TEXT CONTENT FOR SEARCH ===\n');
    sections.push('Each section below is marked with its source. Use these exact source titles when citing.\n\n');
    
    this.contentSources.forEach(source => {
      sections.push(`\n========================================`);
      sections.push(`\n[BEGIN SOURCE: "${source.title}"]`);
      sections.push(`\n[TYPE: ${source.type.toUpperCase()}]`);
      sections.push(`\n========================================\n`);
      sections.push(source.content.substring(0, 10000)); // Limit per source for context window
      sections.push(`\n========================================`);
      sections.push(`\n[END SOURCE: "${source.title}"]`);
      sections.push(`\n========================================\n`);
    });
    
    return sections.join('\n');
  }
  
  async getFullContext(): Promise<string> {
    if (!this.fullContext) {
      await this.buildIndex();
    }
    return this.fullContext;
  }
  
  getSourceAttribution(content: string): string[] {
    const attributions: string[] = [];
    
    // Check which sources contain this content
    this.contentSources.forEach(source => {
      if (source.content.toLowerCase().includes(content.toLowerCase().substring(0, 100))) {
        attributions.push(`${source.type}: "${source.title}"`);
      }
    });
    
    return attributions;
  }
  
  getRelevantTipSheets(topics: string[]): TipSheet[] {
    return this.tipSheets.filter(sheet => 
      sheet.topics.some(topic => 
        topics.some(t => t.toLowerCase().includes(topic.toLowerCase()))
      )
    );
  }
  
  /**
   * Extract Sue Larkey's specific language patterns and strategies
   */
  extractSueLarkeyPatterns(content: string) {
    return {
      strategies: this.extractNumberedStrategies(content),
      phrases: this.extractKeyPhrases(content),
      examples: this.extractRealExamples(content),
      references: this.extractPageReferences(content)
    };
  }
  
  /**
   * Map content to Sue's problem-solving framework
   */
  mapToFramework(content: string) {
    return {
      meltdownStrategies: this.findMeltdownContent(content),
      sensoryStrategies: this.findSensoryContent(content),
      communicationStrategies: this.findCommunicationContent(content),
      environmentalMods: this.findEnvironmentalContent(content)
    };
  }
  
  private extractAllPatterns() {
    // Extract patterns from all content sources
    this.contentSources.forEach(source => {
      const patterns = this.extractSueLarkeyPatterns(source.content);
      this.sueLarkeyPatterns.strategies.push(...patterns.strategies);
      this.sueLarkeyPatterns.phrases.push(...patterns.phrases);
      this.sueLarkeyPatterns.examples.push(...patterns.examples);
      this.sueLarkeyPatterns.references.push(...patterns.references);
    });
  }
  
  private extractNumberedStrategies(content: string): any[] {
    const strategies = [];
    const strategyPattern = /Strategy (\d+)[:\s]+([^\n]+)/gi;
    const matches = content.matchAll(strategyPattern);
    
    for (const match of matches) {
      strategies.push({
        number: parseInt(match[1]),
        description: match[2].trim()
      });
    }
    
    return strategies;
  }
  
  private extractKeyPhrases(content: string): string[] {
    const phrases = [];
    const suePhrasesPatterns = [
      /one of my [\w\s]+ (children|boys|girls|students)/gi,
      /can you imagine/gi,
      /change the structure, not the child/gi,
      /choose your battles/gi,
      /this is gold/gi,
      /game changer/gi
    ];
    
    suePhrasesPatterns.forEach(pattern => {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        phrases.push(match[0]);
      }
    });
    
    return [...new Set(phrases)]; // Remove duplicates
  }
  
  private extractRealExamples(content: string): string[] {
    const examples = [];
    const examplePattern = /(I had a|One of my|A teacher|A parent|In my workshop)[^.]+\./gi;
    const matches = content.matchAll(examplePattern);
    
    for (const match of matches) {
      examples.push(match[0]);
    }
    
    return examples.slice(0, 20); // Limit to 20 examples
  }
  
  private extractPageReferences(content: string): any[] {
    const references = [];
    const pagePattern = /(page|Page)\s+(\d+)/gi;
    const matches = content.matchAll(pagePattern);
    
    for (const match of matches) {
      references.push({
        page: parseInt(match[2]),
        context: content.substring(Math.max(0, match.index - 50), match.index + 50)
      });
    }
    
    return references;
  }
  
  private findMeltdownContent(content: string): string[] {
    const results = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.toLowerCase().includes('meltdown') || 
          line.toLowerCase().includes('shutdown') ||
          line.toLowerCase().includes('overwhelm')) {
        results.push(line.trim());
      }
    });
    
    return results;
  }
  
  private findSensoryContent(content: string): string[] {
    const results = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.toLowerCase().includes('sensory') || 
          line.toLowerCase().includes('touch') ||
          line.toLowerCase().includes('noise') ||
          line.toLowerCase().includes('texture')) {
        results.push(line.trim());
      }
    });
    
    return results;
  }
  
  private findCommunicationContent(content: string): string[] {
    const results = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.toLowerCase().includes('communication') || 
          line.toLowerCase().includes('verbal') ||
          line.toLowerCase().includes('visual support') ||
          line.toLowerCase().includes('aac')) {
        results.push(line.trim());
      }
    });
    
    return results;
  }
  
  private findEnvironmentalContent(content: string): string[] {
    const results = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.toLowerCase().includes('environment') || 
          line.toLowerCase().includes('classroom') ||
          line.toLowerCase().includes('structure') ||
          line.toLowerCase().includes('routine')) {
        results.push(line.trim());
      }
    });
    
    return results;
  }
  
  getSueLarkeyPatterns() {
    return this.sueLarkeyPatterns;
  }
  
  // Helper methods
  private extractObjectivesFromText(content: string): string[] {
    const objectives: string[] = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.toLowerCase().includes('objective') || 
          line.toLowerCase().includes('goal') ||
          line.toLowerCase().includes('learn')) {
        objectives.push(line.trim());
      }
    });
    
    return objectives.slice(0, 5); // Limit to 5 objectives
  }
  
  private parseTextIntoModules(content: string, courseTitle: string): any[] {
    const modules: any[] = [];
    const sections = content.split(/\[[\d:]+\]/); // Split by timestamp
    
    sections.forEach((section, index) => {
      if (section.trim()) {
        modules.push({
          id: `module-${index}`,
          title: `Section ${index + 1}`,
          content: section.trim().substring(0, 2000),
          keyPoints: this.extractKeyPoints(section),
          practicalExamples: [],
          resources: []
        });
      }
    });
    
    return modules.slice(0, 10); // Limit modules
  }
  
  private parseTextIntoChapters(content: string, bookTitle: string): any[] {
    const chapters: any[] = [];
    const sections = content.split(/Chapter \d+|CHAPTER \d+|Section \d+/i);
    
    sections.forEach((section, index) => {
      if (section.trim() && index > 0) {
        chapters.push({
          number: index,
          title: `Chapter ${index}`,
          content: section.trim(),
          keyTakeaways: this.extractKeyPoints(section),
          practicalApplications: []
        });
      }
    });
    
    return chapters.length > 0 ? chapters : [{
      number: 1,
      title: 'Full Content',
      content: content,
      keyTakeaways: this.extractKeyPoints(content),
      practicalApplications: []
    }];
  }
  
  private extractKeyPoints(content: string): string[] {
    const keyPoints: string[] = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.includes('•') || line.includes('-') || line.includes('*')) {
        keyPoints.push(line.replace(/[•\-*]/, '').trim());
      }
    });
    
    return keyPoints.slice(0, 5);
  }
  
  private extractTopicsFromContent(content: string): string[] {
    const topics = new Set<string>();
    const keywords = [
      'sensory', 'behavior', 'communication', 'anxiety', 'social',
      'IEP', 'visual', 'routine', 'transition', 'meltdown',
      'classroom', 'executive function', 'toileting', 'sleep'
    ];
    
    keywords.forEach(keyword => {
      if (content.toLowerCase().includes(keyword)) {
        topics.add(keyword);
      }
    });
    
    return Array.from(topics);
  }
  
  private extractTopicsFromTitle(title: string): string[] {
    const topics: string[] = [];
    const titleLower = title.toLowerCase();
    
    if (titleLower.includes('toilet')) topics.push('toileting');
    if (titleLower.includes('social')) topics.push('social skills');
    if (titleLower.includes('sensory')) topics.push('sensory');
    if (titleLower.includes('behavior')) topics.push('behavior');
    if (titleLower.includes('communication')) topics.push('communication');
    
    return topics;
  }
  
  private categorizeFromTitle(title: string): string {
    const titleLower = title.toLowerCase();
    
    if (titleLower.includes('toilet')) return 'self-care';
    if (titleLower.includes('social')) return 'social-skills';
    if (titleLower.includes('sensory')) return 'sensory';
    if (titleLower.includes('behavior')) return 'behavior';
    if (titleLower.includes('communication')) return 'communication';
    
    return 'general';
  }
  
  private extractYearFromTitle(title: string): number | null {
    const yearMatch = title.match(/\b(19|20)\d{2}\b/);
    return yearMatch ? parseInt(yearMatch[0]) : null;
  }
  
  private extractSummaryFromContent(content: string): string {
    const lines = content.split('\n').filter(line => line.trim());
    return lines.slice(0, 3).join(' ').substring(0, 300);
  }
  
  // Implement interface methods
  getKnowledgeBase(): KnowledgeBase {
    return {
      courses: this.courses,
      books: this.books,
      templates: this.templates,
      metadata: this.metadata,
      
      searchByTopic: (topic: string) => this.searchByTopic(topic),
      searchByKeywords: (keywords: string[]) => this.searchByKeywords(keywords),
      getBySource: (sourceType: string) => this.getBySource(sourceType),
      getForAudience: (audience: string) => this.getForAudience(audience),
    };
  }
  
  private searchByTopic(topic: string): KnowledgeSearchResult[] {
    const results: KnowledgeSearchResult[] = [];
    const topicLower = topic.toLowerCase();
    
    this.contentSources.forEach(source => {
      if (source.content.toLowerCase().includes(topicLower)) {
        results.push({
          source: {
            id: source.filename,
            title: source.title,
            source: source.type,
            sourceId: source.filename,
            topics: source.metadata?.topics || [],
            keywords: [],
            targetAudience: ['teachers', 'parents', 'carers'] as any,
            lastUpdated: new Date(),
          },
          content: source.content,
          relevance: 1.0,
          excerpt: source.content.substring(0, 200),
          matchedTerms: [topic],
          attribution: `From ${source.type}: "${source.title}"`,
        } as any);
      }
    });
    
    return results;
  }
  
  private searchByKeywords(keywords: string[]): KnowledgeSearchResult[] {
    const results: KnowledgeSearchResult[] = [];
    
    this.contentSources.forEach(source => {
      const matchedTerms = keywords.filter(keyword =>
        source.content.toLowerCase().includes(keyword.toLowerCase())
      );
      
      if (matchedTerms.length > 0) {
        results.push({
          source: {
            id: source.filename,
            title: source.title,
            source: source.type,
            sourceId: source.filename,
            topics: source.metadata?.topics || [],
            keywords: matchedTerms,
            targetAudience: ['teachers', 'parents', 'carers'] as any,
            lastUpdated: new Date(),
          },
          content: source.content,
          relevance: matchedTerms.length / keywords.length,
          excerpt: source.content.substring(0, 200),
          matchedTerms,
          attribution: `From ${source.type}: "${source.title}"`,
        } as any);
      }
    });
    
    return results.sort((a, b) => b.relevance - a.relevance);
  }
  
  private getBySource(sourceType: string): any[] {
    switch (sourceType) {
      case 'course':
        return this.courses;
      case 'book':
        return this.books;
      case 'template':
        return this.templates;
      case 'tipsheet':
        return this.tipSheets;
      default:
        return [];
    }
  }
  
  private getForAudience(audience: string): any[] {
    return this.contentSources.filter(source => 
      source.metadata?.topics?.length ? true : false
    );
  }
  
  async loadMetadata(): Promise<KnowledgeMetadata[]> {
    // Auto-generate metadata from content sources
    this.metadata = this.contentSources.map(source => ({
      id: source.filename,
      title: source.title,
      source: source.type as any,
      sourceId: source.filename,
      topics: source.metadata?.topics || [],
      keywords: this.extractTopicsFromContent(source.content),
      targetAudience: ['teachers', 'parents', 'carers'] as any,
      lastUpdated: new Date(),
    }));
    
    return this.metadata;
  }
}

let knowledgeLoaderInstance: EnhancedKnowledgeLoader | null = null;

export async function getEnhancedKnowledgeLoader(): Promise<EnhancedKnowledgeLoader> {
  if (!knowledgeLoaderInstance) {
    knowledgeLoaderInstance = new EnhancedKnowledgeLoader();
    await knowledgeLoaderInstance.buildIndex();
  }
  return knowledgeLoaderInstance;
}