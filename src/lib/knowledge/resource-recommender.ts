interface BlogResource {
  title: string;
  url: string;
  relevance: string;
  readTime?: string;
  topics: string[];
}

interface CourseResource {
  title: string;
  description: string;
  url: string;
  duration?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
  targetAudience: string[];
  topics: string[];
}

interface ProductResource {
  name: string;
  purpose: string;
  ageRange?: string;
  url?: string;
  categories: string[];
}

export interface RecommendedResources {
  blogs: BlogResource[];
  courses: CourseResource[];
  products: ProductResource[];
}

export class ResourceRecommender {
  // Sample blog posts - in production, these would come from a database or CMS
  private blogs: BlogResource[] = [
    {
      title: "10 Transition Strategies That Actually Work",
      url: "/blog/transition-strategies",
      relevance: "Essential strategies for smooth transitions",
      readTime: "5 min",
      topics: ["transitions", "routine", "school", "sensory"]
    },
    {
      title: "Why Transitions Are Hard for Autistic Children",
      url: "/blog/why-transitions-are-hard",
      relevance: "Understanding the challenges",
      readTime: "8 min",
      topics: ["transitions", "anxiety", "sensory", "communication"]
    },
    {
      title: "Visual Supports: A Complete Guide",
      url: "/blog/visual-supports-guide",
      relevance: "Everything about visual supports",
      readTime: "10 min",
      topics: ["communication", "routine", "school", "home"]
    },
    {
      title: "Sensory Processing: What Every Parent Needs to Know",
      url: "/blog/sensory-processing-parents",
      relevance: "Understanding sensory needs",
      readTime: "7 min",
      topics: ["sensory", "behavior", "home", "daily-living"]
    },
    {
      title: "Managing Meltdowns with Compassion",
      url: "/blog/managing-meltdowns",
      relevance: "Strategies for difficult moments",
      readTime: "6 min",
      topics: ["behavior", "emotional", "sensory", "communication"]
    },
    {
      title: "Building Social Skills Through Play",
      url: "/blog/social-skills-play",
      relevance: "Fun ways to develop social skills",
      readTime: "5 min",
      topics: ["social", "communication", "school", "home"]
    },
    {
      title: "Toileting Success: A Step-by-Step Guide",
      url: "/blog/toileting-guide",
      relevance: "Practical toileting strategies",
      readTime: "8 min",
      topics: ["toileting", "daily-living", "home", "routine"]
    },
    {
      title: "Sleep Strategies for Autistic Children",
      url: "/blog/sleep-strategies",
      relevance: "Better sleep for the whole family",
      readTime: "7 min",
      topics: ["sleeping", "routine", "sensory", "home"]
    }
  ];

  // Sample courses - in production, these would come from Sue's course catalog
  private courses: CourseResource[] = [
    {
      title: "Managing Classroom Transitions",
      description: "Learn effective strategies for smooth classroom transitions",
      url: "/courses/classroom-transitions",
      duration: "2 hours online",
      level: "beginner",
      targetAudience: ["teacher", "aide"],
      topics: ["transitions", "school", "behavior", "sensory"]
    },
    {
      title: "Sensory Strategies for School",
      description: "Comprehensive sensory support strategies for educators",
      url: "/courses/sensory-school",
      duration: "Full day workshop",
      level: "intermediate",
      targetAudience: ["teacher", "professional"],
      topics: ["sensory", "school", "behavior", "learning"]
    },
    {
      title: "Communication Supports and AAC",
      description: "Alternative and augmentative communication strategies",
      url: "/courses/aac-communication",
      duration: "3 hours online",
      level: "intermediate",
      targetAudience: ["teacher", "parent", "professional"],
      topics: ["communication", "school", "home", "social"]
    },
    {
      title: "Positive Behavior Support Essentials",
      description: "Evidence-based behavior support strategies",
      url: "/courses/positive-behavior",
      duration: "4 hours online",
      level: "beginner",
      targetAudience: ["teacher", "parent", "carer"],
      topics: ["behavior", "emotional", "school", "home"]
    },
    {
      title: "Supporting Anxious Learners",
      description: "Strategies for reducing anxiety in learning environments",
      url: "/courses/anxious-learners",
      duration: "2.5 hours online",
      level: "intermediate",
      targetAudience: ["teacher", "parent"],
      topics: ["anxiety", "emotional", "learning", "school"]
    },
    {
      title: "Daily Living Skills Development",
      description: "Building independence in daily activities",
      url: "/courses/daily-living",
      duration: "3 hours online",
      level: "beginner",
      targetAudience: ["parent", "carer"],
      topics: ["daily-living", "toileting", "eating", "sleeping"]
    }
  ];

  // Sample products from Sue's catalog
  private products: ProductResource[] = [
    {
      name: "Stretch Sensory Toys",
      purpose: "Alternative to Blu-Tack for sensory seekers",
      ageRange: "3+",
      url: "/products/stretch-toys",
      categories: ["sensory", "fidget", "classroom"]
    },
    {
      name: "Liquid Motion Timers",
      purpose: "Visual waiting support and calming",
      ageRange: "All ages",
      url: "/products/liquid-timers",
      categories: ["sensory", "waiting", "transitions", "calming"]
    },
    {
      name: "Hand Massagers",
      purpose: "Discreet pocket fidget for transitions",
      ageRange: "8+",
      url: "/products/hand-massagers",
      categories: ["sensory", "fidget", "transitions", "secondary"]
    },
    {
      name: "Punky Wristbands",
      purpose: "Wearable fidget alternative to hand-holding",
      ageRange: "5+",
      url: "/products/punky-wristbands",
      categories: ["sensory", "fidget", "transitions"]
    },
    {
      name: "Visual Schedule Cards",
      purpose: "Create predictable routines",
      ageRange: "2+",
      url: "/products/visual-schedules",
      categories: ["communication", "routine", "transitions"]
    },
    {
      name: "Noise Reducing Headphones",
      purpose: "Reduce auditory overwhelm",
      ageRange: "All ages",
      url: "/products/headphones",
      categories: ["sensory", "noise", "classroom", "concentration"]
    },
    {
      name: "Weighted Lap Pad",
      purpose: "Deep pressure for focus and calming",
      ageRange: "3+",
      url: "/products/weighted-lap-pad",
      categories: ["sensory", "calming", "focus", "classroom"]
    },
    {
      name: "Social Scripts Book",
      purpose: "Ready-to-use social situation guides",
      ageRange: "5-12",
      url: "/products/social-scripts",
      categories: ["social", "communication", "school"]
    }
  ];

  recommendResources(
    topics: string[],
    userType: string,
    questionContext?: string
  ): RecommendedResources {
    const recommendedBlogs = this.recommendBlogs(topics, 3);
    const recommendedCourses = this.recommendCourses(topics, userType, 2);
    const recommendedProducts = this.recommendProducts(topics, questionContext, 4);

    return {
      blogs: recommendedBlogs,
      courses: recommendedCourses,
      products: recommendedProducts
    };
  }

  private recommendBlogs(topics: string[], limit: number): BlogResource[] {
    const scored = this.blogs.map(blog => ({
      blog,
      score: this.calculateTopicMatch(topics, blog.topics)
    }));

    // Sort by relevance score and return top matches
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .filter(item => item.score > 0)
      .map(item => item.blog);
  }

  private recommendCourses(
    topics: string[],
    userType: string,
    limit: number
  ): CourseResource[] {
    const scored = this.courses.map(course => {
      let score = this.calculateTopicMatch(topics, course.topics);
      
      // Boost score if course matches user type
      if (course.targetAudience.includes(userType)) {
        score += 2;
      }
      
      return { course, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .filter(item => item.score > 0)
      .map(item => item.course);
  }

  private recommendProducts(
    topics: string[],
    questionContext?: string,
    limit: number
  ): ProductResource[] {
    const scored = this.products.map(product => {
      let score = this.calculateTopicMatch(topics, product.categories);
      
      // Boost score if product name or purpose is mentioned in question
      if (questionContext) {
        const contextLower = questionContext.toLowerCase();
        if (contextLower.includes('fidget') && product.categories.includes('fidget')) {
          score += 3;
        }
        if (contextLower.includes('sensory') && product.categories.includes('sensory')) {
          score += 2;
        }
        if (contextLower.includes('transition') && product.categories.includes('transitions')) {
          score += 3;
        }
        if (contextLower.includes('visual') && product.name.toLowerCase().includes('visual')) {
          score += 3;
        }
      }
      
      return { product, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .filter(item => item.score > 0)
      .map(item => item.product);
  }

  private calculateTopicMatch(queryTopics: string[], resourceTopics: string[]): number {
    let score = 0;
    
    for (const queryTopic of queryTopics) {
      for (const resourceTopic of resourceTopics) {
        if (queryTopic === resourceTopic) {
          score += 3; // Exact match
        } else if (
          queryTopic.includes(resourceTopic) || 
          resourceTopic.includes(queryTopic)
        ) {
          score += 1; // Partial match
        }
      }
    }
    
    return score;
  }

  // Method to add custom resources dynamically
  addBlogResource(blog: BlogResource): void {
    this.blogs.push(blog);
  }

  addCourseResource(course: CourseResource): void {
    this.courses.push(course);
  }

  addProductResource(product: ProductResource): void {
    this.products.push(product);
  }
}

export function getResourceRecommender(): ResourceRecommender {
  return new ResourceRecommender();
}