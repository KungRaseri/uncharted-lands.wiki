# Welcome to Uncharted Lands Wiki

This wiki contains comprehensive documentation for the Uncharted Lands multiplayer strategy game.

---

## 📚 Documentation Pages

### Development Guides

- **[[Database Guide]]** - Prisma schema, migrations, seeding, and best practices
- **[[Testing Guide]]** - Unit testing with Vitest and E2E testing with Playwright
- **[[Server Architecture]]** - Backend server design and infrastructure
- **[[WebSocket API]]** - Real-time game server API reference

### Game Systems

- **[[World Generation]]** - Procedural world generation algorithms
- **[[Resource Generation]]** - Resource distribution and calculation
- **[[Settlement Mechanics]]** - Settlement building and management
- **[[Combat System]]** - Battle mechanics and unit systems

### Deployment

- **[[Vercel Deployment]]** - Production deployment guide
- **[[Database Setup]]** - PostgreSQL configuration and hosting
- **[[Environment Configuration]]** - Environment variables and secrets

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or pnpm

### Initial Setup

```bash
# Clone the repository
git clone https://github.com/KungRaseri/uncharted-lands.git
cd uncharted-lands/client

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npx prisma migrate dev

# Start development server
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
- **Database**: PostgreSQL + Prisma ORM
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Deployment**: Vercel

### Server (Backend)

- **Runtime**: Node.js + TypeScript
- **WebSockets**: Socket.IO
- **Architecture**: Event-driven game loop
- **State**: In-memory with Redis caching

---

## 🗺️ Project Structure

```
uncharted-lands/
├── client/          # SvelteKit frontend
│   ├── src/
│   │   ├── routes/  # Page routes
│   │   ├── lib/     # Shared code
│   │   └── hooks.*  # SvelteKit hooks
│   ├── prisma/      # Database schema
│   └── tests/       # E2E tests
│
└── server/          # Game server
    └── src/         # Server code
```

---

## 🤝 Contributing

When adding to this wiki:

1. **Use descriptive page names** with proper capitalization
2. **Link related pages** using `[[Page Name]]` syntax
3. **Include code examples** where helpful
4. **Focus on game mechanics** and project-specific functionality
5. **Keep pages concise** - split large topics into multiple pages

### Wiki Conventions

- Page names use Title Case with spaces or hyphens
- Use `[[Link Text]]` for internal wiki links
- Code blocks should specify language for syntax highlighting
- Include navigation links at the bottom of long pages

---

## 📞 Links

- **GitHub Repository**: https://github.com/KungRaseri/uncharted-lands
- **Live Game**: Coming soon
- **Discord**: Coming soon

---

_Last updated: November 2025_
