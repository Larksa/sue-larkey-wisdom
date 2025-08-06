# Customization Checklist for New Projects

Use this checklist when starting a new project from the AI SaaS Starter template.

## ✅ Initial Setup

### Project Identity
- [ ] Update `package.json`:
  - [ ] Change `"name"` to your project name
  - [ ] Update `"description"`
  - [ ] Update `"version"` to `"0.1.0"`
  - [ ] Update `"author"` if needed

### Git Repository
- [ ] Initialize git: `git init`
- [ ] Create initial commit: `git add . && git commit -m "Initial commit"`
- [ ] Add remote origin: `git remote add origin <your-repo-url>`
- [ ] Push to GitHub: `git push -u origin main`

### Environment Setup
- [ ] Copy `.env.example` to `.env`
- [ ] Configure environment variables:
  ```
  # When ready to add:
  NEXT_PUBLIC_APP_NAME="Your App Name"
  NEXT_PUBLIC_APP_URL="http://localhost:3000"
  
  # Supabase (when integrating)
  NEXT_PUBLIC_SUPABASE_URL=""
  NEXT_PUBLIC_SUPABASE_ANON_KEY=""
  SUPABASE_SERVICE_KEY=""
  
  # Stripe (when integrating)
  STRIPE_SECRET_KEY=""
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""
  STRIPE_WEBHOOK_SECRET=""
  
  # OpenAI/Anthropic (when integrating)
  OPENAI_API_KEY=""
  ANTHROPIC_API_KEY=""
  ```

## 🎨 Branding & UI

### Basic Branding
- [ ] Update site metadata in `src/app/layout.tsx`:
  - [ ] Title
  - [ ] Description
  - [ ] Keywords
- [ ] Replace `src/app/favicon.ico` with your logo
- [ ] Update hero text in `src/app/page.tsx`
- [ ] Customize color scheme in `src/app/globals.css`

### Navigation & Pages
- [ ] Update navigation items in `src/components/dashboard-layout.tsx`
- [ ] Modify dashboard sections based on your needs
- [ ] Remove or add dashboard pages as needed

## 📊 Data Layer

### Current JSON Structure
- [ ] Review data models in `src/lib/types.ts`
- [ ] Modify types to match your domain:
  - [ ] User model
  - [ ] Subscription model
  - [ ] Plan model
  - [ ] Chat/Conversation model (or replace with your domain model)

### Mock Data
- [ ] Update `src/data/users.json` with test users
- [ ] Customize `src/data/plans.json` with your pricing tiers
- [ ] Modify `src/data/subscriptions.json` as needed
- [ ] Replace `src/data/chats.json` with your domain data

### Data Access Layer
- [ ] Review functions in `src/lib/db.ts`
- [ ] Add new data access functions for your features
- [ ] Keep the async pattern for easy database migration later

## 🔐 Authentication

### Current Setup (localStorage)
- [ ] Review `src/lib/auth-context.tsx`
- [ ] Decide on authentication strategy:
  - [ ] Keep mock auth for MVP
  - [ ] Integrate Supabase Auth
  - [ ] Use NextAuth.js
  - [ ] Custom JWT implementation

### User Flow
- [ ] Customize sign-up fields in `src/components/auth/sign-up-form.tsx`
- [ ] Modify sign-in flow in `src/components/auth/sign-in-form.tsx`
- [ ] Update protected route logic in `src/components/protected-route.tsx`

## 💰 Payments Integration (When Ready)

### Stripe Setup
- [ ] Create Stripe account
- [ ] Add Stripe keys to `.env`
- [ ] Create products and prices in Stripe Dashboard
- [ ] Implement checkout flow:
  - [ ] Add `/api/stripe/checkout` endpoint
  - [ ] Add `/api/stripe/webhook` endpoint
  - [ ] Update subscription page UI

### Subscription Logic
- [ ] Define subscription tiers
- [ ] Implement feature gating
- [ ] Add usage tracking if needed

## 🤖 AI Integration (When Ready)

### Choose AI Provider
- [ ] OpenAI GPT-4
- [ ] Anthropic Claude
- [ ] Both (with provider selection)
- [ ] Other (Gemini, Llama, etc.)

### Implementation
- [ ] Add API keys to `.env`
- [ ] Create `/api/chat` endpoint
- [ ] Implement streaming responses
- [ ] Add rate limiting
- [ ] Track token usage

## 🗄️ Database Migration (When Ready)

### From JSON to Supabase
- [ ] Create Supabase project
- [ ] Design database schema
- [ ] Create tables:
  ```sql
  -- Example schema
  CREATE TABLE users (
    id UUID PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  );
  
  CREATE TABLE subscriptions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    plan_id TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
  );
  ```
- [ ] Update `src/lib/db.ts` functions to use Supabase client
- [ ] Migrate mock data to database
- [ ] Enable Row Level Security (RLS)

## 🚀 Deployment Preparation

### Docker
- [ ] Review `Dockerfile` for production build
- [ ] Update `docker-compose.yml` for your services
- [ ] Test Docker build: `npm run docker:build`

### Environment Variables
- [ ] Set up production environment variables
- [ ] Configure secrets management
- [ ] Set up different configs for staging/production

### Hosting Options
- [ ] Vercel (easiest for Next.js)
- [ ] Railway
- [ ] Fly.io
- [ ] AWS/GCP/Azure
- [ ] Self-hosted VPS

## 📈 Analytics & Monitoring

### Analytics
- [ ] Add analytics (Vercel, Google, Plausible, etc.)
- [ ] Set up conversion tracking
- [ ] Implement user event tracking

### Error Monitoring
- [ ] Set up Sentry or similar
- [ ] Configure error boundaries
- [ ] Add logging service

## 🧪 Testing

### Add Tests
- [ ] Set up testing framework (Jest, Vitest)
- [ ] Add unit tests for utilities
- [ ] Add integration tests for API routes
- [ ] Add E2E tests (Playwright, Cypress)

## 📝 Documentation

### Update Documentation
- [ ] Create project-specific README
- [ ] Document API endpoints
- [ ] Add setup instructions for team
- [ ] Create user documentation

## 🎯 Feature Checklist

Based on your specific SaaS:
- [ ] Define core features
- [ ] Prioritize MVP features
- [ ] Plan feature rollout
- [ ] Set up feature flags

## 🔒 Security

### Security Review
- [ ] Review authentication flow
- [ ] Implement rate limiting
- [ ] Add CORS configuration
- [ ] Set up CSP headers
- [ ] Validate and sanitize inputs
- [ ] Implement proper authorization

## 🎉 Launch Checklist

### Pre-Launch
- [ ] Domain setup
- [ ] SSL certificates
- [ ] Email configuration (transactional & marketing)
- [ ] Terms of Service
- [ ] Privacy Policy
- [ ] Cookie Policy
- [ ] GDPR compliance (if applicable)

### Launch Day
- [ ] Deploy to production
- [ ] Test all critical paths
- [ ] Monitor for errors
- [ ] Be ready to roll back if needed

---

## Notes

- Start with the simplest implementation that works
- Progressively enhance as you validate the idea
- Keep the abstraction layers (like `db.ts`) for easy migration
- Document decisions and changes in your project-specific CLAUDE.md

Remember: This template is designed to get you started quickly. Don't try to implement everything at once. Focus on your MVP and iterate based on user feedback.