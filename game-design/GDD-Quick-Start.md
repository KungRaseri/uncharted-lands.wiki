# Game Design Documentation - Quick Start Guide

> **Last Updated**: November 14, 2025

Welcome to the **Uncharted Lands** game design documentation! This guide helps you navigate the design documents and understand how to use them.

---

## 📚 Documentation Structure

### 1. **[[GAME_DESIGN_DOCUMENT.md|GDD-Monolith]]** (Main GDD)

**Purpose**: Complete reference for all game systems, mechanics, and features

**When to use**:

- Understanding overall game vision
- Looking up detailed mechanics
- Checking balance formulas
- Reviewing technical architecture
- Planning new features

**Sections**:

- Executive Summary
- Game Overview
- Core Systems (Resources, Settlements, Population, etc.)
- Detailed Feature Specifications
- Technical Architecture
- Content & Balance
- Future Roadmap

---

### 2. **[[GDD_IMPLEMENTATION_TRACKER.md|GDD-Implementation-Tracker]]**

**Purpose**: Track which features are implemented vs. planned

**When to use**:

- Starting a new feature
- Checking implementation status
- Planning sprint work
- Identifying gaps

**Contains**:

- ✅ Implemented features with file locations
- 📋 Planned features with priorities
- 🚧 Partial implementations
- Missing database tables, API endpoints, Socket.IO events
- Next steps and action items

**Update this**: After completing any feature from the GDD

---

### 3. **[[templates/FEATURE_SPEC_TEMPLATE.md|Feature-Spec-Template]]**

**Purpose**: Template for detailed feature specifications

**When to use**:

- Implementing a new feature
- Need detailed technical spec
- Planning database changes
- Designing UI/UX

**Contains**:

- User stories and acceptance criteria
- Database schema changes
- API endpoint specifications
- Socket.IO events
- Game logic implementation
- Frontend components
- Testing plan
- Rollout strategy

**How to use**:

1. Copy template to `docs/features/[feature-name].md`
2. Fill in all sections
3. Use as implementation guide
4. Update as you build
5. Archive when complete

---

## 🎯 Workflow for New Features

### Step 1: Check the GDD

```
Read: [[Game Design Document|GDD-Monolith]]
Find: The feature you want to implement
```

### Step 2: Check Implementation Status

```
Read: [[Implementation Tracker|GDD-Implementation-Tracker]]
Verify: Feature not already implemented
Check: Dependencies are met
```

### Step 3: Create Feature Spec

```
Copy: [[Feature Spec Template|Feature-Spec-Template]]
To: docs/features/[feature-name].md
Fill: All sections with details
```

### Step 4: Implement

```
Follow: Your feature spec
Test: As you go
Commit: Frequently with good messages
```

### Step 5: Update Documentation

```
Update: [[Implementation Tracker|GDD-Implementation-Tracker]] (mark ✅)
Update: [[Game Design Document|GDD-Monolith]] (if design changed)
Update: Feature spec (final notes)
```

---

## 📖 Example: Implementing Trading System

### 1. Read GDD Section

````markdown
From [[Game Design Document|GDD-Monolith]]:

### 7.2 Player Interactions (Future)

**Trade System** (Not Implemented):

```typescript
interface TradeOffer {
	id: string;
	fromPlayerId: string;
	toPlayerId: string;
	offering: Resources;
	requesting: Resources;
	status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
	createdAt: timestamp;
	expiresAt: timestamp;
}
```
````

````

### 2. Check Tracker
```markdown
From [[Implementation Tracker|GDD-Implementation-Tracker]]:

### 7. Multiplayer Features
| Feature | Status | Location | Notes |
|---------|--------|----------|-------|
| Trade system | ❌ | - | Not implemented |

**Priority Actions**:
1. Implement trading UI and backend
````

### 3. Create Feature Spec

```bash
$ cp [[Feature Spec Template|Feature-Spec-Template]] docs/features/trading-system.md
# Edit the new file with trading specifics
```

### 4. Implement Following Spec

```
1. Create database migration (TradeOffer table)
2. Add API endpoints (/api/trades/*)
3. Add Socket.IO events ('trade-offer-received', etc.)
4. Create backend logic (trade-manager.ts)
5. Build UI components (TradeOfferModal.svelte)
6. Add to settlement page
7. Write tests
8. Deploy
```

### 5. Update Docs

```markdown
In [[Implementation Tracker|GDD-Implementation-Tracker]]:
| Trade system | ✅ | server/src/api/routes/trades.ts | Live in production |

In docs/features/trading-system.md:
**Status**: ✅ Complete
**Implemented**: November 20, 2025
```

---

## 🎨 Current Implementation Status

### ✅ Fully Implemented (Ready to Use)

- Resource production & consumption
- Settlement management
- Structure building
- Population growth system
- Storage management
- World generation
- Real-time game loop (60Hz)
- Multiplayer Socket.IO infrastructure

### 🚧 Partially Implemented (Needs Work)

- Structure upgrades (backend done, UI basic)
- Multiple settlements (works but UI limited)
- Minimap (exists but needs refinement)

### 📋 Designed But Not Started

- Trading system
- Research/Tech tree
- Military/Warfare
- Random events
- Diplomacy
- Chat system

### ❌ Not Yet Designed

- Achievements
- Leaderboards
- Guild/Clan system
- Server-wide events
- Mobile-specific features

---

## 🔥 Current Priorities (November 2025)

### Sprint 1: Construction & Upgrades

1. **Construction Time System**
   - Spec: `docs/features/construction-time.md` (to be created)
   - Effort: 3 days
   - Priority: 🔥 High

2. **Improved Upgrade UI**
   - Spec: Part of construction spec
   - Effort: 2 days
   - Priority: 🔥 High

### Sprint 2: Special Resources

3. **Special Resource Implementation**
   - Spec: `docs/features/special-resources.md` (to be created)
   - Effort: 5 days
   - Priority: 📅 Medium

### Sprint 3: Trading

4. **Player-to-Player Trading**
   - Spec: `docs/features/trading-system.md` (to be created)
   - Effort: 7 days
   - Priority: 📅 Medium

---

## 🛠️ How to Maintain These Docs

### When Adding a New Feature

**Before Implementation**:

1. Check if it's in the GDD
   - If yes: Create feature spec
   - If no: Add to GDD first, then create spec

**During Implementation**: 2. Follow your feature spec 3. Update spec if design changes 4. Keep notes of decisions

**After Implementation**: 5. Mark as ✅ in tracker 6. Update GDD if needed 7. Archive feature spec to docs/features/completed/

### When Changing Existing Features

1. Update the relevant section in GDD
2. Update implementation notes in tracker
3. Add changelog note at bottom of GDD
4. Notify team of breaking changes

### Monthly Review

**Last Week of Each Month**:

- [ ] Review all docs for accuracy
- [ ] Update roadmap in GDD
- [ ] Reprioritize tracker
- [ ] Archive completed features
- [ ] Plan next month's work

---

## 📁 File Locations

```
uncharted-lands/
├── [[Game Design Document|GDD-Monolith]]           ← Main design doc
├── [[Implementation Tracker|GDD-Implementation-Tracker]]     ← Implementation status
├── docs/
│   ├── [[Feature Spec Template|Feature-Spec-Template]]      ← Template for specs
│   └── features/
│       ├── trading-system.md         ← Example spec
│       ├── construction-time.md      ← Example spec
│       └── completed/                ← Archive
│           └── population-system.md  ← Completed spec
├── server/
│   └── src/
│       └── game/                     ← Game logic implementation
└── client/
    └── src/
        └── lib/
            └── components/game/      ← UI components
```

---

## 🤝 Contributing to Design Docs

### Adding New Systems

1. Write RFC (Request for Comments) first
2. Discuss with team
3. Add to GDD when approved
4. Create tracker entry
5. Create feature spec

### Proposing Changes

1. Open discussion issue
2. Reference GDD sections
3. Explain reasoning
4. Get team consensus
5. Update docs

### Questions?

- Check GDD first
- Check tracker second
- Check feature specs third
- Still unclear? Ask in Discord/Slack

---

## 📊 Metrics & Success

### How to Measure Design Success

**Player Engagement**:

- Daily Active Users (DAU)
- Average session time
- Return rate (7-day, 30-day)

**Feature Adoption**:

- % of players using new features
- Time to first use
- Repeat usage rate

**Balance**:

- Resource distribution (Gini coefficient)
- Settlement growth curves
- Player progression rate

**Technical**:

- Server performance (tick rate consistency)
- API latency (p50, p95, p99)
- Error rates

---

## 🎓 Learning Resources

### Game Design

- [Game Design Workshop](https://www.amazon.com/Game-Design-Workshop-Playcentric-Innovative/dp/1138098770) by Tracy Fullerton
- [The Art of Game Design](https://www.schellgames.com/art-of-game-design/) by Jesse Schell

### Strategy Games

- Study: Civilization, Age of Empires, Settlers
- Analyze: Resource chains, tech trees, balance

### Multiplayer Systems

- [Game Programming Patterns](https://gameprogrammingpatterns.com/)
- [Multiplayer Game Programming](https://www.gabrielgambetta.com/client-server-game-architecture.html)

---

## 📞 Contact & Support

**Design Questions**: [Design Lead]  
**Implementation Questions**: [Tech Lead]  
**Documentation Issues**: Create GitHub issue with `docs` label

---

**Last Updated**: November 13, 2025  
**Next Review**: December 13, 2025  
**Version**: 1.0.0
