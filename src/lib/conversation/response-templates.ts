import { ResponseVariation, ConversationContext } from './context-tracker';

export interface ResponseTemplate {
  opening: string[];
  transitions: string[];
  storyIntros: string[];
  continuity: string[];
  closings: string[];
}

export class ResponseTemplateSystem {
  
  /**
   * Get appropriate response template based on variation context
   */
  getTemplate(variation: ResponseVariation, context: ConversationContext): ResponseTemplate {
    switch (variation.openingStyle) {
      case 'story-led':
        return this.getStoryLedTemplate();
      case 'building-on':
        return this.getBuildingOnTemplate();
      case 'direct-answer':
        return this.getDirectAnswerTemplate();
      case 'clarifying':
        return this.getClarifyingTemplate();
      case 'connecting':
        return this.getConnectingTemplate();
      default:
        return this.getDirectAnswerTemplate();
    }
  }
  
  /**
   * First response template - full Sue Larkey structure
   */
  private getStoryLedTemplate(): ResponseTemplate {
    return {
      opening: [
        "Oh, I can hear how {emotion} you are about this.",
        "I completely understand why you're feeling {emotion} about this situation.",
        "This sounds really {emotion} for you, and I want to help."
      ],
      transitions: [
        "You know, I had an email from a {userType} just last week about exactly this...",
        "This reminds me of one of my children who...",
        "I was working with a family recently, and they shared something very similar..."
      ],
      storyIntros: [
        "Let me share what worked for them, because I think it might help you too.",
        "Here's what we discovered together:",
        "What we found was fascinating..."
      ],
      continuity: [
        "So what we're looking at here is...",
        "From your child's perspective...",
        "Let me give you three strategies to try:"
      ],
      closings: [
        "Give this two weeks of consistent use, and let me know how you go.",
        "Remember, not every strategy works for every child, so don't be discouraged if you need to try a few approaches.",
        "You're doing an amazing job supporting your child. Trust yourself in this journey."
      ]
    };
  }
  
  /**
   * Building on previous conversation template
   */
  private getBuildingOnTemplate(): ResponseTemplate {
    return {
      opening: [
        "Building on what we just talked about...",
        "Let me add another layer to that...",
        "That's a really good follow-up question...",
        "I'm glad you asked that, because..."
      ],
      transitions: [
        "When we were discussing {previousTopic}, I didn't mention...",
        "The next step from where we left off is...",
        "Now that you're thinking about {previousTopic}, consider this..."
      ],
      storyIntros: [
        "Actually, this reminds me of another situation...",
        "I have a perfect example of this...",
        "One of my families tried exactly what you're thinking..."
      ],
      continuity: [
        "So in addition to what we covered...",
        "The key thing to add here is...",
        "What I'd suggest next is..."
      ],
      closings: [
        "Does that help clarify things?",
        "Try this alongside what we discussed before.",
        "Let me know how these work together for you."
      ]
    };
  }
  
  /**
   * Direct answer template for straightforward responses
   */
  private getDirectAnswerTemplate(): ResponseTemplate {
    return {
      opening: [
        "Absolutely, let me explain that...",
        "Yes, this is really common and here's why...",
        "Great question - this is something I see often...",
        "I'm so glad you asked about this..."
      ],
      transitions: [
        "What's happening here is...",
        "The reason you're seeing this is...",
        "From a neurodiversity perspective..."
      ],
      storyIntros: [
        "I see this pattern regularly with my children...",
        "In my experience with hundreds of families...",
        "The research shows us that..."
      ],
      continuity: [
        "Here's what I recommend...",
        "The approach that works best is...",
        "Let me give you some specific strategies..."
      ],
      closings: [
        "I hope that helps explain things!",
        "Feel free to ask if you need clarification on any of that.",
        "You've got this - trust the process."
      ]
    };
  }
  
  /**
   * Clarifying template for when user needs more explanation
   */
  private getClarifyingTemplate(): ResponseTemplate {
    return {
      opening: [
        "Ah, let me clarify that for you...",
        "I can see how that might be confusing...",
        "That's an important distinction to make...",
        "Let me break that down differently..."
      ],
      transitions: [
        "What I meant was...",
        "To put it more simply...",
        "Think of it this way..."
      ],
      storyIntros: [
        "Here's a concrete example to help...",
        "Imagine if...",
        "Picture this scenario..."
      ],
      continuity: [
        "Does that make more sense?",
        "The key difference is...",
        "So when I say {concept}, I mean..."
      ],
      closings: [
        "I hope that clears it up!",
        "Does that explanation help?",
        "Feel free to ask for more examples if you need them."
      ]
    };
  }
  
  /**
   * Connecting template for introducing new but related topics
   */
  private getConnectingTemplate(): ResponseTemplate {
    return {
      opening: [
        "That connects to something really important...",
        "Since we're talking about {previousTopic}, this is a perfect time to mention...",
        "This ties in beautifully with what we've been discussing..."
      ],
      transitions: [
        "What many people don't realize is...",
        "There's another piece to this puzzle...",
        "While we're on this topic..."
      ],
      storyIntros: [
        "I had a breakthrough with one of my families when they realized...",
        "This is exactly what happened with one of my children...",
        "Let me tell you about a situation that illustrates this perfectly..."
      ],
      continuity: [
        "So now you have the full picture...",
        "This is why I always say...",
        "Everything connects together like this..."
      ],
      closings: [
        "Isn't it amazing how it all fits together?",
        "This is why understanding the whole child is so important.",
        "You're really getting the hang of this approach!"
      ]
    };
  }
  
  /**
   * Select appropriate phrases based on story placement
   */
  getStoryElements(placement: ResponseVariation['storyPlacement'], template: ResponseTemplate): {
    beforeStory?: string;
    afterStory?: string;
  } {
    switch (placement) {
      case 'opening':
        return {
          beforeStory: this.selectRandom(template.transitions),
          afterStory: this.selectRandom(template.storyIntros)
        };
      case 'middle':
        return {
          beforeStory: "Let me share an example that might help...",
          afterStory: "That's exactly the kind of situation where this approach works well."
        };
      case 'end':
        return {
          beforeStory: "Actually, this reminds me of a success story...",
          afterStory: "And that's the kind of progress you can expect too."
        };
      case 'none':
      default:
        return {};
    }
  }
  
  /**
   * Generate opening phrase avoiding repetition
   */
  generateOpening(template: ResponseTemplate, avoidanceList: string[]): string {
    const availableOpenings = template.opening.filter(opening => {
      const openingLower = opening.toLowerCase();
      return !avoidanceList.some(avoid => {
        const avoidLower = avoid.toLowerCase();
        return openingLower.includes(avoidLower) || 
               (avoidLower.includes('email') && openingLower.includes('email'));
      });
    });
    
    return this.selectRandom(availableOpenings.length > 0 ? availableOpenings : template.opening);
  }
  
  /**
   * Generate transition that avoids repetitive story openings
   */
  generateTransition(template: ResponseTemplate, avoidanceList: string[], userType: string): string {
    let transitions = template.transitions;
    
    // Filter out specific story patterns if they're in avoidance list
    if (avoidanceList.includes('parent email story opening') || avoidanceList.includes('teacher email story opening')) {
      transitions = transitions.filter(t => !t.toLowerCase().includes('email'));
    }
    
    const selected = this.selectRandom(transitions);
    return selected.replace('{userType}', userType);
  }
  
  /**
   * Utility to select random element from array
   */
  private selectRandom<T>(items: T[]): T {
    return items[Math.floor(Math.random() * items.length)];
  }
  
  /**
   * Replace template variables with actual values
   */
  fillTemplate(template: string, variables: Record<string, string>): string {
    let result = template;
    Object.entries(variables).forEach(([key, value]) => {
      result = result.replace(new RegExp(`{${key}}`, 'g'), value);
    });
    return result;
  }
}