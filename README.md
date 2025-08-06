# AI SaaS Starter Template

A modern, production-ready starter template for building SaaS applications with AI features. Built with Next.js 15, TypeScript, and Tailwind CSS v4.

**This is a template repository. Use it to quickly bootstrap new SaaS projects!**

## ✨ Features

- 🔐 **Authentication System** - Sign in/up flows with protected routes
- 📊 **Dashboard** - Clean, responsive dashboard with navigation
- 💳 **Subscription Ready** - Plans, pricing, and subscription management UI
- 🎨 **Modern UI** - Tailwind CSS v4 with a clean design system
- 📱 **Fully Responsive** - Works great on all devices
- 🐳 **Docker Support** - Development and production containers
- 🔧 **TypeScript** - Full type safety throughout
- 🚀 **Production Ready** - Error handling, loading states, and more

## 🚀 Quick Start

### Using the Script (Recommended)
```bash
# From templates directory
./create-ai-saas-project.sh my-new-saas
```

### Manual Setup
```bash
# Copy template to new project
cp -r ~/templates/ai-saas-starter-template ~/projects/my-new-saas
cd ~/projects/my-new-saas

# Initialize git
git init

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your app!

## 📖 Documentation

- **[Template Setup](./TEMPLATE_SETUP.md)** - Quick start guide for new projects
- **[Customization Checklist](./CUSTOMIZATION_CHECKLIST.md)** - Complete checklist for customizing your project
- **[Original Setup Guide](./SETUP.md)** - Detailed setup and customization instructions
- **[Architecture](./CLAUDE.md)** - Project structure and design decisions

## 🏗️ Built With

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Deployment**: Docker ready, works with Vercel, Railway, etc.

## 🎯 Use Cases

This starter is perfect for:

- **SaaS Products** - Add Stripe and ship your subscription service
- **AI Applications** - Ready for OpenAI/Anthropic integration
- **Internal Tools** - Simplify auth and remove payments for internal use
- **MVPs** - Get to market fast with a solid foundation

## 📁 Project Structure

```
src/
├── app/              # Pages and API routes
├── components/       # Reusable components
├── lib/             # Core utilities
└── data/            # Mock data (temporary)
```

## 🔄 Next Steps

1. **Database**: Migrate from JSON to Supabase/PostgreSQL
2. **Payments**: Add Stripe for real subscriptions
3. **AI**: Integrate OpenAI or Anthropic
4. **Deploy**: Ship to production!

## 🐳 Docker Support

```bash
# Development with hot reload
npm run docker:dev

# Production build
npm run docker:build
npm run docker:run
```

## 🚢 Deployment

Works out of the box with:
- Vercel
- Railway
- Render
- Any Docker host

## 📝 License

MIT License - use this starter for any project!

---

Built with ❤️ to help you ship faster.