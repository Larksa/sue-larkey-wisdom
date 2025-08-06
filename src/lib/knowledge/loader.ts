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

export class KnowledgeLoader implements IKnowledgeLoader {
  private basePath: string;
  private courses: Course[] = [];
  private books: Book[] = [];
  private templates: Template[] = [];
  private metadata: KnowledgeMetadata[] = [];
  private fullContext: string = '';
  
  constructor(basePath: string = './src/data/knowledge') {
    this.basePath = basePath;
  }
  
  async loadCourses(): Promise<Course[]> {
    const coursesPath = path.join(this.basePath, 'courses');
    
    try {
      const files = await fs.readdir(coursesPath);
      const courseFiles = files.filter(f => f.endsWith('.json'));
      
      for (const file of courseFiles) {
        const content = await fs.readFile(path.join(coursesPath, file), 'utf-8');
        const course = JSON.parse(content) as Course;
        this.courses.push(course);
      }
    } catch (error) {
      console.warn('No courses found or error loading:', error);
    }
    
    return this.courses;
  }
  
  async loadBooks(): Promise<Book[]> {
    const booksPath = path.join(this.basePath, 'books');
    
    try {
      const files = await fs.readdir(booksPath);
      const bookFiles = files.filter(f => f.endsWith('.json'));
      
      for (const file of bookFiles) {
        const content = await fs.readFile(path.join(booksPath, file), 'utf-8');
        const book = JSON.parse(content) as Book;
        this.books.push(book);
      }
    } catch (error) {
      console.warn('No books found or error loading:', error);
    }
    
    return this.books;
  }
  
  async loadTemplates(): Promise<Template[]> {
    const templatesPath = path.join(this.basePath, 'templates');
    
    try {
      const files = await fs.readdir(templatesPath);
      const templateFiles = files.filter(f => f.endsWith('.json'));
      
      for (const file of templateFiles) {
        const content = await fs.readFile(path.join(templatesPath, file), 'utf-8');
        const template = JSON.parse(content) as Template;
        this.templates.push(template);
      }
    } catch (error) {
      console.warn('No templates found or error loading:', error);
    }
    
    return this.templates;
  }
  
  async loadMetadata(): Promise<KnowledgeMetadata[]> {
    const metadataPath = path.join(this.basePath, 'metadata', 'index.json');
    
    try {
      const content = await fs.readFile(metadataPath, 'utf-8');
      this.metadata = JSON.parse(content) as KnowledgeMetadata[];
    } catch (error) {
      console.warn('No metadata found or error loading:', error);
    }
    
    return this.metadata;
  }
  
  async buildIndex(): Promise<void> {
    await Promise.all([
      this.loadCourses(),
      this.loadBooks(),
      this.loadTemplates(),
      this.loadMetadata(),
    ]);
    
    this.fullContext = this.buildFullContext();
  }
  
  private buildFullContext(): string {
    const sections: string[] = [];
    
    sections.push('=== SUE LARKEY KNOWLEDGE BASE ===\n');
    
    if (this.courses.length > 0) {
      sections.push('\n=== PROFESSIONAL DEVELOPMENT COURSES ===\n');
      this.courses.forEach(course => {
        sections.push(`\nCOURSE: ${course.title}`);
        sections.push(`Description: ${course.description}`);
        sections.push(`Target Audience: ${course.targetAudience.join(', ')}`);
        sections.push(`Objectives: ${course.objectives.join('; ')}`);
        
        course.modules.forEach(module => {
          sections.push(`\n  MODULE: ${module.title}`);
          sections.push(`  Content: ${module.content}`);
          sections.push(`  Key Points: ${module.keyPoints.join('; ')}`);
          if (module.practicalExamples.length > 0) {
            sections.push(`  Examples: ${module.practicalExamples.join('; ')}`);
          }
        });
      });
    }
    
    if (this.books.length > 0) {
      sections.push('\n\n=== PUBLISHED BOOKS ===\n');
      this.books.forEach(book => {
        sections.push(`\nBOOK: ${book.title} by ${book.author}`);
        sections.push(`Summary: ${book.summary}`);
        
        book.chapters.forEach(chapter => {
          sections.push(`\n  CHAPTER ${chapter.number}: ${chapter.title}`);
          sections.push(`  Content: ${chapter.content}`);
          sections.push(`  Key Takeaways: ${chapter.keyTakeaways.join('; ')}`);
          if (chapter.practicalApplications.length > 0) {
            sections.push(`  Applications: ${chapter.practicalApplications.join('; ')}`);
          }
        });
      });
    }
    
    if (this.templates.length > 0) {
      sections.push('\n\n=== TEMPLATES AND TOOLS ===\n');
      this.templates.forEach(template => {
        sections.push(`\nTEMPLATE: ${template.name} (${template.type})`);
        sections.push(`Description: ${template.description}`);
        sections.push(`Instructions: ${template.instructions}`);
        sections.push(`Fields: ${template.fields.map(f => f.label).join(', ')}`);
      });
    }
    
    return sections.join('\n');
  }
  
  async getFullContext(): Promise<string> {
    if (!this.fullContext) {
      await this.buildIndex();
    }
    return this.fullContext;
  }
  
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
    
    this.metadata.forEach(meta => {
      if (meta.topics.some(t => t.toLowerCase().includes(topicLower))) {
        const content = this.getContentByMetadata(meta);
        if (content) {
          results.push({
            source: meta,
            content,
            relevance: 1.0,
            excerpt: content.substring(0, 200),
            matchedTerms: [topic],
          });
        }
      }
    });
    
    return results;
  }
  
  private searchByKeywords(keywords: string[]): KnowledgeSearchResult[] {
    const results: KnowledgeSearchResult[] = [];
    const keywordsLower = keywords.map(k => k.toLowerCase());
    
    this.metadata.forEach(meta => {
      const matchedTerms = keywordsLower.filter(keyword =>
        meta.keywords.some(k => k.toLowerCase().includes(keyword))
      );
      
      if (matchedTerms.length > 0) {
        const content = this.getContentByMetadata(meta);
        if (content) {
          results.push({
            source: meta,
            content,
            relevance: matchedTerms.length / keywords.length,
            excerpt: content.substring(0, 200),
            matchedTerms,
          });
        }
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
      default:
        return [];
    }
  }
  
  private getForAudience(audience: string): any[] {
    const results: any[] = [];
    
    this.courses.forEach(course => {
      if (course.targetAudience.includes(audience)) {
        results.push(course);
      }
    });
    
    this.metadata.forEach(meta => {
      if (meta.targetAudience.includes(audience as any)) {
        const content = this.getContentByMetadata(meta);
        if (content) {
          results.push({ metadata: meta, content });
        }
      }
    });
    
    return results;
  }
  
  private getContentByMetadata(meta: KnowledgeMetadata): string | null {
    if (meta.source === 'course') {
      const course = this.courses.find(c => c.id === meta.id);
      if (course) {
        return JSON.stringify(course);
      }
    } else if (meta.source === 'book') {
      const book = this.books.find(b => b.id === meta.id);
      if (book) {
        return JSON.stringify(book);
      }
    } else if (meta.source === 'template') {
      const template = this.templates.find(t => t.id === meta.id);
      if (template) {
        return JSON.stringify(template);
      }
    }
    
    return null;
  }
}

let knowledgeLoaderInstance: KnowledgeLoader | null = null;

export async function getKnowledgeLoader(): Promise<KnowledgeLoader> {
  if (!knowledgeLoaderInstance) {
    knowledgeLoaderInstance = new KnowledgeLoader();
    await knowledgeLoaderInstance.buildIndex();
  }
  return knowledgeLoaderInstance;
}