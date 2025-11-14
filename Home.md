# Welcome to Uncharted Lands Wiki

This wiki contains comprehensive documentation for the Uncharted Lands multiplayer strategy game.

> 📖 **Wiki URL**: https://github.com/KungRaseri/uncharted-lands/wiki

---

## 📚 Documentation Pages

### Game Design Documentation

> **📖 Start Here**: [Design Docs Quick Start](game-design/DESIGN_DOCS_README.md) - Complete guide to using the game design documentation

#### Core Documents

- **[Game Design Document - Home](game-design/HOME.md)** - Landing page with overview and quick links
- **[Table of Contents](game-design/GDD-Table-of-Contents.md)** - Comprehensive navigation to all GDD sections
- **[Complete GDD](game-design/GAME_DESIGN_DOCUMENT.md)** - Full document (6,400+ lines, all sections in one file)

#### GDD Sections (Recommended Reading Order)

1. **[Executive Summary](game-design/sections/01_ExecutiveSummary.md)** - Game concept, core pillars, target audience, USPs
2. **[Game Overview](game-design/sections/02_GameOverview.md)** - Player journey, session types, game flow
3. **[Core Game Systems](game-design/sections/03_CoreGameSystems.md)** - 7 major systems (Resources, Settlements, Population, Building, World, Game Loop, Multiplayer)
4. **[Detailed Feature Specifications](game-design/sections/04_DetailedFeatureSpecifications.md)** - 5 implemented features with code references
5. **[Technical Architecture](game-design/sections/05_TechnicalArchitecture.md)** - System diagrams, tech stack, database schema, API structure
6. **[Content & Balance](game-design/sections/06_ContentBalance.md)** - Balance tables, formulas, disaster mechanics, construction times
7. **[User Experience](game-design/sections/07_UserExperience.md)** - UI/UX principles, screen layouts, accessibility, responsive design
8. **[Future Roadmap](game-design/sections/08_FutureRoadmap.md)** - Development phases 1-6, timeline, priorities
9. **[Appendices](game-design/sections/09_Appendices.md)** - Formulas, config files, contributing guidelines, version history

#### Implementation & Planning

- **[GDD Implementation Tracker](game-design/GDD_IMPLEMENTATION_TRACKER.md)** - Current status of all features (✅/🚧/📋)
  - What's implemented vs. planned
  - Priority actions for next sprints
  - Missing database tables and API endpoints
- **[Feature Spec Template](game-design/templates/FEATURE_SPEC_TEMPLATE.md)** - Template for implementing new features
  - User stories and acceptance criteria
  - Database changes and API endpoints
  - Socket.IO events and game logic
  - Testing and rollout strategy
- **[Document Breakdown Plan](game-design/DOCUMENT_BREAKDOWN_PLAN.md)** - How the GDD was organized into sections

**Local Files**: All game design docs are in [`docs/game-design/`](game-design/) for offline access and editing.

### Development Guides

- **[Database Guide](https://github.com/KungRaseri/uncharted-lands/wiki/Database-Guide)** - Drizzle ORM schema, migrations, and best practices
- **[Testing Guide](https://github.com/KungRaseri/uncharted-lands/wiki/Testing-Guide)** - Unit testing with Vitest and E2E testing with Playwright
- **[Server Architecture](https://github.com/KungRaseri/uncharted-lands/wiki/Server-Architecture)** - Backend server design and infrastructure
- **[WebSocket API](https://github.com/KungRaseri/uncharted-lands/wiki/WebSocket-API)** - Real-time game server Socket.IO API reference

### Game Systems

- **[World Generation](https://github.com/KungRaseri/uncharted-lands/wiki/World-Generation)** - Procedural world generation algorithms
- **[Resource Generation](https://github.com/KungRaseri/uncharted-lands/wiki/Resource-Generation)** - Resource distribution and calculation
- **[Settlement Mechanics](https://github.com/KungRaseri/uncharted-lands/wiki/Settlement-Mechanics)** - Settlement building and management
- **Combat System** - Battle mechanics and unit systems _(planned)_

### Deployment

- **[Vercel Deployment](https://github.com/KungRaseri/uncharted-lands/wiki/Vercel-Deployment)** - Production deployment guide
- **Database Setup** - PostgreSQL configuration and hosting _(see Database Guide)_
- **Environment Configuration** - Environment variables and secrets _(see respective guides)_

---

## 🚀 Quick Start

### For Developers

**New to the project?** Start here:
1. Read the **[Design Docs Quick Start](https://github.com/KungRaseri/uncharted-lands/wiki/Design-Docs-Quick-Start)** to understand the documentation structure
2. Review the **[Game Design Document](https://github.com/KungRaseri/uncharted-lands/wiki/Game-Design-Document)** to understand game mechanics
3. Check the **[Implementation Tracker](https://github.com/KungRaseri/uncharted-lands/wiki/GDD-Implementation-Tracker)** to see what's implemented
4. Follow the setup instructions below

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or pnpm

### Initial Setup

```bash
# Clone the repository
git clone https://github.com/KungRaseri/uncharted-lands.git client
cd client

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations (from server directory)
cd ../server
npm run db:push

# Start development server (from client directory)
cd ../client
npm run dev
```

### Running Tests

```bash
# Unit tests
npm run test:unit

# E2E tests
npm test

# With coverage
npm run coverage
```

---

## 🎮 Technology Stack

### Client (Frontend)

- **Framework**: SvelteKit 2 + Svelte 5
- **UI**: Tailwind CSS 4 + Skeleton UI 4
- **Database Access**: Drizzle ORM + PostgreSQL (migrated from Prisma)
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Deployment**: Vercel

### Server (Backend)

- **Runtime**: Node.js 22+ + TypeScript 5.7+
- **Real-Time**: Socket.IO 4.8+ with typed events
- **Database**: Drizzle ORM + PostgreSQL
- **Game Loop**: 60Hz event-driven game loop
- **Architecture**: Event handlers + middleware pipeline
- **Deployment**: Railway/Render (persistent connections)

---

## 🗺️ Project Structure

```
uncharted-lands/
├── client/          # SvelteKit frontend
│   ├── src/
│   │   ├── routes/  # Page routes
│   │   ├── lib/     # Shared code
│   │   └── hooks.*  # SvelteKit hooks
│   ├── docs/        # Documentation wiki
│   │   ├── game-design/     # Game Design Document
│   │   └── templates/       # Feature spec template
│   └── tests/       # E2E tests
│
└── server/          # Game server
    ├── src/         # Server code
    │   ├── db/      # Drizzle ORM schema & queries
    │   ├── events/  # Socket.IO event handlers
    │   ├── game/    # Game loop & calculators
    │   └── index.ts # Main server entry
    └── drizzle/     # Database migrations
```

---

## 🤝 Contributing

### When Implementing New Features

Follow the **[Design Docs Quick Start](game-design/DESIGN_DOCS_README.md)** workflow:

1. **Check the GDD** - Review game design specifications:
   - Start with [Table of Contents](game-design/GDD-Table-of-Contents.md)
   - Read relevant section (e.g., [Core Game Systems](game-design/sections/03_CoreGameSystems.md))
2. **Check Implementation Status** - Verify feature isn't already implemented using the [Implementation Tracker](game-design/GDD_IMPLEMENTATION_TRACKER.md)
3. **Create Feature Spec** - Copy the [Feature Spec Template](game-design/templates/FEATURE_SPEC_TEMPLATE.md) to `docs/game-design/features/[feature-name].md` and fill in all sections
4. **Implement** - Follow your spec, test as you go, commit frequently
5. **Update Documentation** - Mark as ✅ in Implementation Tracker, update GDD if design changed

### When Adding to this Wiki

1. **Use descriptive page names** with proper capitalization
2. **Link related pages** using `[[Page Name]]` syntax
3. **Include code examples** where helpful
4. **Focus on game mechanics** and project-specific functionality
5. **Keep pages concise** - split large topics into multiple pages

### Wiki Conventions

- Page names use Title Case with spaces or hyphens
- Use `[[Link Text]]` for internal wiki links when using GitHub Wiki syntax
- Use full URLs when linking from README files
- Code blocks should specify language for syntax highlighting
- Include navigation links at the bottom of long pages

---

## 📞 Links

- **GitHub Repository**: https://github.com/KungRaseri/uncharted-lands
- **GitHub Wiki**: https://github.com/KungRaseri/uncharted-lands/wiki
- **Live Game**: Coming soon
- **Discord**: Coming soon

---

_Last updated: November 14, 2025_
