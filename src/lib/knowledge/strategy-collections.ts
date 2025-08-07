/**
 * Sue Larkey's Numbered Strategy Collections
 * Based on her systematic approach to interventions
 */

export interface Strategy {
  number: number;
  name: string;
  when: string;
  how: string;
  why: string;
  page?: number;
  materials?: string[];
}

export interface StrategyCollection {
  title: string;
  totalStrategies: number;
  strategies: Record<number, Strategy>;
}

export const SUE_LARKEY_STRATEGIES: Record<string, StrategyCollection> = {
  sensory: {
    title: "49 Ideas to help children self-regulate their emotions and senses",
    totalStrategies: 49,
    strategies: {
      1: {
        number: 1,
        name: "Deep pressure activities",
        when: "When child is dysregulated or seeking input",
        how: "Use weighted lap pads, compression vests, or firm hugs",
        why: "Deep pressure calms the nervous system and helps with body awareness",
        page: 12
      },
      7: {
        number: 7,
        name: "Liquid motion timers",
        when: "During waiting times or transitions",
        how: "Place on desk with wait sign, child watches drops fall",
        why: "Provides visual focus and predictable endpoint for waiting",
        page: 28,
        materials: ["Liquid timer", "Wait sign"]
      },
      14: {
        number: 14,
        name: "Sensory tools in pockets",
        when: "During transitions between classes",
        how: "Keep small fidget or stress ball in pocket to squeeze",
        why: "Prevents overreaction to accidental touch in crowded hallways",
        page: 47,
        materials: ["Small stress ball", "Pocket fidget"]
      },
      22: {
        number: 22,
        name: "Stretchy resistance bands",
        when: "Child needs movement but must stay seated",
        how: "Tie resistance band around chair legs for pushing/pulling",
        why: "Provides proprioceptive input without leaving seat",
        page: 63,
        materials: ["Resistance band"]
      },
      35: {
        number: 35,
        name: "Blue-tack alternatives",
        when: "Child constantly plays with blue-tack",
        how: "Provide stretchy sensory toys that won't damage when washed",
        why: "Satisfies need for tactile input without mess",
        page: 89,
        materials: ["Stretchy sensory toys"]
      }
    }
  },

  communication: {
    title: "22 Strategies to Promote Communication",
    totalStrategies: 22,
    strategies: {
      1: {
        number: 1,
        name: "Communication temptations",
        when: "Child is non-verbal or minimally verbal",
        how: "Create situations where child must communicate to get desired item",
        why: "Motivates communication attempts through high-interest activities",
        page: 8
      },
      3: {
        number: 3,
        name: "Visual choice boards",
        when: "Child struggles with verbal choices",
        how: "Present 2-3 visual options on a board",
        why: "Reduces verbal processing demands and gives control",
        page: 15,
        materials: ["Choice board", "Picture cards"]
      },
      8: {
        number: 8,
        name: "First-Then boards",
        when: "Explaining sequences or transitions",
        how: "Show 'First [non-preferred], Then [preferred]' visually",
        why: "Makes abstract concepts concrete and motivating",
        page: 32,
        materials: ["First-Then board", "Activity pictures"]
      },
      11: {
        number: 11,
        name: "Wait and pause strategy",
        when: "After asking a question",
        how: "Count to 10 silently before repeating or rephrasing",
        why: "Allows processing time for auditory information",
        page: 41
      },
      18: {
        number: 18,
        name: "Social scripts",
        when: "Teaching appropriate responses",
        how: "Write out exact words to use in specific situations",
        why: "Provides concrete language when child can't generate spontaneously",
        page: 67,
        materials: ["Script cards"]
      }
    }
  },

  classroom: {
    title: "18 Ways to Set Up a Classroom",
    totalStrategies: 18,
    strategies: {
      1: {
        number: 1,
        name: "Calming corner setup",
        when: "Preventing escalation in classroom",
        how: "Create defined space with beanbag, sensory tools, timer",
        why: "Gives safe space for regulation before meltdown",
        page: 5,
        materials: ["Beanbag", "Sensory kit", "Visual timer"]
      },
      4: {
        number: 4,
        name: "Visual schedule placement",
        when: "Start of each day",
        how: "Place at child's eye level, review together each morning",
        why: "Reduces anxiety about what comes next",
        page: 18,
        materials: ["Visual schedule", "Velcro strips"]
      },
      7: {
        number: 7,
        name: "Transition warnings",
        when: "5 minutes before any change",
        how: "Use timer and verbal + visual warning",
        why: "Allows mental preparation for change",
        page: 29,
        materials: ["Timer", "Transition card"]
      },
      12: {
        number: 12,
        name: "Work station setup",
        when: "Independent work time",
        how: "Use study carrel or defined boundaries",
        why: "Reduces visual distractions and defines workspace",
        page: 51,
        materials: ["Study carrel", "Boundary markers"]
      },
      15: {
        number: 15,
        name: "Noise management",
        when: "During noisy activities",
        how: "Provide noise-reducing headphones or quiet space option",
        why: "Prevents sensory overload from auditory input",
        page: 73,
        materials: ["Noise-reducing headphones"]
      }
    }
  },

  transitions: {
    title: "Transition Strategies Toolkit",
    totalStrategies: 15,
    strategies: {
      1: {
        number: 1,
        name: "Transition object",
        when: "Moving between activities or places",
        how: "Child carries special object between locations",
        why: "Provides continuity and comfort during change",
        page: 11,
        materials: ["Transition object"]
      },
      3: {
        number: 3,
        name: "Photo sequence cards",
        when: "Complex transitions like arriving at school",
        how: "Show photos of each step in sequence",
        why: "Makes abstract sequence concrete and predictable",
        page: 22,
        materials: ["Photo cards", "Ring binder"]
      },
      7: {
        number: 7,
        name: "Transition song or chant",
        when: "Regular daily transitions",
        how: "Use same song/chant for specific transition",
        why: "Creates predictable auditory cue for change",
        page: 38
      },
      9: {
        number: 9,
        name: "Backward chaining",
        when: "Teaching new transition routine",
        how: "Start by teaching last step first, work backwards",
        why: "Ensures success and builds confidence",
        page: 45
      },
      11: {
        number: 11,
        name: "Transition buddy system",
        when: "Group transitions",
        how: "Pair with understanding peer for support",
        why: "Provides model and reduces anxiety",
        page: 56
      }
    }
  },

  meltdownShutdown: {
    title: "De-escalation Strategies for Meltdowns/Shutdowns",
    totalStrategies: 12,
    strategies: {
      1: {
        number: 1,
        name: "Reduce verbal input",
        when: "During escalation or meltdown",
        how: "Stop talking, use gestures or visual cards only",
        why: "Verbal processing becomes impossible during meltdown",
        page: 7
      },
      3: {
        number: 3,
        name: "Safe space protocol",
        when: "Child showing early warning signs",
        how: "Guide to predetermined calm space without forcing",
        why: "Environment change can prevent full meltdown",
        page: 14,
        materials: ["Calm space setup"]
      },
      5: {
        number: 5,
        name: "Co-regulation breathing",
        when: "After peak of meltdown",
        how: "Model slow breathing without verbal instruction",
        why: "Helps reset nervous system through mirror neurons",
        page: 26
      },
      7: {
        number: 7,
        name: "Recovery time allowance",
        when: "After meltdown ends",
        how: "Allow 20-30 minutes before placing demands",
        why: "Nervous system needs time to fully recover",
        page: 38
      },
      9: {
        number: 9,
        name: "Shutdown respect",
        when: "Child has withdrawn/shut down",
        how: "Give space, stay nearby, don't force interaction",
        why: "Shutdown is protective response that needs time",
        page: 52
      }
    }
  },

  executiveFunction: {
    title: "Strategies to Improve Executive Functioning",
    totalStrategies: 20,
    strategies: {
      1: {
        number: 1,
        name: "Task breakdown cards",
        when: "Multi-step tasks",
        how: "Break task into single steps on separate cards",
        why: "Reduces cognitive load and provides clear sequence",
        page: 9,
        materials: ["Task cards", "Card holder"]
      },
      5: {
        number: 5,
        name: "Visual timers for tasks",
        when: "Time-limited activities",
        how: "Use timer that shows time passing visually",
        why: "Makes abstract concept of time concrete",
        page: 24,
        materials: ["Visual timer"]
      },
      8: {
        number: 8,
        name: "Now and Next boards",
        when: "Difficulty with task initiation",
        how: "Show current task and what comes after",
        why: "Provides motivation and clear endpoint",
        page: 41,
        materials: ["Now/Next board"]
      },
      12: {
        number: 12,
        name: "Checklist with visuals",
        when: "Daily routines",
        how: "Picture checklist for morning/evening routines",
        why: "Supports independence and reduces prompting",
        page: 58,
        materials: ["Visual checklist"]
      },
      16: {
        number: 16,
        name: "Work systems",
        when: "Independent work time",
        how: "Left to right system with 'finished' box",
        why: "Provides structure and clear completion point",
        page: 77,
        materials: ["Work boxes", "Finished box"]
      }
    }
  },

  anxiety: {
    title: "6 Key Strategies for Managing Anxiety",
    totalStrategies: 6,
    strategies: {
      1: {
        number: 1,
        name: "Worry time scheduling",
        when: "Persistent worrying throughout day",
        how: "Designate specific 15-minute 'worry time'",
        why: "Contains anxiety to manageable period",
        page: 12
      },
      2: {
        number: 2,
        name: "5-4-3-2-1 grounding",
        when: "Anxiety escalating",
        how: "Name 5 things seen, 4 heard, 3 touched, 2 smelled, 1 tasted",
        why: "Grounds in present moment through senses",
        page: 23
      },
      3: {
        number: 3,
        name: "Social stories for worries",
        when: "Specific situation anxiety",
        how: "Write story about situation with coping strategies",
        why: "Prepares child and provides concrete strategies",
        page: 35,
        materials: ["Social story template"]
      },
      4: {
        number: 4,
        name: "Catastrophe scale",
        when: "Everything feels like disaster",
        how: "Rate problems 1-10 with visual examples",
        why: "Puts problems in perspective visually",
        page: 48,
        materials: ["Catastrophe scale visual"]
      },
      5: {
        number: 5,
        name: "Calm kit creation",
        when: "Proactive anxiety management",
        how: "Child chooses 5 calming items for portable kit",
        why: "Gives control and portable coping tools",
        page: 61,
        materials: ["Small box", "Calming items"]
      },
      6: {
        number: 6,
        name: "Breathing shapes",
        when: "Teaching breathing regulation",
        how: "Trace shapes while breathing in/out",
        why: "Makes breathing exercise concrete and engaging",
        page: 72,
        materials: ["Shape cards"]
      }
    }
  }
};

/**
 * Helper function to find strategies by topic
 */
export function findStrategiesByTopic(topic: string): Strategy[] {
  const results: Strategy[] = [];
  const topicLower = topic.toLowerCase();
  
  Object.values(SUE_LARKEY_STRATEGIES).forEach(collection => {
    Object.values(collection.strategies).forEach(strategy => {
      if (strategy.name.toLowerCase().includes(topicLower) ||
          strategy.when.toLowerCase().includes(topicLower) ||
          strategy.how.toLowerCase().includes(topicLower)) {
        results.push(strategy);
      }
    });
  });
  
  return results;
}

/**
 * Get strategy by collection and number
 */
export function getStrategy(collection: string, number: number): Strategy | undefined {
  return SUE_LARKEY_STRATEGIES[collection]?.strategies[number];
}

/**
 * Get all strategies for a specific challenge type
 */
export function getStrategiesForChallenge(challengeType: string): Strategy[] {
  const mapping: Record<string, string[]> = {
    'sensory': ['sensory'],
    'communication': ['communication'],
    'behavior': ['meltdownShutdown', 'sensory'],
    'transition': ['transitions', 'executiveFunction'],
    'anxiety': ['anxiety', 'sensory'],
    'classroom': ['classroom', 'executiveFunction'],
    'meltdown': ['meltdownShutdown'],
    'executive': ['executiveFunction']
  };
  
  const collections = mapping[challengeType.toLowerCase()] || [];
  const results: Strategy[] = [];
  
  collections.forEach(collectionName => {
    const collection = SUE_LARKEY_STRATEGIES[collectionName];
    if (collection) {
      results.push(...Object.values(collection.strategies));
    }
  });
  
  return results;
}