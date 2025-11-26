# Game Design Document - Table of Contents

> **Version**: 1.0.0  
> **Last Updated**: November 13, 2025  
> **Status**: Living Document - Active Development

---

## Navigation

**Quick Links**:

- **[[← Home|GDD-HOME]]** - Return to documentation home
- **[[Implementation Tracker|GDD-Implementation-Tracker]]** - What's built vs. planned
- **[[Design Docs Guide|GDD-Quick-Start]]** - How to use these docs

---

## Part I: Overview & Vision

### [[1. Executive Summary|GDD-01-Executive-Summary]]

- Game Concept
- Core Pillars (5)
- Target Audience
- Unique Selling Points

### [[2. Game Overview|GDD-02-Game-Overview]]

- Genre & Platform
- Game Flow (Player Journey)
- Session Types
- Monetization Strategy

---

## Part II: Game Systems

### [[3. Core Systems|GDD-03-Core-Game-Systems]]

**3.1 Resource System**

- Base 5 Resources (Food, Water, Wood, Stone, Ore)
- Special Resources (6 types for disaster mitigation)
- Production & Consumption Mechanics
- Storage System with Capacity Management
- Resource Depletion & Extractor Repurposing

**3.2 Settlement System**

- Settlement Types (Outpost → Village → Town → City)
- Settlement Vulnerability & Disaster Design
- Structure Categories (7 categories, 30+ structures)
- Settlement Networks & Expansion
- Settlement Placement & Founding

**3.3 Population System**

- Population Dynamics (Growth, Immigration, Emigration)
- Happiness Calculation (Multi-factor formula)
- Population Needs (Food, Water, Housing)
- Population Assignment & Labor
- Disaster Impact on Population
- Population Recovery & Resilience
- Happiness Factor Details

**3.4 Building & Construction System**

- Structure Categories (Extractors, Buildings, Defense, etc.)
- Construction Time System (Instant to 30 days)
- Construction Process & Validation
- Prerequisites System
- Structure Damage & Repair System
- Emergency Construction
- Structure Costs & Requirements
- Upgrade System

**3.5 World System**

- World Template System (5 configurations)
- World Generation (Procedural, Seed-based)
- Biomes & Terrain (7 biomes)
- Disaster System (Regional & World-scale)
- Tile Properties

**3.6 Real-Time Game Loop**

- 60Hz Tick System
- Event System (Socket.IO)
- Construction Queue Processing
- Disaster Event Processing
- Game Loop Integration

**3.7 Multiplayer Features**

- World Instances (Room-based)
- Reputation System (14 factors)
- Guild System (Permanent Organizations)
- Alliance System (Personal & Disaster Response)
- NPC Settlement System (Cooperative NPCs)
- Trade System (Player-to-Player)
- Competitive Features (Leaderboards, Achievements)

---

## Part III: Detailed Features

### [[4. Detailed Feature Specifications|GDD-04-Detailed-Features]]

**Implemented Features**:

- Feature 1: Resource Production ✅
- Feature 2: Population Growth ✅
- Feature 3: Structure Building ✅
- Feature 4: Storage Management ✅
- Feature 5: World Generation ✅

**Each Feature Includes**:

- Status & Description
- Implementation Details (Code references)
- Balance Values
- UI/UX Components
- Database Schema
- API Endpoints

---

## Part IV: Technical Specifications

### [[5. Technical Architecture|GDD-05-Technical-Architecture]]

**5.1 System Diagram**

- Client Layer (SvelteKit)
- Server Layer (Node.js + Socket.IO)
- Database Layer (PostgreSQL)

**5.2 Technology Stack**

- Frontend Technologies
- Backend Technologies
- Infrastructure

**5.3 Database Schema Overview**

- Core Tables (Account, Profile, World, Settlement)
- Game State Tables (Structure, Population, Storage)
- Disaster & Events Tables (Planned)
- Multiplayer Tables (Planned)
- Performance Indexes

**5.4 API Structure**

- REST API Endpoints (23+)
- Socket.IO Events (32+)

**5.5 Communication Patterns**

- Admin Operations (REST)
- Game Operations (Socket.IO)
- Data Flow Examples

**5.6 Architecture Decisions & Rationale**

- Decision 1: 60Hz Resources, 10Hz Disasters
- Decision 2: Hybrid Disaster Scheduling
- Decision 3: Gradual Damage Application
- Decision 4: Cooperative PvE Focus
- Decision 5: Server Authority
- Decision 6: Time-Based Construction
- Decision 7: Active vs Passive Upkeep

---

## Part V: Balance & Content

### [[6. Content & Balance|GDD-06-Content-Balance]]

**6.1 Resource Balance**

- Resource Balance Table
- Production Rates
- Consumption Rates

**6.2 Disaster Balance**

- Disaster Frequency Rates (by World Template)
- Disaster Severity Scale (Minor to Catastrophic)
- Structure Damage Calculation (Formulas)
- Repair Cost Multipliers (by Disaster Type)

**6.3 Construction Time Balance**

- Complete Construction Time Table (30+ structures)
- Construction Speed Modifiers
- Upgrade Time & Costs

**6.4 Resource Consumption Balance**

- Population Consumption (Per Capita Per Tick)
- Structure Maintenance (Passive Upkeep)
- Guild & Social Structure Upkeep
- Specialization Structure Upkeep
- Active Consumption (Disaster Response)
- Research Structure Consumption
- Emergency & Disaster Costs

**6.5 Population Balance**

- Growth Curve
- Immigration Rates
- Emigration Rates

**6.6 Structure Health & Repair System**

- Health Thresholds (7 states)
- Performance Effects
- Structure Damage Display

**6.7 World Template Modifiers**

- Survival Mode (Hardcore)
- Standard Mode (Default)
- Relaxed Mode (Casual)
- Fantasy Mode (High Magic)
- Apocalypse Mode (Extreme)
- Custom Template Builder

**6.8 Late Game Balance Goals**

- Three-Pillar Optimization Framework
- End-Game Progression Milestones
- End-Game Cooperative Challenges
- Balance Philosophy Summary

---

## Part VI: User Experience

### [[7. User Experience|GDD-07-User-Experience]]

**7.1 Onboarding Flow**

- New Player Tutorial (8 steps)

**7.2 UI/UX Principles**

- Information Hierarchy
- Real-time Feedback
- Progressive Disclosure
- Responsive Design
- Accessibility

**7.3 Screen Layouts**

- Settlement Dashboard
- Disaster Warning Display
- Disaster Impact UI
- Post-Disaster Recovery UI
- Construction Queue UI
- Cooperative Gameplay UI
- Notification System

**7.4 Mobile & Responsive Design**

- Compact Dashboard (Mobile View)
- Touch Interactions
- Responsive Breakpoints

**7.5 Accessibility Features**

- WCAG 2.1 AA Compliance
- Keyboard Navigation
- Screen Reader Support
- Visual Accessibility
- Reduced Motion
- Customizable UI

**7.6 Information Architecture**

- Navigation Hierarchy (5 levels)
- Context-Sensitive Help
- Global Search

**7.7 Performance & Loading States**

- Loading Indicators
- Progressive Enhancement (5 stages)
- Offline Support

**7.8 Error Handling & User Feedback**

- Error Display (3 types)
- Success Feedback

**7.9 User Onboarding & Tutorials**

- Interactive Tutorial (3 steps)
- Contextual Tips

---

## Part VII: Development Roadmap

### [[8. Future Roadmap|GDD-08-Future-Roadmap]]

**Phase 1: Foundation** ✅ Complete

- 8 completed systems

**Phase 2: Expansion** 🚧 In Progress

- Structure upgrades, multiple settlements, research, trading

**Phase 3: Core Disaster Systems** 📋 High Priority

- Disaster events, construction time, structure damage, defense structures

**Phase 4: Cooperative Multiplayer** 📋 Planned

- Guilds, alliances, NPC settlements, reputation

**Phase 5: Late Game Content** 📋 Planned

- Special resources, world-scale disasters, wonders, endgame progression

**Phase 6: Polish & Launch** 📋 Planned

- Mobile optimization, accessibility, tutorials, analytics, monetization

---

## Part VIII: Reference Materials

### [[9. Appendices|GDD-09-Appendices]]

**A. Balance Formulas**

- Production Formula
- Happiness Formula
- Growth Formula

**B. Configuration Files**

- Game Config Location
- Client Config Location

**C. Contributing**

- Server README
- Client README
- Pre-commit Hooks

**D. Version History**

- Version log with dates

---

## Supporting Documents

### Implementation Resources

- **[[Implementation Tracker|GDD-Implementation-Tracker]]** - Detailed status of all features
- **[[Feature Spec Template|Feature-Spec-Template]]** - Template for implementing new features
- **[[Design Docs README|GDD-Quick-Start]]** - Workflow guide for using these documents

### Technical Documentation

- **Server Architecture**: `server/README.md`
- **Client Architecture**: `client/README.md`
- **Database Guide**: `server/src/db/README.md`
- **Socket.IO Events**: `server/src/types/socket-events.ts`
- **Testing Guide**: `client/docs/Testing-Guide.md`

---

## Document Status

**Completion**: 100%

- ✅ Section 1: Executive Summary
- ✅ Section 2: Game Overview
- ✅ Section 3: Core Systems
- ✅ Section 4: Detailed Features
- ✅ Section 5: Technical Architecture
- ✅ Section 6: Content & Balance
- ✅ Section 7: User Experience
- ✅ Section 8: Future Roadmap
- ✅ Section 9: Appendices

**Total Pages**: 6,402 lines across 9 major sections

---

## Quick Reference

**Most Frequently Referenced**:

1. [[Resource Balance Table|GDD-06-Content-Balance#resource-balance-table]]
2. [[Disaster Balance|GDD-06-Content-Balance#disaster-balance]]
3. [[Construction Time Table|GDD-06-Content-Balance#construction-time-balance]]
4. [[Structure Categories|GDD-03-Core-Systems#structure-categories]]
5. [[UI Mockups|GDD-07-User-Experience#screen-layouts]]
6. [[Database Schema|GDD-05-Technical-Architecture#database-schema-overview]]
7. [[Socket.IO Events|GDD-05-Technical-Architecture#api-structure]]

---

**Navigation**: [[← Home|GDD-Home]] | [[Implementation Tracker →|GDD-Implementation-Tracker]]
