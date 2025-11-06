# Uncharted Lands - Client Documentation

Welcome to the Uncharted Lands client documentation. This knowledge base is organized by topic for easy navigation.

## 📚 Documentation Structure

### Game Mechanics
Core game systems and algorithms:
- [World Generation Guide](game-mechanics/WORLD_GENERATION_GUIDE.md) - Procedural world generation system
- [Resource Generation System](game-mechanics/RESOURCE_GENERATION_SYSTEM.md) - Resource distribution algorithms

### Deployment
Production deployment guides:
- [Vercel Deployment](deployment/VERCEL_DEPLOYMENT.md) - Complete Vercel deployment guide with database setup

### Development
Development tools and practices:
- [Database Guide](development/database.md) - Prisma schema, migrations, and best practices
- [Testing Guide](development/testing.md) - Unit testing with Vitest and E2E testing with Playwright

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or pnpm

### Setup
```bash
# Install dependencies
npm install

# Set up database
cp .env.example .env
# Edit .env with your database credentials
npx prisma migrate dev

# Start development server
npm run dev
```

### Testing
```bash
# Run unit tests
npm test

# Run E2E tests
npm run test:e2e
```

## 🎮 About Uncharted Lands

Uncharted Lands is a multiplayer strategy game built with:
- **Frontend**: SvelteKit 2 + Svelte 5
- **UI**: Tailwind CSS 4 + Skeleton UI 4
- **Database**: PostgreSQL + Prisma
- **Testing**: Vitest + Playwright
- **Deployment**: Vercel

## 📖 Related Documentation

- [Server Documentation](../../server/docs/README.md) - Backend API and architecture
- [Project Root](../../README.md) - Main project README

## 🤝 Contributing

When adding documentation:
1. Place it in the appropriate topic folder
2. Use clear, descriptive filenames
3. Include code examples where helpful
4. Update this README with links to new docs
5. Focus on game mechanics and project-specific functionality
