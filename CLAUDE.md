# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Sue Larkey Autism Expert Chat System - A specialized AI chat platform providing expert autism and neurodiversity support based on Sue Larkey's knowledge base through an intelligent multi-agent system.

## Commands

### Development
- `npm run dev` - Start development server (http://localhost:3000)
- `npm run build` - Build for production
- `npm run start` - Run production server
- `npm run lint` - Run ESLint

### Docker Commands
- `npm run docker:dev` - Start all services with Docker Compose
- `npm run docker:dev:logs` - View logs from web service
- `npm run docker:down` - Stop all services
- `npm run docker:clean` - Stop and remove all volumes
- `npm run docker:build` - Build production image
- `npm run docker:run` - Run production container

### Testing (Future)
- `npm run test` - Run unit tests (when implemented)
- `npm run test:e2e` - Run end-to-end tests (when implemented)

## High-Level Architecture

### Multi-Agent System Design
The system uses a modular agent architecture where specialized agents work in parallel to provide comprehensive autism support:

```
User Question → Orchestrator → Agent Activation → Parallel Processing
                                       ↓
                    [Sensory] [Behavior] [IEP] [Communication] [Anxiety]
                                       ↓
                    Knowledge Base Search (Enhanced by Agents)
                                       ↓
                    Synthesis → Sue Larkey Voice → Response
```

Key architectural decisions:
- **Gemini-only approach**: Leverages 1M token context window instead of vector DB
- **Parallel agent processing**: Multiple agents analyze simultaneously for speed
- **Modular agents**: Can activate/deactivate based on subscription tier
- **Context management**: Stores last 5-10 questions for continuity

### Agent System Structure
```
src/lib/agents/
├── registry.ts         # Dynamic agent management
├── base.ts            # Abstract agent class
├── orchestrator/      # Coordinates agent activation
│   ├── index.ts       # Main orchestration logic
│   └── analyzer.ts    # Question complexity analysis
├── core/              # Essential behavioral agents
├── learning/          # Learning difference agents
├── emotional/         # Mental health agents
└── specialized/       # Condition-specific agents
```

### Knowledge Base Architecture
```
src/data/knowledge/
├── courses/           # 16 professional development courses
├── books/            # Sue Larkey's published books
├── templates/        # IEP templates, visual schedules
└── metadata/         # Topic indexing and categorization
```

The knowledge base is loaded entirely into Gemini's context for each query, eliminating the need for vector databases in the MVP.

### Subscription Tiers & Agent Access
```typescript
free:    1 question/day,  3 core agents
starter: 20 questions/mo, 6 agents ($5/month)
pro:     Unlimited,       All agents ($30/month)
```

### Data Flow for Question Processing

1. **Question Analysis**: Orchestrator analyzes keywords, complexity, user type
2. **Agent Activation**: 3-6 agents selected based on question context
3. **Parallel Search**: Each agent enhances search with specialized terms
4. **Knowledge Retrieval**: Full knowledge base searched with agent enhancements
5. **Multi-Stage Processing**:
   - Stage 1: Raw search results
   - Stage 2: Agent-specific analysis
   - Stage 3: Sue Larkey framework application
   - Stage 4: Response formatting
6. **Streaming Response**: Delivered via Vercel AI SDK

### Critical Implementation Details

#### Gemini API Integration
- Uses Gemini 1.5 Flash for search/analysis ($0.075/1M tokens)
- Uses Gemini 1.5 Pro for final responses ($1.25/1M tokens)
- Estimated cost: ~$0.04 per question
- Full knowledge base fits in single context window

#### Agent Orchestration
The orchestrator (`/lib/orchestrator/index.ts`) determines which agents to activate based on:
- Question keywords and topics
- User type (teacher/parent/carer)
- Subscription level
- System load (can limit agents for performance)

#### IEP Planning Agent
Special agent that generates:
- SMART goals based on challenges
- Accommodation recommendations
- Behavior support plans
- Progress monitoring tools

### Environment Variables Required
```
# Core Services
GEMINI_API_KEY=              # Google AI Studio
DATABASE_URL=                 # PostgreSQL connection
NEXT_PUBLIC_APP_URL=          # Base URL

# Future Services
STRIPE_SECRET_KEY=            # When adding payments
STRIPE_WEBHOOK_SECRET=        # Stripe webhooks
UPSTASH_REDIS_URL=           # When adding caching
```

### Development Workflow

#### Adding New Agents
1. Create agent class in appropriate category folder
2. Extend base Agent class with required methods
3. Register in agent registry
4. Add activation logic to orchestrator
5. Test with relevant questions

#### Modifying Knowledge Base
1. Add content to `/src/data/knowledge/`
2. Update metadata indexes
3. Reload knowledge loader
4. Test agent responses

### Performance Targets
- Response time: < 3 seconds (95th percentile)
- Agent activation: < 500ms
- Parallel processing: All agents complete within 2s
- Token usage: < 600k per question average

### Docker Development Gotchas

1. **Hot Reload Not Working**
   - Ensure `WATCHPACK_POLLING=true` is set in docker-compose.yml
   - Check volume mounts in docker-compose.yml
   - Restart containers if needed

2. **Node Modules Conflicts**
   - Always mount `/app/node_modules` as separate volume
   - This prevents host/container conflicts

3. **Container Exit Issues**
   - Always specify explicit command in docker-compose.yml
   - Use `command: npm run dev` to prevent exit

4. **Database Connection**
   - Use service names for container-to-container (e.g., `db:5432`)
   - Use localhost for browser access (e.g., `localhost:5432`)

5. **Port Binding**
   - Ensure ports aren't already in use: `lsof -i :3000`
   - Kill existing processes if needed