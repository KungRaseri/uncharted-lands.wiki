# Uncharted Lands - Game Design Documentation

> **Version**: 1.0.0  
> **Last Updated**: November 13, 2025  
> **Status**: Living Documentation - Active Development

---

## 📖 Quick Navigation

**New to the project?** Start with the [Design Docs Quick Start](DESIGN_DOCS_README.md)

**Looking for implementation status?** Check the [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md)

**Need a feature template?** Use the [Feature Spec Template](../templates/FEATURE_SPEC_TEMPLATE.md)

---

## 📚 Complete Documentation Index

### Core Design Documents

#### [1. Executive Summary & Overview](01_EXECUTIVE_SUMMARY.md)
- Game concept and unique selling points
- Core pillars and design philosophy
- Target audience and platform
- Genre definition and game flow

#### [2. Game Overview & Flow](02_GAME_OVERVIEW.md)
- Player journey (account creation through late game)
- Session types (quick check-in, active management, deep planning)
- Progression milestones

#### [3. Core Game Systems](03_CORE_SYSTEMS.md)
- **Resource System**: 5 base resources, special resources, production/consumption
- **Settlement System**: Types, components, expansion, vulnerability
- **Population System**: Dynamics, happiness, growth, needs, disaster impact
- **Building & Construction**: Categories, time system, queue, prerequisites
- **World System**: Generation, biomes, tiles, world templates
- **Real-Time Game Loop**: 60Hz tick system, event processing

#### [4. Multiplayer Features](04_MULTIPLAYER.md)
- World instances and room-based system
- Reputation system (14 reputation factors)
- Guild system (permanent organizations)
- Alliance system (personal + disaster response)
- NPC settlement system (cooperative NPCs)
- Trade system (planned)

#### [5. Detailed Feature Specifications](05_FEATURE_SPECS.md)
- Feature 1: Resource Production ✅
- Feature 2: Population Growth ✅
- Feature 3: Structure Building ✅
- Feature 4: Storage Management ✅
- Feature 5: World Generation ✅

#### [6. Technical Architecture](06_TECHNICAL_ARCHITECTURE.md)
- System diagram and technology stack
- Database schema (core + planned tables)
- API structure (REST + Socket.IO events)
- Communication patterns
- Data flow examples
- Architecture decisions and rationale

#### [7. Content & Balance](07_CONTENT_BALANCE.md)
- **Resource Balance**: Production rates, consumption rates, storage
- **Disaster Balance**: Frequency, severity, damage calculation, repair costs
- **Construction Time Balance**: 5 tiers (instant to 30 days), 30+ structures
- **Resource Consumption Balance**: Population, structures, active/passive upkeep
- **Population Balance**: Growth curves, immigration, emigration
- **Structure Health System**: 7 health states, performance effects, repair
- **World Template Modifiers**: 5 templates (Survival to Apocalypse)
- **Late Game Balance**: Three-Pillar Framework (Reserves, Diversification, Efficiency)

#### [8. User Experience](08_USER_EXPERIENCE.md)
- **Onboarding Flow**: 8-step tutorial
- **UI/UX Principles**: 5 core principles
- **Screen Layouts**: Settlement Dashboard, disaster UIs, cooperative panels
- **Disaster UI/UX Flows**: Warning displays, impact visualization, recovery interfaces
- **Construction Queue UI**: Progress tracking, emergency construction
- **Cooperative Gameplay UI**: Alliances, aid, guilds, projects
- **Notification System**: 4-tier priority system
- **Mobile & Responsive Design**: Breakpoints, touch interactions
- **Accessibility Features**: WCAG 2.1 AA compliance
- **Information Architecture**: Navigation hierarchy, help system
- **Performance & Loading**: Progressive enhancement, offline support
- **Error Handling**: Validation, network, server errors
- **User Onboarding**: Interactive tutorial, contextual tips

#### [9. Future Roadmap](09_FUTURE_ROADMAP.md)
- **Phase 1**: Foundation ✅ (Complete)
- **Phase 2**: Expansion 🚧 (In Progress)
- **Phase 3**: Core Disaster Systems 📋 (High Priority - Next)
- **Phase 4**: Cooperative Multiplayer 📋 (Planned)
- **Phase 5**: Late Game Content 📋 (Planned)
- **Phase 6**: Polish & Launch Preparation 📋 (Planned)

#### [10. Appendices](10_APPENDICES.md)
- Balance formulas (production, happiness, growth)
- Configuration file locations
- Contributing guidelines
- Version history

---

## 📊 Implementation Status

### ✅ Fully Implemented (Ready to Use)
- Resource production & consumption (60Hz game loop)
- Settlement management (create, rename, expand)
- Structure building (14+ structure types)
- Population growth system (happiness-based)
- Storage management (capacity limits, waste tracking)
- World generation (procedural, 7 biomes)
- Real-time multiplayer (Socket.IO, room-based)
- Authentication & session management

### 🚧 Partially Implemented (Needs Work)
- Structure upgrades (backend done, UI basic)
- Multiple settlements (works but UI limited)
- Minimap (exists but needs refinement)

### 📋 Designed But Not Started
- **High Priority (Phase 3)**:
  - Disaster event system (regional + world-scale)
  - Construction time & queue system
  - Structure damage & repair mechanics
  - Disaster defense structures
- **Medium Priority (Phase 4)**:
  - Guild system (permanent organizations)
  - Alliance system (personal + disaster response)
  - NPC settlement system
  - Reputation system
  - Player-to-player trading
- **Lower Priority (Phase 5+)**:
  - Research/Technology tree
  - Special resources
  - World-scale disasters
  - Wonder buildings
  - Achievement system

---

## 🎯 Design Philosophy

### Core Principles

1. **Cooperative PvE Focus**
   - No PvP combat or warfare
   - No hostile trade mechanics
   - Pure cooperative disaster survival

2. **Disaster as Core Progression**
   - Disasters provide challenge (not other players)
   - Preparedness rewarded, not punished
   - Recovery creates emergent gameplay

3. **Meaningful Cooperation**
   - Solo play viable but harder
   - Cooperation provides clear benefits
   - No forced grouping (except Apocalypse mode)

4. **Server Authority**
   - All game logic on server
   - Client is "dumb display"
   - Cheat-proof multiplayer

5. **Real-Time Progression**
   - 60Hz game loop for smooth updates
   - Resources accumulate offline
   - No catching up mechanics needed

---

## 🔥 Current Development Focus

**Sprint: November 13 - November 27, 2025**

### This Sprint's Goals
1. Complete Phase 3 planning documentation ✅
2. Design disaster event system architecture
3. Create construction time system specification
4. Plan structure damage mechanics

### Next Sprint (Nov 27 - Dec 11, 2025)
1. Implement disaster event scheduler
2. Add construction queue to database schema
3. Create disaster warning UI components
4. Build structure health tracking system

---

## 📖 How to Use This Documentation

### For Designers
1. Start with [Executive Summary](01_EXECUTIVE_SUMMARY.md) for big picture
2. Read [Core Systems](03_CORE_SYSTEMS.md) for mechanics details
3. Check [Balance](07_CONTENT_BALANCE.md) for numbers and formulas
4. Review [UX](08_USER_EXPERIENCE.md) for player-facing design

### For Developers
1. Check [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md) for status
2. Read [Technical Architecture](06_TECHNICAL_ARCHITECTURE.md) for system design
3. Use [Feature Spec Template](../templates/FEATURE_SPEC_TEMPLATE.md) for new features
4. Reference [Roadmap](09_FUTURE_ROADMAP.md) for priorities

### For New Team Members
1. Read [Design Docs Quick Start](DESIGN_DOCS_README.md) first
2. Complete [Executive Summary](01_EXECUTIVE_SUMMARY.md)
3. Skim [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md)
4. Focus on your area ([Core Systems](03_CORE_SYSTEMS.md) vs [UX](08_USER_EXPERIENCE.md) vs [Technical](06_TECHNICAL_ARCHITECTURE.md))

---

## 🤝 Contributing to Design Docs

### Making Changes

1. **Small Updates** (typos, clarifications):
   - Edit document directly
   - Update "Last Updated" date
   - Commit with clear message

2. **Balance Changes**:
   - Update [Balance](07_CONTENT_BALANCE.md) document
   - Update [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md) if needed
   - Test changes in development
   - Document reasoning in commit message

3. **New Features**:
   - Copy [Feature Spec Template](../templates/FEATURE_SPEC_TEMPLATE.md)
   - Fill in all sections
   - Add to [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md)
   - Link from relevant core system document

4. **Major Redesigns**:
   - Open discussion issue first
   - Get team consensus
   - Update all affected documents
   - Update version history in [Appendices](10_APPENDICES.md)

### Review Process

- **Monthly Reviews**: Last week of each month
- **Post-Feature Reviews**: After each Phase completion
- **Quarterly Major Reviews**: Comprehensive consistency check

### Document Maintenance

- Update [Implementation Tracker](GDD_IMPLEMENTATION_TRACKER.md) after every feature completion
- Keep [Roadmap](09_FUTURE_ROADMAP.md) aligned with sprint plans
- Archive completed feature specs to `docs/features/completed/`
- Maintain version history in [Appendices](10_APPENDICES.md)

---

## 📞 Contact & Support

**Design Questions**: [Design Lead]  
**Technical Questions**: [Tech Lead]  
**Documentation Issues**: Create GitHub issue with `docs` label  
**Urgent Matters**: [Emergency Contact]

---

## 📈 Metrics & Success Criteria

### Player Engagement
- **Target DAU**: 1,000+ daily active users (6 months post-launch)
- **Target Session Time**: 25+ minutes average
- **Target Return Rate**: 40%+ 7-day return rate

### Feature Adoption
- **Disaster Participation**: 80%+ of players engage with disaster preparation
- **Cooperation Rate**: 60%+ join guilds or form alliances
- **Settlement Networks**: 40%+ players maintain 2+ settlements

### Technical Performance
- **Tick Rate**: 60Hz maintained with 100+ active settlements
- **API Latency**: p95 < 100ms
- **Error Rate**: < 1% of requests

### Balance Success
- **Resource Distribution**: Gini coefficient < 0.6 (moderate inequality)
- **Disaster Survival**: 70%+ of disasters survived with <20% casualties
- **Progression Rate**: Players reach Late Game (200+ hours) within 3 months

---

## 🎓 Learning Resources

### Game Design
- [Game Design Workshop](https://www.amazon.com/Game-Design-Workshop-Playcentric-Innovative/dp/1138098770) by Tracy Fullerton
- [The Art of Game Design](https://www.schellgames.com/art-of-game-design/) by Jesse Schell

### Strategy Games
- Study: Civilization, Age of Empires, Settlers of Catan
- Analyze: Resource chains, tech trees, balance

### Multiplayer Systems
- [Game Programming Patterns](https://gameprogrammingpatterns.com/)
- [Multiplayer Game Programming](https://www.gabrielgambetta.com/client-server-game-architecture.html)

### Cooperative Game Design
- [Pandemic](https://www.zmangames.com/en/games/pandemic/) - Cooperative disaster response
- [Spirit Island](https://www.greaterthangames.com/spirit-island) - Asymmetric cooperation

---

**Document Version**: 1.0.0  
**Last Comprehensive Review**: November 13, 2025  
**Next Review**: December 13, 2025  
**Maintained By**: Development Team
