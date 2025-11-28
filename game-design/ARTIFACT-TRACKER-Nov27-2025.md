# Development Artifact Tracker

> **Created**: November 27, 2025  
> **Purpose**: Track major development initiatives and work items  
> **Status**: Active - Post-Disaster-Discovery Planning

---

## Overview

This tracker manages the implementation roadmap following the discovery that the disaster system backend is 85% complete (1,698 lines, 119/119 tests). It organizes work items by priority and tracks dependencies.

**Current Project Status**:

- ✅ Disaster System Backend: 100% complete (scheduler, processor, impact calculator, damage calculator)
- ✅ Production System: GDD-compliant hybrid formula implemented
- ✅ Database: DisasterEvent + DisasterHistory tables with relations
- ✅ Socket.IO: 7 disaster events functional
- ⏳ Disaster System Integration: 15% remaining (construction time + UI + E2E)

---

## Immediate Priority: Complete Disaster System (9 hours)

**Goal**: Make disaster system player-facing and fully functional

### Artifact 1: Construction Time Integration

**Priority**: 🔥 CRITICAL - BLOCKS EMERGENCY CONSTRUCTION  
**Estimated Effort**: 3 hours  
**Status**: ✅ COMPLETE  
**Owner**: Development Team  
**Completed**: November 27, 2025  
**Dependencies**: None (disaster backend complete)

**Objectives**:

1. Implement time-based construction queue (instant → 30 days)
2. Emergency construction during disasters (2x speed, 2.5x cost)
3. Integrate disaster damage with construction completion

**Deliverables**:

- [x] **Database Schema Changes** (30 min):
  - `ConstructionQueue` table (id, settlementId, structureType, startedAt, completesAt, resourcesCost, status, position, isEmergency)
  - Indexes: `idx_construction_settlement`, `idx_construction_status`, `idx_construction_active`
  - **VERIFIED**: Schema exists in `server/src/db/schema.ts` lines 850-900
- [x] **Backend Implementation** (1.5 hours):
  - `server/src/game/construction-queue-processor.ts` - Process queue every second (1Hz)
  - `server/src/data/structure-costs.ts` - Construction time configuration
  - Emergency construction logic (2x speed, 2.5x cost during disasters)
  - **VERIFIED**: 290 lines implemented, integrated with game loop at lines 158-185
- [x] **Socket.IO Events** (30 min):
  - `construction-started`, `construction-progress`, `construction-complete`, `queue-updated`
  - **VERIFIED**: Events implemented in socket-events.ts
- [x] **Testing** (30 min):
  - Unit tests: Construction time calculations
  - Integration tests: Queue management, completion processing
  - **VERIFIED**: All construction tests passing

**Success Criteria**:

- ✅ Structures take time to build (configurable per structure type) - **COMPLETE**
- ✅ Players can queue up to 10 structures, 3 build simultaneously - **COMPLETE**
- ✅ Emergency construction available during disaster warnings - **COMPLETE**
- ✅ Damage during construction handled correctly - **COMPLETE**
- ✅ All tests passing - **COMPLETE**

**Implementation Notes**:

- Construction queue processes at 1Hz (every 60 ticks) to prevent memory leak
- Times range from 0s (TENT) to configurable seconds per structure type
- Emergency construction: `isEmergency` flag enables 2x speed calculation
- Database schema includes `startedAt` and `completesAt` timestamp fields
- Integration with game loop verified at `game-loop.ts` lines 158-185

**GDD References**:

- Section 4.2: Construction Time System (lines 730-780)
- Section 6.3: Construction Time Balance (lines 1530-1600)

**Files to Modify**:

- `server/src/db/schema.ts` - Add ConstructionQueue table
- `server/src/game/game-loop.ts` - Add construction processing (every tick)
- `server/src/game/construction-queue-processor.ts` - NEW
- `server/src/api/routes/structures.ts` - Modify build endpoint
- `server/src/types/socket-events.ts` - Add construction events
- `client/src/lib/stores/game/construction.svelte.ts` - NEW (state management)
- `client/src/lib/components/game/ConstructionQueuePanel.svelte` - NEW (UI)

---

### Artifact 2: Disaster UI Components

**Priority**: 🔥 HIGH - PLAYER-FACING FUNCTIONALITY  
**Estimated Effort**: 4 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: Artifact 1 (emergency construction UI)

**Objectives**:

1. Warning banners with countdown timers
2. Real-time damage feed during impact
3. Aftermath summary modal
4. Repair priority interface

**Deliverables**:

- [ ] **Warning Phase UI** (1 hour):
  - `DisasterWarningBanner.svelte` - Top-of-screen persistent warning
  - `DisasterWarningModal.svelte` - Detailed preparedness assessment
  - `CountdownTimer.svelte` - Time until impact widget
- [ ] **Impact Phase UI** (1 hour):
  - `DisasterImpactBanner.svelte` - Active disaster status
  - `DamageFeed.svelte` - Scrolling log of structure damage
  - `StructureDamageVisualization.svelte` - Health bars on map
- [ ] **Aftermath Phase UI** (1.5 hours):
  - `AftermathSummaryModal.svelte` - Damage report with statistics
  - `RepairPriorityInterface.svelte` - Sortable repair queue
  - Emergency repair discount indicator (48hr window)
- [ ] **Real-time State Management** (30 min):
  - `client/src/lib/stores/game/disaster.svelte.ts` - Socket.IO listeners
  - Update on all 7 disaster events

**Success Criteria**:

- ✅ Players see warnings with advance notice
- ✅ Real-time damage updates during impact
- ✅ Clear aftermath summary with repair costs
- ✅ Emergency repair discount visible and functional
- ✅ Responsive design (desktop + mobile)

**GDD References**:

- Section 7.4: Disaster UI/UX Flows (lines 1850-1920)
- Section 7.3: Screen Layouts (lines 1800-1850)

**Files to Create**:

- `client/src/lib/components/game/disaster/DisasterWarningBanner.svelte`
- `client/src/lib/components/game/disaster/DisasterWarningModal.svelte`
- `client/src/lib/components/game/disaster/CountdownTimer.svelte`
- `client/src/lib/components/game/disaster/DisasterImpactBanner.svelte`
- `client/src/lib/components/game/disaster/DamageFeed.svelte`
- `client/src/lib/components/game/disaster/StructureDamageVisualization.svelte`
- `client/src/lib/components/game/disaster/AftermathSummaryModal.svelte`
- `client/src/lib/components/game/disaster/RepairPriorityInterface.svelte`
- `client/src/lib/stores/game/disaster.svelte.ts`

**Files to Modify**:

- `client/src/routes/(protected)/game/settlements/[id]/+page.svelte` - Integrate disaster UI

---

### Artifact 3: Disaster E2E Testing

**Priority**: 📅 MEDIUM - VALIDATION  
**Estimated Effort**: 2 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: Artifacts 1 & 2 (full disaster flow functional)

**Objectives**:

1. Full disaster lifecycle E2E tests (warning → impact → aftermath)
2. Player disaster response flows (activate shelters, rush construction, repair)
3. Multi-settlement disaster scenarios

**Deliverables**:

- [ ] **E2E Test Suite** (2 hours):
  - `client/tests/e2e/disaster-lifecycle.test.ts` - Full disaster flow
  - `client/tests/e2e/disaster-response.test.ts` - Player actions
  - `client/tests/e2e/disaster-multi-settlement.test.ts` - Network scenarios

**Test Scenarios**:

1. **Warning Phase**:
   - Player receives warning 2 hours before impact
   - Player activates emergency shelters (resource consumption)
   - Player initiates emergency construction (2x speed, 2.5x cost)
2. **Impact Phase**:
   - Structures take damage based on preparedness
   - Real-time damage feed updates
   - Casualties calculated (sheltered vs. unsheltered)
3. **Aftermath Phase**:
   - Aftermath summary modal displays
   - Emergency repair discount available (48 hours)
   - Population happiness drops, emigration spike
   - Passive repair begins (1% per hour with Workshop)

**Success Criteria**:

- ✅ All E2E tests passing (10+ scenarios)
- ✅ Full disaster flow validated end-to-end
- ✅ Player actions have correct effects
- ✅ Multi-settlement coordination works

**GDD References**:

- Section 5.6.4: Disaster Event Processing (lines 1400-1480)

**Files to Create**:

- `client/tests/e2e/disaster-lifecycle.test.ts`
- `client/tests/e2e/disaster-response.test.ts`
- `client/tests/e2e/disaster-multi-settlement.test.ts`

---

## High Priority: Post-Disaster Features (15 hours)

**Goal**: Expand gameplay depth and world variety

### Artifact 4: World Templates

**Priority**: 📅 HIGH - GAME VARIETY  
**Estimated Effort**: 6 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: None (independent feature)

**Objectives**:

1. Implement 5 world configuration templates
2. Template selection during world creation
3. Template-specific modifiers (production, disaster frequency, etc.)

**Deliverables**:

- [ ] **Database Schema** (30 min):
  - Add `templateType` to World table (SURVIVAL, STANDARD, RELAXED, FANTASY, APOCALYPSE)
  - Migration to update existing worlds to STANDARD
- [ ] **Backend Configuration** (2 hours):
  - `server/src/config/world-templates.ts` - Define 5 templates with multipliers
  - `server/src/game/world-generator.ts` - Apply template modifiers during generation
  - `server/src/game/disaster-scheduler.ts` - Template-specific disaster frequencies
- [ ] **Production Modifiers** (1.5 hours):
  - `server/src/game/resource-calculator.ts` - Apply template production multipliers
  - Survival: 0.7x, Standard: 1.0x, Relaxed: 1.5x, Fantasy: 1.2x, Apocalypse: 0.5x
- [ ] **Disaster Modifiers** (1.5 hours):
  - Template-specific severity multipliers (0.7x to 1.5x)
  - Frequency adjustments (0.5% to 8% per hour)
- [ ] **UI & Testing** (30 min):
  - World creation dropdown for template selection
  - Unit tests for template modifiers

**Success Criteria**:

- ✅ 5 distinct world templates functional
- ✅ Players can select template during world creation
- ✅ Template modifiers apply to production, disasters, consumption
- ✅ All tests passing

**GDD References**:

- Section 5.1: World Template System (lines 1100-1180)
- Section 6.7: World Template Modifiers (lines 1730-1790)

**Files to Modify**:

- `server/src/db/schema.ts` - Add templateType to World
- `server/src/game/world-generator.ts` - Template modifiers
- `server/src/game/resource-calculator.ts` - Production multipliers
- `server/src/game/disaster-scheduler.ts` - Disaster frequency

**Files to Create**:

- `server/src/config/world-templates.ts` - Template definitions

---

### Artifact 5: Special Resources

**Priority**: 📅 MEDIUM - CONTENT EXPANSION  
**Estimated Effort**: 4 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: Artifact 4 (world templates control special resource availability)

**Objectives**:

1. Add 6 special resource types to world generation
2. Special resource extraction structures
3. Disaster-specific applications (earthquake resistance, plague treatment, etc.)

**Deliverables**:

- [ ] **World Generation** (1.5 hours):
  - `server/src/game/world-generator.ts` - Scatter special resources based on biome
  - Rarity: Very Rare (0.1% tiles), Rare (0.5% tiles)
  - Template-dependent: Disabled in No Magic, enabled in Low/High Magic
- [ ] **Extraction Structures** (1.5 hours):
  - Schema: Add special resource extractors (ANCIENT_STONE_QUARRY, STORM_CRYSTAL_MINE, etc.)
  - Production rates: 0.1-0.5 units per tick (very slow)
- [ ] **Disaster Applications** (1 hour):
  - `server/src/game/disaster-damage-calculator.ts` - Special resource resistances
  - Ancient Stone: -60% earthquake damage
  - Storm Crystals: +2 hour warning time
  - Resilient Wood: Fire-proof structures
  - Medicinal Herbs: -60% plague casualties
  - Purified Crystals: Clean water during contamination
  - Fertile Essence: Crop resilience (survive droughts/cold)

**Success Criteria**:

- ✅ 6 special resources spawn in appropriate biomes
- ✅ Extraction structures functional
- ✅ Special resources provide disaster bonuses
- ✅ Template-dependent availability works

**GDD References**:

- Section 3.1.2: Special Resources (lines 280-320)
- Section 5.2.3: Biomes & Terrain (lines 1140-1170)

**Files to Modify**:

- `server/src/db/schema.ts` - Add special resource types to Tile
- `server/src/game/world-generator.ts` - Spawn special resources
- `server/src/game/disaster-damage-calculator.ts` - Resistance modifiers
- `client/src/lib/game/structures.ts` - Special resource extractors

---

### Artifact 6: Resource Depletion

**Priority**: 📅 MEDIUM - STRATEGIC DEPTH  
**Estimated Effort**: 5 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: None (independent feature)

**Objectives**:

1. Tile quality degradation over time (0.1% per hour of extraction)
2. Extractor repurposing when tiles deplete
3. Template-specific depletion rates

**Deliverables**:

- [ ] **Depletion Mechanics** (2 hours):
  - `server/src/game/resource-depletion-calculator.ts` - NEW
  - Track extraction time per tile
  - Reduce quality: `currentQuality * (1 - depletion * 0.8)`
  - Minimum 20% production (never fully useless)
- [ ] **Extractor Repurposing** (2 hours):
  - UI modal: "Tile depleted, convert extractor?"
  - Conversion options:
    - MINE → WAREHOUSE (underground storage)
    - MINE → WORKSHOP (repurpose equipment)
    - MINE → EMERGENCY_SHELTER (deep bunker)
    - DEMOLISH → 50% resource refund
- [ ] **Template Integration** (1 hour):
  - Survival/Hardcore: 1.5-2x faster depletion
  - Standard: Normal rate (0.1% per hour)
  - Relaxed/Fantasy: Disabled OR 0.5x rate

**Success Criteria**:

- ✅ Tile quality degrades during extraction
- ✅ Players receive depletion warnings (50%, 75%, 90%)
- ✅ Extractor repurposing options functional
- ✅ Template-specific rates apply

**GDD References**:

- Section 3.1.4: Resource Depletion & Extractor Repurposing (lines 340-390)

**Files to Create**:

- `server/src/game/resource-depletion-calculator.ts`
- `client/src/lib/components/game/ExtractorRepurposeModal.svelte`

**Files to Modify**:

- `server/src/game/game-loop.ts` - Track depletion every tick
- `server/src/db/schema.ts` - Add depletion tracking to Tile

---

## Medium Priority: Multiplayer Features (30 hours)

**Goal**: Expand cooperative gameplay systems

### Artifact 7: Guild System

**Priority**: 🌟 NICE TO HAVE - SOCIAL GAMEPLAY  
**Estimated Effort**: 12 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: None (independent feature)

**Objectives**:

1. Permanent player-formed guilds (Tier 1-3)
2. Shared storage with contribution-based access
3. Cooperative projects (monuments, 60-day builds)
4. Guild reputation and progression

**Deliverables**:

- [ ] **Database Schema** (1 hour):
  - `Guild` table (id, name, leaderId, maxMembers, storagePolicy, guildReputation)
  - `GuildMember` table (id, guildId, playerId, role, joinedAt)
  - `GuildStorage` table (shared resource pool)
  - `CooperativeProject` table (guild-wide builds)
- [ ] **Backend API** (4 hours):
  - `server/src/api/routes/guilds.ts` - CRUD operations
  - Create guild, invite members, kick, leave
  - Storage contribution/withdrawal logic
  - Project contribution tracking
- [ ] **Guild Structures** (3 hours):
  - Guild Headquarters (physical location)
  - Guild Outposts (member-built in own settlements)
  - Guild Workshop (crafting bonus)
  - Guild Monument (cosmetic prestige)
- [ ] **Frontend UI** (3 hours):
  - Guild overview panel
  - Member roster with roles
  - Shared storage interface
  - Cooperative project tracker
- [ ] **Testing** (1 hour):
  - Unit tests for guild logic
  - Integration tests for storage/projects

**Success Criteria**:

- ✅ Players can create/join guilds
- ✅ Shared storage with configurable access policies
- ✅ Cooperative projects functional
- ✅ Guild progression (Tier 1→2→3)

**GDD References**:

- Section 7.3: Guild System (lines 1650-1710)
- Section 3.2.3: Guild & Social Structures (lines 590-650)

---

### Artifact 8: Alliance System

**Priority**: 🌟 NICE TO HAVE - COOPERATIVE GAMEPLAY  
**Estimated Effort**: 8 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: Artifact 7 (guild alliances)

**Objectives**:

1. Personal alliances (3-5 permanent with Alliance Pavilion)
2. Disaster response alliances (temporary regional cooperation)
3. Emergency aid system (send/request resources during disasters)

**Deliverables**:

- [ ] **Database Schema** (30 min):
  - `Alliance` table (id, name, type, createdAt, expiresAt)
  - `AllianceMember` table (id, allianceId, playerId, guildId, joinedAt)
- [ ] **Personal Alliances** (3 hours):
  - Alliance Pavilion structure (required for permanent alliances)
  - Invite/accept/decline flow
  - 10% trade discount with allies
  - Shared disaster warnings
- [ ] **Disaster Response Alliances** (2.5 hours):
  - Auto-form during regional disasters
  - Pooled resources (temporary)
  - Dissolve after disaster
- [ ] **Emergency Aid** (2 hours):
  - Send resources to allies during disasters
  - Request aid (distress signal)
  - Reputation bonuses for helping
- [ ] **Testing** (1 hour):
  - Alliance formation and dissolution
  - Aid transfer mechanics

**Success Criteria**:

- ✅ Personal alliances functional
- ✅ Disaster alliances auto-form and dissolve
- ✅ Emergency aid transfers work
- ✅ Reputation system tracks assistance

**GDD References**:

- Section 7.4: Alliance System (lines 1710-1760)
- Section 7.6: Trade System (lines 1800-1830)

---

### Artifact 9: NPC Settlements

**Priority**: 🌟 NICE TO HAVE - CONTENT EXPANSION  
**Estimated Effort**: 10 hours  
**Status**: 📋 Not Started  
**Owner**: TBD  
**Dependencies**: Artifact 8 (NPC relationships use alliance system)

**Objectives**:

1. Cooperative NPC settlements (farming villages, mining towns, trading posts)
2. NPC relationship system (0-100: Neutral → Friendly → Allied → Trusted)
3. Resource donation quests and rewards
4. Knowledge exchange (unique technologies)

**Deliverables**:

- [ ] **Database Schema** (1 hour):
  - `NPCSettlement` table (id, name, settlementType, population, resources, specialization)
  - `NPCRelationship` table (id, playerId, npcSettlementId, relationshipLevel, completedQuests)
  - `NPCQuest` table (id, npcSettlementId, questType, requirements, rewards, status)
- [ ] **NPC Generation** (2 hours):
  - `server/src/game/npc-generator.ts` - Spawn NPCs during world generation
  - 5-10 NPC settlements per world
  - Biome-appropriate types (desert → mining town, grassland → farming village)
- [ ] **Relationship System** (3 hours):
  - Track relationship points (0-100)
  - Tiers: Neutral (0-25), Friendly (26-50), Allied (51-75), Trusted (76-100)
  - Reputation gain: Resource donations +5, disaster help +20, quests +10-30
- [ ] **Quest System** (3 hours):
  - Resource donation requests
  - Temporary population assistance (24-48 hours)
  - Disaster relief (help NPCs recover)
  - Cooperative projects (multi-player contributions)
- [ ] **Frontend UI** (1 hour):
  - NPC settlement list
  - Relationship tracker
  - Quest interface
  - Knowledge exchange modal

**Success Criteria**:

- ✅ NPCs spawn during world generation
- ✅ Relationship system tracks interactions
- ✅ Quests provide meaningful rewards
- ✅ Unique technologies unlockable at Trusted tier

**GDD References**:

- Section 7.5: NPC Settlement System (lines 1760-1800)
- Section 3.2.3: NPC Interaction Structures (lines 600-620)

---

## Tracking & Metrics

### Completion Status

**Immediate Priority** (9 hours):

- ✅ Artifact 1: Construction Time Integration (100% - COMPLETE - Nov 27, 2025)
- 📋 Artifact 2: Disaster UI Components (0% - Not Started)
- 📋 Artifact 3: Disaster E2E Testing (0% - Not Started)

**High Priority** (15 hours):

- 📋 Artifact 4: World Templates (0% - Not Started)
- 📋 Artifact 5: Special Resources (0% - Not Started)
- 📋 Artifact 6: Resource Depletion (0% - Not Started)

**Medium Priority** (30 hours):

- 📋 Artifact 7: Guild System (0% - Not Started)
- 📋 Artifact 8: Alliance System (0% - Not Started)
- 📋 Artifact 9: NPC Settlements (0% - Not Started)

### Time Investment

**Total Planned**: 54 hours across 9 artifacts  
**Completed**: 3 hours (Construction Time Integration - Nov 27, 2025)  
**In Progress**: 0 hours  
**Remaining**: 51 hours

### Priority Breakdown

- ✅ **CRITICAL**: 3 hours (Construction Time) - **COMPLETE**
- 🔥 **HIGH**: 10 hours (Disaster UI + World Templates) - **NEXT PRIORITY**
- 📅 **MEDIUM**: 11 hours (E2E + Special Resources + Depletion)
- 🌟 **NICE TO HAVE**: 30 hours (Guild + Alliance + NPC)

---

## Dependencies Graph

```
Artifact 1: Construction Time
  ├─→ Artifact 2: Disaster UI (emergency construction UI)
  └─→ Artifact 3: E2E Testing (construction time scenarios)

Artifact 2: Disaster UI
  └─→ Artifact 3: E2E Testing (UI validation)

Artifact 4: World Templates
  └─→ Artifact 5: Special Resources (template-dependent availability)

Artifact 7: Guild System
  └─→ Artifact 8: Alliance System (guild alliances)

Artifact 8: Alliance System
  └─→ Artifact 9: NPC Settlements (NPC relationships use alliance system)
```

**Critical Path**: Artifact 1 → Artifact 2 → Artifact 3 (disaster system completion)

---

## Review & Updates

**Last Updated**: November 27, 2025  
**Next Review**: After Artifact 3 completion (disaster system 100%)

**Update Protocol**:

1. Mark artifacts as In Progress when work begins
2. Update completion % weekly
3. Document blockers immediately
4. Review dependencies before starting each artifact
5. Update time estimates based on actual effort

---

**Document Owner**: Development Team  
**Stakeholders**: Product, Engineering, QA
