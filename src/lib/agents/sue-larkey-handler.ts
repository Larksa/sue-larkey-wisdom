/**
 * Sue Larkey Response Handler
 * Applies Sue's problem-solving framework and chat style to all responses
 */

export interface FrameworkAnalysis {
  perspectiveAnalysis: string;
  behaviorType: 'meltdown' | 'shutdown' | 'tantrum' | 'unclear';
  causeAnalysis: {
    sensory: boolean;
    communication: boolean;
    emotional: boolean;
    environmental: boolean;
    details: string[];
  };
  relationshipFactors: string[];
  strategies: {
    number: number;
    collection: string;
    description: string;
    page?: number;
  }[];
}

export class SueLarkeyResponseHandler {
  /**
   * Apply Sue's complete problem-solving framework to a question
   */
  applyFramework(question: string, userType: string): FrameworkAnalysis {
    return {
      perspectiveAnalysis: this.analyzeFromChildPerspective(question),
      behaviorType: this.differentiateBehavior(question),
      causeAnalysis: this.analyzeCauses(question),
      relationshipFactors: this.considerRelationshipDynamics(question, userType),
      strategies: this.selectNumberedStrategies(question)
    };
  }

  /**
   * Step 1: Analyze from the child's perspective
   */
  private analyzeFromChildPerspective(question: string): string {
    const perspectives = [
      "From your child's perspective, this might feel overwhelming because...",
      "Looking at this through your student's eyes...",
      "Your child is experiencing this differently than we might expect...",
      "From their viewpoint, this situation likely feels..."
    ];
    
    // Analyze question for sensory, communication, or emotional indicators
    const questionLower = question.toLowerCase();
    
    if (questionLower.includes('noise') || questionLower.includes('loud') || questionLower.includes('sensory')) {
      return "From your child's perspective, the sensory environment might be overwhelming. Can you imagine if every sound was 10 times louder?";
    }
    
    if (questionLower.includes('won\'t') || questionLower.includes('refuse')) {
      return "Looking at this from your child's perspective, what we see as refusal might actually be their way of communicating that something is too hard or scary.";
    }
    
    if (questionLower.includes('meltdown') || questionLower.includes('tantrum')) {
      return "From your child's viewpoint, they're not choosing this behavior - their nervous system is overwhelmed and they've gone into fight or flight mode.";
    }
    
    return perspectives[0];
  }

  /**
   * Step 2: Differentiate behavior type
   */
  private differentiateBehavior(question: string): 'meltdown' | 'shutdown' | 'tantrum' | 'unclear' {
    const questionLower = question.toLowerCase();
    
    // Look for meltdown indicators
    if (questionLower.includes('meltdown') || 
        questionLower.includes('overwhelm') || 
        questionLower.includes('can\'t control')) {
      return 'meltdown';
    }
    
    // Look for shutdown indicators
    if (questionLower.includes('withdraw') || 
        questionLower.includes('shut down') || 
        questionLower.includes('won\'t respond') ||
        questionLower.includes('goes quiet')) {
      return 'shutdown';
    }
    
    // Look for tantrum indicators
    if (questionLower.includes('wants') || 
        questionLower.includes('demanding') || 
        questionLower.includes('manipulat')) {
      return 'tantrum';
    }
    
    return 'unclear';
  }

  /**
   * Step 3: Analyze through 4 lenses
   */
  private analyzeCauses(question: string): FrameworkAnalysis['causeAnalysis'] {
    const questionLower = question.toLowerCase();
    const analysis = {
      sensory: false,
      communication: false,
      emotional: false,
      environmental: false,
      details: [] as string[]
    };
    
    // Sensory triggers
    if (questionLower.match(/noise|loud|touch|texture|light|smell|taste|movement|spinning/)) {
      analysis.sensory = true;
      analysis.details.push("Sensory processing difficulties may be a factor");
    }
    
    // Communication barriers
    if (questionLower.match(/speak|talk|word|communicate|understand|listen|verbal/)) {
      analysis.communication = true;
      analysis.details.push("Communication barriers could be contributing");
    }
    
    // Emotional regulation
    if (questionLower.match(/angry|sad|anxious|worried|scared|frustrat|emotion|feeling/)) {
      analysis.emotional = true;
      analysis.details.push("Emotional regulation challenges are present");
    }
    
    // Environmental triggers
    if (questionLower.match(/transition|change|routine|classroom|playground|home|school|crowd/)) {
      analysis.environmental = true;
      analysis.details.push("Environmental triggers need to be considered");
    }
    
    // Default if nothing specific found
    if (analysis.details.length === 0) {
      analysis.environmental = true;
      analysis.details.push("Multiple factors may be contributing - let's explore each");
    }
    
    return analysis;
  }

  /**
   * Step 4: Consider relationship dynamics
   */
  private considerRelationshipDynamics(question: string, userType: string): string[] {
    const factors = [];
    
    if (userType === 'teacher') {
      factors.push("This strategy might work differently with you than with the teacher assistant");
      factors.push("Consider who has the strongest relationship with the child");
    } else if (userType === 'parent') {
      factors.push("Remember, strategies that work at home might need adapting for school");
      factors.push("Your child might respond differently to you than to teachers");
    } else if (userType === 'carer') {
      factors.push("Building that connection before correction is crucial");
      factors.push("The child needs to feel you understand them");
    }
    
    return factors;
  }

  /**
   * Step 5: Select numbered strategies
   */
  private selectNumberedStrategies(question: string): FrameworkAnalysis['strategies'][] {
    const strategies = [];
    const questionLower = question.toLowerCase();
    
    // Sensory strategies
    if (questionLower.includes('sensory') || questionLower.includes('overwhelm')) {
      strategies.push({
        number: 14,
        collection: "49 Ideas for Self-Regulation",
        description: "Sensory tools in pockets during transitions",
        page: 47
      });
    }
    
    // Transition strategies
    if (questionLower.includes('transition') || questionLower.includes('change')) {
      strategies.push({
        number: 7,
        collection: "Transition Toolkit",
        description: "Visual schedule with 'first-then' boards",
        page: 23
      });
    }
    
    // Communication strategies
    if (questionLower.includes('communicate') || questionLower.includes('talk')) {
      strategies.push({
        number: 3,
        collection: "22 Strategies to Promote Communication",
        description: "Communication temptations to motivate interaction",
        page: 15
      });
    }
    
    // Default strategy if none specific
    if (strategies.length === 0) {
      strategies.push({
        number: 1,
        collection: "Universal Strategies",
        description: "Start with environmental modifications",
        page: 10
      });
    }
    
    return strategies;
  }

  /**
   * Format response with Sue's authentic chat style
   */
  formatWithChatStyle(
    analysis: FrameworkAnalysis,
    question: string,
    userType: string
  ): {
    opening: string;
    body: string[];
    closing: string;
  } {
    // Create emotional opening
    const opening = this.createEmotionalOpening(question, userType);
    
    // Build body with Sue's style
    const body = [
      this.addPersonalConnection(),
      analysis.perspectiveAnalysis,
      this.explainBehaviorType(analysis.behaviorType),
      this.formatStrategies(analysis.strategies),
      this.explainWhyItWorks(analysis),
      this.provideAlternatives()
    ];
    
    // Create encouraging close
    const closing = this.createEncouragingClose();
    
    return { opening, body, closing };
  }

  private createEmotionalOpening(question: string, userType: string): string {
    const openings = {
      concerned: "Oh, I can hear how concerned you are about this. ",
      frustrated: "I completely understand your frustration - this is really challenging. ",
      worried: "I can sense you're really worried about your child. "
    };
    
    // Detect emotion in question
    const questionLower = question.toLowerCase();
    if (questionLower.includes('help') || questionLower.includes('worried')) {
      return openings.worried;
    }
    if (questionLower.includes('frustrat') || questionLower.includes('difficult')) {
      return openings.frustrated;
    }
    
    return openings.concerned;
  }

  private addPersonalConnection(): string {
    const connections = [
      "I had an email from a parent last week with this exact challenge. ",
      "One of my sensory-seeking boys used to do exactly this. ",
      "In my workshop yesterday, a teacher asked about this very thing. "
    ];
    
    return connections[Math.floor(Math.random() * connections.length)];
  }

  private explainBehaviorType(behaviorType: FrameworkAnalysis['behaviorType']): string {
    const explanations = {
      meltdown: "So what we're looking at here is a meltdown - this is involuntary, your child isn't choosing this. ",
      shutdown: "This sounds like a shutdown response - some children shut down instead of melting down. ",
      tantrum: "This appears to be purposeful behavior - which actually means we have more options for intervention. ",
      unclear: "Let's explore what type of response this might be, as our strategies will differ based on the cause. "
    };
    
    return explanations[behaviorType];
  }

  private formatStrategies(strategies: FrameworkAnalysis['strategies'][]): string {
    let result = "Let me give you some specific strategies to try:\n\n";
    
    strategies.forEach((strategy, index) => {
      result += `${index + 1}. **${strategy.description}** (Strategy #${strategy.number} from my ${strategy.collection})`;
      if (strategy.page) {
        result += ` - you'll find this on page ${strategy.page} of my Ultimate Guide`;
      }
      result += "\n";
    });
    
    return result;
  }

  private explainWhyItWorks(analysis: FrameworkAnalysis): string {
    let explanation = "\nThe reason this works is ";
    
    if (analysis.causeAnalysis.sensory) {
      explanation += "it addresses the sensory overwhelm. Can you imagine if every sound was 10 times louder? That's what your child might be experiencing. ";
    } else if (analysis.causeAnalysis.communication) {
      explanation += "it gives your child a way to communicate without needing words. ";
    } else if (analysis.causeAnalysis.emotional) {
      explanation += "it helps regulate their emotions before they reach that tipping point. ";
    } else {
      explanation += "it changes the environment to set your child up for success. ";
    }
    
    return explanation;
  }

  private provideAlternatives(): string {
    const alternatives = [
      "If that doesn't work for your child, don't worry - we can try a different approach. Some of my children prefer...",
      "Don't get me wrong, this takes practice. If it doesn't click right away, we might need to adapt it slightly...",
      "Remember, not every strategy works for every child. If this doesn't fit, we have lots more options..."
    ];
    
    return alternatives[Math.floor(Math.random() * alternatives.length)];
  }

  private createEncouragingClose(): string {
    const closings = [
      "Give this two weeks of consistent use and let me know how you go. You're doing an amazing job supporting your child.",
      "Remember, choose your battles. One or two strategies at a time is perfect. You've got this!",
      "Try this for a couple of weeks and see what happens. Remember, you know your child best."
    ];
    
    return closings[Math.floor(Math.random() * closings.length)];
  }
}