# Uncharted Lands - Game Design Documentation

> **Last Updated**: November 13, 2025  
> **Version**: 1.0.0

Welcome to the **Uncharted Lands** game design documentation. This wiki contains comprehensive design specifications for a browser-based, persistent multiplayer settlement-building and disaster survival game.

---

## 📖 Quick Navigation

**Start Here**:
- **[[Table of Contents|GDD-Table-of-Contents]]** - Complete design document index
- **[[Quick Reference|Design-Docs-Quick-Start]]** - How to use these docs
- **[[Implementation Tracker|GDD-Implementation-Tracker]]** - What's built vs. planned

**Core Concept**:
- **Genre**: Cooperative PvE Settlement-Building & Disaster Survival
- **Platform**: Browser-based (Desktop & Mobile)
- **Focus**: Strategic resource management, disaster preparation, and multiplayer cooperation

---

## 🎮 Game Overview

**Uncharted Lands** is a purely cooperative multiplayer game where players build and manage settlements in a procedurally generated world. Unlike traditional strategy games with PvP combat, our focus is on **cooperative disaster survival** and **resource management**.

### Core Pillars
1. **Strategic Resource Management** - Balance production, consumption, and storage
2. **Settlement Growth** - Expand from camps to thriving cities
3. **Disaster Survival** - Prepare for and recover from natural disasters
4. **Multiplayer Cooperation** - Form alliances, guilds, and help each other survive
5. **Real-Time Progression** - 60Hz game loop with continuous resource production

### Unique Features
- **No PvP Combat** - Purely cooperative gameplay
- **Disaster-Focused** - Earthquakes, floods, droughts, plagues, storms
- **Real-Time Persistence** - Resources accumulate even when offline
- **Shared Worlds** - Hundreds of players in procedurally generated worlds
- **Three-Pillar Endgame** - Master Reserves, Diversification, and Efficiency

---

## 📚 Documentation Structure

### Design Documents
All detailed specifications are organized by topic:

1. **[[Executive Summary|GDD-01-Executive-Summary]]** - High-level game concept
2. **[[Game Overview|GDD-02-Game-Overview]]** - Genre, platform, game flow
3. **[[Core Systems|GDD-03-Core-Game-Systems]]** - Resources, settlements, population
4. **[[Detailed Features|GDD-04-Detailed-Feature-Specifications]]** - Implemented features
5. **[[Technical Architecture|GDD-05-Technical-Architecture]]** - System design
6. **[[Content & Balance|GDD-06-Content-Balance]]** - Balance values and formulas
7. **[[User Experience|GDD-07-User-Experience]]** - UI/UX specifications
8. **[[Future Roadmap|GDD-08-Future-Roadmap]]** - Development phases
9. **[[Appendices|GDD-09-Appendices]]** - Reference materials

### Implementation Resources
- **[[Implementation Tracker|GDD-Implementation-Tracker]]** - Current development status
- **[[Feature Spec Template]]** - Template for new features
- **[[Design Docs README|Design-Docs-Quick-Start]]** - How to use and maintain docs

---

## 🚀 Current Status

**Development Phase**: Phase 2 (Expansion)

**Completed Systems** ✅:
- Authentication & account management
- Procedural world generation (7 biomes)
- Real-time resource production (60Hz game loop)
- Settlement creation & management
- Structure building & upgrades
- Population system with happiness mechanics
- Storage management with capacity limits
- Socket.IO multiplayer infrastructure

**In Progress** 🚧:
- Structure upgrade UI improvements
- Multiple settlements per player (UI refinement)
- Advanced resource chains

**Next Phase** 📋:
- Disaster event system (earthquakes, floods, droughts, plagues)
- Construction time system (instant to 30-day builds)
- Structure damage & repair mechanics
- Disaster defense structures (shelters, warning systems)

---

## 🎯 Design Philosophy

### Cooperative PvE Focus
**No warfare, no PvP combat, no resource theft**. Players succeed by helping each other survive disasters and building resilient communities.

### Disaster-Driven Gameplay
Disasters are the primary challenge. Players must:
- **Prepare**: Build shelters, warning systems, stockpile resources
- **Respond**: Evacuate populations, send emergency aid to allies
- **Recover**: Repair structures, restore happiness, rebuild communities

### Meaningful Progression
Three distinct progression paths:
1. **Reserves** - Stockpile resources for long-term survival
2. **Diversification** - Defend against all disaster types
3. **Efficiency** - Optimize production and minimize waste

### Accessible Complexity
- **Easy to start**: Simple resource production and building
- **Deep mastery**: Complex disaster mechanics and cooperative systems
- **No pay-to-win**: Monetization through cosmetics only

---

## 🛠️ Technical Stack

**Frontend**:
- SvelteKit 2.x + Svelte 5 (runes)
- Socket.IO Client (real-time updates)
- Skeleton UI + Tailwind CSS

**Backend**:
- Node.js + Express
- Socket.IO Server (60Hz game loop)
- PostgreSQL 17.5 + Drizzle ORM

**Architecture**:
- Server-authoritative gameplay
- Room-based multiplayer (Socket.IO rooms per world)
- Real-time resource calculation (60 ticks/second)
- Event-driven state updates

---

## 📞 For Developers

### Getting Started
1. Read **[[Design Docs README|Design-Docs-Quick-Start]]** for workflow
2. Check **[[Implementation Tracker|GDD-Implementation-Tracker]]** for current status
3. Use **[[Feature Spec Template]]** for new features
4. Review **[[Technical Architecture|GDD-05-Technical-Architecture]]** for system design

### Key Documents
- **Server Architecture**: `server/README.md`
- **Client Setup**: `client/README.md`
- **Database Schema**: `server/src/db/README.md`
- **Socket.IO Events**: `server/src/types/socket-events.ts`

### Contributing
See `PRE_COMMIT_HOOKS.md` for development workflow.

---

## 📊 Quick Stats

- **Target Audience**: Strategy game enthusiasts, ages 13+
- **Session Types**: 2-5 min (check-in) to 1+ hour (deep planning)
- **World Sizes**: 100x100 to 1,000x1,000 tiles
- **Resources**: 5 base (Food, Water, Wood, Stone, Ore) + 6 special
- **Structures**: 30+ types across 7 categories
- **Disasters**: 15+ types (regional and world-scale)
- **Biomes**: 7 distinct climate zones

---

## 📜 Version History

- **v1.0.0** (November 13, 2025): Complete GDD with all 9 sections
- **v0.9.0** (November 13, 2025): Population system implemented
- **v0.8.0** (October 2025): Game loop and real-time systems
- **v0.7.0** (September 2025): Structure building
- **v0.6.0** (August 2025): World generation

---

**Document Maintained By**: Development Team  
**Review Frequency**: Monthly or after major feature additions  
**Next Review**: December 2025

---

## 🔗 External Links

- [GitHub Repository](https://github.com/KungRaseri/uncharted-lands)
- [Live Demo](TBD)
- [Discord Community](TBD)
