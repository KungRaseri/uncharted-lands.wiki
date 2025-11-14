# GDD Document Breakdown Plan

> **Purpose**: Plan for splitting the monolithic GAME_DESIGN_DOCUMENT.md into focused, maintainable documents  
> **Status**: Ready for execution  
> **Date**: November 13, 2025

---

## Overview

The current `GAME_DESIGN_DOCUMENT.md` is **6,400+ lines** and covers all aspects of Uncharted Lands. This breakdown plan will:

1. Split into **10 focused documents** organized by topic
2. Create a main **README.md** with comprehensive TOC and navigation
3. Maintain **cross-references** between documents
4. Keep the original file as **GAME_DESIGN_DOCUMENT_ARCHIVE.md** for reference

---

## File Structure

```
client/docs/game-design/
├── README.md                          (Main index - CREATED ✅)
├── DESIGN_DOCS_README.md              (Quick start guide - EXISTS ✅)
├── GDD_IMPLEMENTATION_TRACKER.md      (Implementation status - EXISTS ✅)
│
├── 01_EXECUTIVE_SUMMARY.md            (~200 lines)
├── 02_GAME_OVERVIEW.md                (~150 lines)
├── 03_CORE_SYSTEMS.md                 (~2000 lines - largest)
├── 04_MULTIPLAYER.md                  (~500 lines)
├── 05_FEATURE_SPECS.md                (~400 lines)
├── 06_TECHNICAL_ARCHITECTURE.md       (~800 lines)
├── 07_CONTENT_BALANCE.md              (~1500 lines)
├── 08_USER_EXPERIENCE.md              (~1200 lines)
├── 09_FUTURE_ROADMAP.md               (~200 lines)
├── 10_APPENDICES.md                   (~100 lines)
│
├── GAME_DESIGN_DOCUMENT_ARCHIVE.md    (Original monolithic doc)
└── DOCUMENT_BREAKDOWN_PLAN.md         (This file)
```

---

## Document Breakdown Details

### 01_EXECUTIVE_SUMMARY.md
**Lines from original**: 1-200  
**Content**:
- Game Concept
- Core Pillars (5 pillars)
- Target Audience
- Unique Selling Points
- Genre & Platform
- High-level overview

**Cross-references**:
- Links to [02_GAME_OVERVIEW.md] for player journey
- Links to [03_CORE_SYSTEMS.md] for mechanics details
- Links to [09_FUTURE_ROADMAP.md] for development phases

---

### 02_GAME_OVERVIEW.md
**Lines from original**: 201-350  
**Content**:
- Genre & Platform
- Game Flow diagram
- Player Journey (account → early → mid → late game)
- Session Types (quick check-in, active management, deep planning)

**Cross-references**:
- Links to [03_CORE_SYSTEMS.md] for system details
- Links to [08_USER_EXPERIENCE.md] for UI flows
- Links to [07_CONTENT_BALANCE.md] for progression rates

---

### 03_CORE_SYSTEMS.md
**Lines from original**: 351-2350 (~2000 lines)  
**Content**:
- **Section 1: Resource System** (~400 lines)
  - Base 5 resources
  - Special resources (world template dependent)
  - Production/consumption mechanics
  - Storage system
  - Resource depletion & extractor repurposing
  
- **Section 2: Settlement System** (~600 lines)
  - Settlement types
  - Settlement vulnerability & disaster design
  - Settlement components (7 categories, 50+ structures)
  - Settlement networks & expansion
  - Settlement placement & founding
  
- **Section 3: Population System** (~500 lines)
  - Population dynamics (happiness-based)
  - Population needs
  - Population assignment & labor
  - Disaster impact on population
  - Population recovery & resilience
  - Population contributions
  - Happiness factor details
  
- **Section 4: Building & Construction System** (~300 lines)
  - Structure categories
  - Construction time system
  - Construction process
  - Prerequisites system
  - Emergency construction
  - Structure costs & requirements
  - Upgrade system
  
- **Section 5: World System** (~150 lines)
  - World template system (5 templates)
  - World generation
  - Biomes & terrain (7 biomes)
  - Disaster system (categories, frequency, mechanics)
  - Tile properties
  
- **Section 6: Real-Time Game Loop** (~50 lines)
  - 60Hz tick system
  - Event system (Socket.IO)
  - Construction queue processing
  - Disaster event processing
  - Game loop integration

**Cross-references**:
- Links to [07_CONTENT_BALANCE.md] for all numerical values
- Links to [08_USER_EXPERIENCE.md] for UI mockups
- Links to [06_TECHNICAL_ARCHITECTURE.md] for implementation details

---

### 04_MULTIPLAYER.md
**Lines from original**: 2351-2850 (~500 lines)  
**Content**:
- World Instances (room-based system)
- Reputation System (14 factors)
- Guild System (permanent organizations)
- Alliance System (personal + disaster response)
- NPC Settlement System (cooperative NPCs)
- Trade System (planned)
- Competitive Features (leaderboards, achievements)

**Cross-references**:
- Links to [03_CORE_SYSTEMS.md] for settlement mechanics
- Links to [07_CONTENT_BALANCE.md] for reputation values
- Links to [08_USER_EXPERIENCE.md] for cooperative UI flows

---

### 05_FEATURE_SPECS.md
**Lines from original**: 2851-3250 (~400 lines)  
**Content**:
- Feature 1: Resource Production ✅
- Feature 2: Population Growth ✅
- Feature 3: Structure Building ✅
- Feature 4: Storage Management ✅
- Feature 5: World Generation ✅

**Cross-references**:
- Links to [GDD_IMPLEMENTATION_TRACKER.md] for status
- Links to [06_TECHNICAL_ARCHITECTURE.md] for implementation
- Links to [../templates/FEATURE_SPEC_TEMPLATE.md] for new features

---

### 06_TECHNICAL_ARCHITECTURE.md
**Lines from original**: 3251-4050 (~800 lines)  
**Content**:
- System Diagram (client ↔ server ↔ database)
- Technology Stack (SvelteKit, Node.js, PostgreSQL)
- Database Schema Overview (core + planned tables)
- API Structure (REST endpoints, Socket.IO events)
- Communication Patterns (admin vs game operations)
- Data Flow Examples (3 detailed examples)
- Architecture Decisions & Rationale (7 key decisions)

**Cross-references**:
- Links to [03_CORE_SYSTEMS.md] for game mechanics
- Links to [05_FEATURE_SPECS.md] for implementation examples
- Links to server/client README files for code details

---

### 07_CONTENT_BALANCE.md
**Lines from original**: 4051-5550 (~1500 lines)  
**Content**:
- **Resource Balance Table** (~100 lines)
  - Base rates, common uses, storage priority
  
- **Disaster Balance** (~600 lines)
  - Frequency rates (by world template)
  - Severity scale (4 tiers)
  - Structure damage calculation
  - Casualty calculation
  - Repair cost multipliers
  
- **Construction Time Balance** (~300 lines)
  - Complete construction time table (5 tiers, 30+ structures)
  - Construction speed modifiers
  - Upgrade time & costs
  
- **Resource Consumption Balance** (~200 lines)
  - Population consumption (per capita per tick)
  - Structure maintenance (passive upkeep)
  - Guild & social structure upkeep
  - Specialization structure upkeep
  - Active consumption (disaster response)
  - Research structure consumption
  - Emergency & disaster costs
  
- **Population Balance** (~100 lines)
  - Growth curve
  - Immigration rates
  - Emigration rates
  
- **Structure Health & Repair System** (~100 lines)
  - Health thresholds (7 states)
  - Performance effects
  - Repair priority
  - Structure damage display
  
- **World Template Modifiers** (~100 lines)
  - 5 templates (Survival, Standard, Relaxed, Fantasy, Apocalypse)
  - Custom template builder

**Cross-references**:
- Links to [03_CORE_SYSTEMS.md] for mechanics context
- Links to [08_USER_EXPERIENCE.md] for how balance is displayed
- Links to [06_TECHNICAL_ARCHITECTURE.md] for implementation

---

### 08_USER_EXPERIENCE.md
**Lines from original**: 5551-6250 (~1200 lines)  
**Content**:
- **Onboarding Flow** (~50 lines)
  - 8-step tutorial overview
  
- **UI/UX Principles** (~50 lines)
  - 5 core principles
  
- **Screen Layouts** (~50 lines)
  - Settlement Dashboard (basic mockup)
  
- **Disaster UI/UX Flows** (~400 lines)
  - Disaster Warning Display (3 components)
  - Disaster Impact UI (3 visualizations)
  - Post-Disaster Recovery UI (2 interfaces)
  
- **Construction Queue UI** (~100 lines)
  - Queue panel
  - Emergency construction modal
  
- **Cooperative Gameplay UI** (~300 lines)
  - Alliance panel
  - Send aid modal
  - Request aid interface
  - Guild overview panel
  - Cooperative project interface
  
- **Notification System** (~50 lines)
  - 4-tier priority system
  - Notification center
  
- **Mobile & Responsive Design** (~50 lines)
  - Compact dashboard
  - Touch interactions
  - Responsive breakpoints
  
- **Accessibility Features** (~100 lines)
  - WCAG 2.1 AA compliance
  - Keyboard navigation
  - Screen reader support
  - Visual accessibility
  - Reduced motion
  - Customizable UI
  
- **Information Architecture** (~50 lines)
  - Navigation hierarchy
  - Context-sensitive help
  - Global search
  
- **Performance & Loading States** (~50 lines)
  - Loading indicators
  - Progressive enhancement
  - Offline support
  
- **Error Handling & User Feedback** (~50 lines)
  - 3 error types
  - Success feedback
  
- **User Onboarding & Tutorials** (~50 lines)
  - Interactive tutorial (3 steps)
  - Contextual tips

**Cross-references**:
- Links to [03_CORE_SYSTEMS.md] for mechanics being visualized
- Links to [07_CONTENT_BALANCE.md] for numbers displayed in UI
- Links to [06_TECHNICAL_ARCHITECTURE.md] for Socket.IO events

---

### 09_FUTURE_ROADMAP.md
**Lines from original**: 6251-6450 (~200 lines)  
**Content**:
- Phase 1: Foundation ✅ (Complete)
- Phase 2: Expansion 🚧 (In Progress)
- Phase 3: Core Disaster Systems 📋 (High Priority - Next)
- Phase 4: Cooperative Multiplayer 📋 (Planned)
- Phase 5: Late Game Content 📋 (Planned)
- Phase 6: Polish & Launch Preparation 📋 (Planned)

**Cross-references**:
- Links to [GDD_IMPLEMENTATION_TRACKER.md] for detailed status
- Links to [03_CORE_SYSTEMS.md] for system designs
- Links to [05_FEATURE_SPECS.md] for feature details

---

### 10_APPENDICES.md
**Lines from original**: 6451-6550 (~100 lines)  
**Content**:
- A. Balance Formulas (production, happiness, growth)
- B. Configuration Files (locations)
- C. Contributing (README references)
- D. Version History (v0.6.0 → v1.0.0)

**Cross-references**:
- Links to [07_CONTENT_BALANCE.md] for detailed balance
- Links to [06_TECHNICAL_ARCHITECTURE.md] for technical details
- Links to server/client README files

---

## Execution Steps

### Step 1: Create Archive
```powershell
Copy-Item "GAME_DESIGN_DOCUMENT.md" "GAME_DESIGN_DOCUMENT_ARCHIVE.md"
```

### Step 2: Extract Sections
For each document (01-10):
1. Create new file with header
2. Copy relevant lines from original
3. Add cross-reference links at bottom
4. Add "Last Updated" and "See Also" sections

### Step 3: Update Cross-References
- Replace internal section links with document links
- Example: `[Section 3: Core Systems](#core-systems)` → `[Core Systems](03_CORE_SYSTEMS.md)`

### Step 4: Verify Links
- Check all cross-references work
- Ensure no broken links
- Validate markdown formatting

### Step 5: Clean Up
- Update all "See also" sections
- Add navigation breadcrumbs at top of each doc
- Ensure consistent formatting

---

## Document Template

Each split document will follow this structure:

```markdown
# [Document Title]

> **Navigation**: [← Previous](XX_PREVIOUS.md) | [Index](README.md) | [Next →](XX_NEXT.md)  
> **Last Updated**: November 13, 2025  
> **Version**: 1.0.0

---

## Table of Contents

- [Section 1](#section-1)
- [Section 2](#section-2)
- ...

---

## [Content Sections]

...

---

## See Also

- [Related Document 1](XX_RELATED.md) - Description
- [Related Document 2](XX_RELATED.md) - Description
- [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md) - Current status

---

**Document Maintained By**: Development Team  
**Review Frequency**: Monthly  
**Next Review**: [Date]
```

---

## Benefits of This Structure

### For Readers
- ✅ **Faster Navigation**: Jump directly to relevant section
- ✅ **Less Overwhelming**: Focused documents (100-2000 lines vs 6400 lines)
- ✅ **Better Search**: Easier to find specific topics
- ✅ **Clear Context**: Each doc has focused scope

### For Maintainers
- ✅ **Easier Updates**: Change one document without affecting others
- ✅ **Better Diffs**: Git changes easier to review
- ✅ **Parallel Work**: Multiple people can edit different docs simultaneously
- ✅ **Clearer Ownership**: Assign document owners by expertise

### For Developers
- ✅ **Quick Reference**: Find balance numbers, API specs, UI mockups faster
- ✅ **Focused Reading**: Read only what's needed for current task
- ✅ **Better Linking**: Link to specific subsections from code comments
- ✅ **Easier Onboarding**: New devs can consume docs incrementally

---

## Migration Notes

### What Stays in Original Location
- `DESIGN_DOCS_README.md` - Quick start guide (already exists)
- `GDD_IMPLEMENTATION_TRACKER.md` - Implementation status (already exists)
- `../templates/FEATURE_SPEC_TEMPLATE.md` - Feature template (already exists)

### What Gets Archived
- `GAME_DESIGN_DOCUMENT.md` → `GAME_DESIGN_DOCUMENT_ARCHIVE.md`
  - Keep as reference for 30 days
  - Then can be deleted if all content successfully migrated

### What Gets Updated
- All links in other docs (wiki pages, README files) need to point to new structure
- Update `client/docs/_Sidebar.md` with new document structure
- Update main workspace README if it references GDD

---

## Timeline

**Day 1** (Today):
- ✅ Create README.md with comprehensive TOC
- ✅ Create this breakdown plan
- 🔄 Execute breakdown (Steps 1-5)

**Day 2** (Nov 14):
- ✅ Verify all cross-references work
- ✅ Test navigation flows
- ✅ Update external links

**Day 3** (Nov 15):
- ✅ Archive original document
- ✅ Update team on new structure
- ✅ Create migration guide for wiki references

---

## Success Criteria

- [ ] All 10 documents created and properly formatted
- [ ] Main README.md provides clear navigation
- [ ] All cross-references between documents work
- [ ] No content lost from original document
- [ ] All code blocks and tables render correctly
- [ ] Document sizes reasonable (largest < 2500 lines)
- [ ] Git history preserved (use `git mv` where appropriate)

---

**Created**: November 13, 2025  
**Status**: Ready for execution  
**Owner**: Development Team
