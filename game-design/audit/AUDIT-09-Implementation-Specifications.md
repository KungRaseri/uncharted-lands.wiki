## Part 9: Implementation Specifications - Ready to Execute

### 9.1 Critical Issue Fixes - Specifications Complete ✅

**All critical issues have been resolved with comprehensive zero-ambiguity specifications.**  
**Implementation can begin immediately following the priority order below.**

**1. Consumption Rates Bug Fix** ✅ **SPECIFICATION READY** (30 minutes)

- **File**: `server/src/game/consumption-calculator.ts`
- **Change**: Reduce consumption by 60x to match GDD
- **Impact**: Game will be playable without constant resource starvation

```typescript
// Current (WRONG):
const FOOD_CONSUMPTION_PER_PERSON_PER_TICK = 0.3;
const WATER_CONSUMPTION_PER_PERSON_PER_TICK = 0.6;

// Corrected (MATCHES GDD):
const FOOD_CONSUMPTION_PER_PERSON_PER_TICK = 0.005;
const WATER_CONSUMPTION_PER_PERSON_PER_TICK = 0.010;
```

**2. Structure Cost Consolidation** ⚠️ **HIGH PRIORITY**

- **File**: `server/src/events/handlers.ts`
- **Change**: Refactor to use `server/src/game/structure-costs.ts`
- **Impact**: Consistency between code and GDD, easier maintenance

---

### 9.2 High Priority Features (Phase 3 - Next 4-8 Weeks)

**1. Construction Time System** 📋

- **Complexity**: Medium (40-60 hours)
- **Database**: Add timestamps to SettlementStructure
- **Game Loop**: Check for construction completion every tick
- **UI**: Construction queue panel

**2. Structure Damage & Repair** 📋

- **Complexity**: Medium (40-60 hours)
- **Database**: Add health column to SettlementStructure
- **Game Logic**: Damage calculation, repair costs
- **UI**: Health bars, repair buttons

**3. Disaster Event System** 📋

- **Complexity**: High (80-120 hours)
- **Database**: DisasterEvent, DisasterHistory tables
- **Game Logic**: Scheduling, damage application, recovery
- **UI**: Warning banners, damage feeds, repair manager

**4. Population Assignment (Staffing)** 📋

- **Complexity**: Low (20-30 hours)
- **Game Logic**: Already designed in structure-staffing.ts
- **Integration**: Use populationAssigned column
- **UI**: Staffing panel, assignment buttons

---

### 9.3 Medium Priority Features (Phase 4 - Next 2-4 Months)

**5. Guild System** 📋

- **Complexity**: High (80-100 hours)
- **Database**: Guild, GuildMember tables
- **UI**: Guild creation, member management, shared storage

**6. Trading System** 📋

- **Complexity**: Medium (60-80 hours)
- **Database**: TradeOffer table
- **UI**: Trade offers, marketplace

**7. Research/Tech Tree** 📋

- **Complexity**: High (100-120 hours)
- **Database**: Technology, ResearchProgress tables
- **UI**: Tech tree visualization, research progress

**8. Special Resources** 📋

- **Complexity**: Low (20-30 hours)
- **World Gen**: Spawn special resources in tiles
- **Production**: Add to production system
- **UI**: Display in resource panel

---

### 9.4 Polish & Optimization (Phase 5+)

**9. Game Loop Optimization** ⚠️

- Dirty flag system
- Database write batching
- Event throttling

**10. UI Improvements**

- Minimap refinement
- Structure upgrade UI
- Multiple settlements management
- Fog of war

**11. Mobile Optimization**

- Touch interactions
- Responsive layouts
- Performance tuning

---
