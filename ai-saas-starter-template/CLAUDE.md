# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI SaaS Starter - A modern SaaS application template with AI chat, Stripe payments, and Supabase integration.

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

## Architecture

### Current Stack (JSON-First Development)
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Data**: JSON files (temporary, will migrate to Supabase)
- **Auth**: Custom auth context with localStorage (temporary)
- **Container**: Docker with multi-stage builds
- **Database**: PostgreSQL (Docker container, ready for Supabase)

### Planned Stack
- **Database**: Supabase (PostgreSQL + real-time)
- **Auth**: Supabase Auth
- **Payments**: Stripe
- **AI**: OpenAI/Anthropic via API routes

### Project Structure
```
src/
├── app/           # Next.js app router pages
├── components/    # React components
├── lib/          # Utilities and core logic
│   ├── db.ts     # Data access layer
│   ├── types.ts  # TypeScript types
│   └── auth-context.tsx  # Auth provider
└── data/         # JSON mock data
    ├── users.json
    ├── subscriptions.json
    ├── plans.json
    └── chats.json
```

### Data Access Pattern
All data operations go through `src/lib/db.ts` which provides async functions that simulate database operations. This abstraction allows easy migration to Supabase later.

```typescript
// Example usage
import { getUser, getUserSubscription } from '@/lib/db';

const user = await getUser(userId);
const subscription = await getUserSubscription(userId);
```

### Development Phases

1. **Phase 1: JSON Backend** (Current)
   - Mock data in JSON files
   - Simulated async operations
   - Focus on UI/UX development

2. **Phase 2: Stripe Integration**
   - Add Stripe SDK
   - Implement checkout flow
   - Webhook handling

3. **Phase 3: Supabase Migration**
   - Replace JSON with Supabase
   - Implement real auth
   - Add real-time features

4. **Phase 4: AI Integration**
   - Add OpenAI/Anthropic
   - Streaming chat UI
   - Usage tracking

### Key Design Decisions

1. **JSON-First**: Enables rapid development without external dependencies
2. **Type Safety**: Full TypeScript with strict types
3. **Abstraction Layer**: Easy migration path from JSON to Supabase
4. **Component Architecture**: Modular, reusable components

### Common Tasks

#### Adding New Data Types
1. Add type definition in `src/lib/types.ts`
2. Create JSON file in `src/data/`
3. Add access functions in `src/lib/db.ts`

#### Creating Pages
1. Add route file in `src/app/`
2. Use data access functions from `src/lib/db.ts`
3. Handle loading and error states

#### Styling
- Use Tailwind CSS utility classes
- Follow mobile-first responsive design
- Keep consistent spacing and colors

### Environment Variables (Future)
When migrating to production services:
```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# OpenAI
OPENAI_API_KEY=
```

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