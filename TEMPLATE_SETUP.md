# AI SaaS Starter Template - Quick Start Guide

## 🚀 Create New Project from Template

### Option 1: Using the Initialization Script
```bash
# From ~/templates directory
./create-ai-saas-project.sh my-new-saas
```

### Option 2: Manual Setup
```bash
# 1. Copy template to new location
cp -r ~/templates/ai-saas-starter-template ~/projects/my-new-saas
cd ~/projects/my-new-saas

# 2. Initialize git repository
git init
git add .
git commit -m "Initial commit from AI SaaS template"

# 3. Install dependencies
npm install

# 4. Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# 5. Start development server
npm run dev
```

## 📦 What's Included

### Core Features
- ✅ Next.js 15 with App Router
- ✅ TypeScript configuration
- ✅ Tailwind CSS v4
- ✅ Docker setup (development & production)
- ✅ Authentication flow (sign up, sign in, protected routes)
- ✅ Dashboard with sidebar navigation
- ✅ Subscription management UI
- ✅ Chat interface for AI integration
- ✅ Settings page
- ✅ JSON-based data layer (easy to replace with database)

### Project Structure
```
src/
├── app/              # Next.js pages and API routes
│   ├── dashboard/    # Protected dashboard pages
│   ├── sign-in/      # Authentication pages
│   └── api/          # API endpoints
├── components/       # Reusable React components
├── lib/             # Core utilities and logic
│   ├── db.ts        # Data access layer
│   ├── types.ts     # TypeScript definitions
│   └── auth-context.tsx
└── data/            # JSON mock data
```

## 🏃 Quick Commands

```bash
# Development
npm run dev              # Start dev server on http://localhost:3000
npm run lint            # Run ESLint
npm run build           # Build for production

# Docker
npm run docker:dev      # Start with Docker Compose
npm run docker:down     # Stop all containers
npm run docker:clean    # Clean up volumes
```

## 🔧 First Steps After Creating Project

1. **Update package.json**
   - Change `"name"` field to your project name
   - Update `"version"` if needed

2. **Configure Authentication**
   - Currently using mock auth with localStorage
   - Ready to integrate with Supabase Auth or other providers

3. **Set Up Database**
   - Currently using JSON files via `src/lib/db.ts`
   - Abstraction layer makes it easy to swap for real database

4. **Customize Branding**
   - Update site title in `src/app/layout.tsx`
   - Replace favicon in `src/app/favicon.ico`
   - Modify color scheme in `src/app/globals.css`

5. **Add Your API Keys** (when ready)
   - OpenAI/Anthropic for AI features
   - Stripe for payments
   - Supabase for database

## 🎯 Development Workflow

1. **Start with JSON**: Develop features quickly with mock data
2. **Build UI/UX**: Focus on user experience without backend complexity
3. **Add Real Services**: Gradually replace mocks with real integrations
4. **Deploy**: Use Docker for consistent deployments

## 📝 Notes

- All data operations go through `src/lib/db.ts` for easy migration
- Authentication context is in `src/lib/auth-context.tsx`
- TypeScript types are centralized in `src/lib/types.ts`
- The template is designed for gradual enhancement

## 🆘 Common Issues

### Port 3000 Already in Use
```bash
# Find and kill the process
lsof -i :3000
kill -9 <PID>
```

### Docker Issues
```bash
# Clean restart
npm run docker:clean
npm run docker:dev
```

### Node Modules Issues
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## 📚 Next Steps

See `CUSTOMIZATION_CHECKLIST.md` for detailed customization guide.