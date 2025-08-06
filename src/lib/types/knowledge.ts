export interface KnowledgeMetadata {
  id: string;
  title: string;
  source: 'course' | 'book' | 'template' | 'article';
  author: string;
  topics: string[];
  keywords: string[];
  targetAudience: Array<'teacher' | 'parent' | 'carer' | 'professional'>;
  lastUpdated: Date;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  modules: CourseModule[];
  targetAudience: string[];
  duration: string;
  objectives: string[];
}

export interface CourseModule {
  id: string;
  title: string;
  content: string;
  keyPoints: string[];
  practicalExamples: string[];
  resources: Resource[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  chapters: Chapter[];
  publicationYear: number;
  summary: string;
}

export interface Chapter {
  number: number;
  title: string;
  content: string;
  keyTakeaways: string[];
  practicalApplications: string[];
}

export interface Template {
  id: string;
  name: string;
  type: 'iep' | 'behavior-plan' | 'visual-schedule' | 'communication-board' | 'assessment';
  description: string;
  fields: TemplateField[];
  examples: any[];
  instructions: string;
}

export interface TemplateField {
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'textarea';
  label: string;
  required: boolean;
  options?: string[];
  placeholder?: string;
  helpText?: string;
}

export interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'link' | 'image' | 'document';
  url?: string;
  content?: string;
  description: string;
  tags: string[];
}

export interface KnowledgeBase {
  courses: Course[];
  books: Book[];
  templates: Template[];
  metadata: KnowledgeMetadata[];
  
  searchByTopic(topic: string): KnowledgeSearchResult[];
  searchByKeywords(keywords: string[]): KnowledgeSearchResult[];
  getBySource(sourceType: string): any[];
  getForAudience(audience: string): any[];
}

export interface KnowledgeSearchResult {
  source: KnowledgeMetadata;
  content: string;
  relevance: number;
  excerpt: string;
  matchedTerms: string[];
}

export interface KnowledgeLoader {
  loadCourses(): Promise<Course[]>;
  loadBooks(): Promise<Book[]>;
  loadTemplates(): Promise<Template[]>;
  loadMetadata(): Promise<KnowledgeMetadata[]>;
  buildIndex(): Promise<void>;
  getFullContext(): Promise<string>;
}