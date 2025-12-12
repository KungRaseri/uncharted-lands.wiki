# UI/UX Redesign Discussion - December 7, 2025

> **Purpose**: Discuss and plan improvements for settlement dashboard UI components
> **Status**: Planning Phase
> **Priority**: High - Improve user experience and integrate real data

---

## Overview

This document addresses four major UI/UX improvements needed for the settlement dashboard:

1. **Mock Data → Real Data Migration**
2. **Structure Grid Redesign** (Buildings vs Extractors)
3. **Quick Actions Bar Rethink**
4. **Alerts Panel Redesign** (Marquee in Header)

---

## 1. Mock Data → Real Data Migration

### Current State

**Files with Mock Data**:
- ✅ `SettlementDashboard.svelte` (lines 162-250)
  - `mockSuggestions` (AI-powered suggestions system)
  - `mockStructures` (grid visualization data)

**Real Data Already Available** (from `+page.server.ts`):
```typescript
{
  settlement: {
    id: string;
    name: string;
    playerProfileId: string;
    worldId: string;
    tileId: string;
    storage: {
      id: string;
      settlementId: string;
      food: number;
      water: number;
      wood: number;
      stone: number;
      ore: number;
      capacity: number;
    };
    population: {
      id: string;
      settlementId: string;
      currentPopulation: number;
      happiness: number;
      lastGrowthTick: Date;
    };
    // Note: structures array is NOT currently included
  };
  structures: StructureMetadata[]; // Metadata only (types, costs)
  lastUpdate: string;
}
```

### Missing Backend Data

**What We Need**:
1. **Settlement Structures** - Need to fetch actual placed structures
   - Endpoint: `GET /api/structures?settlementId=${id}` or `GET /api/settlements/${id}/structures`
   - Response: Array of placed structures with positions, health, level

2. **AI Suggestions** - Need backend logic for intelligent suggestions
   - Endpoint: `GET /api/settlements/${id}/suggestions`
   - Response: Prioritized list of recommendations

### Action Plan

**Phase 1: Fetch Real Structures** (1 hour)
```typescript
// In +page.server.ts
const structuresResponse = await fetch(
  `${API_URL}/settlements/${params.id}/structures`,
  { headers: { Cookie: `session=${sessionToken}` } }
);
const placedStructures = await structuresResponse.json();
```

**Phase 2: Create Suggestions Engine** (3 hours - backend)
- Analyze resource trends (consumption vs production)
- Check population capacity utilization
- Identify upgrade opportunities
- Detect expansion possibilities
- Return prioritized suggestions array

**Phase 3: Remove Mock Data** (30 minutes)
- Delete `mockSuggestions` constant
- Delete `mockStructures` constant
- Update components to use `data.placedStructures` and `data.suggestions`

### Open Questions

1. **Does the backend endpoint for fetching settlement structures exist?**
   - If not, we need to create it (15 min backend work)

2. **Should suggestions be real-time or static?**
   - Real-time: Socket.IO event when situation changes
   - Static: Calculated on page load, refreshed every 60s

3. **Should we start with basic suggestions or full AI logic?**
   - Basic: Simple rules (if food < 100, suggest farm)
   - Full AI: Complex analysis with multiple factors

---

## 2. Structure Grid Redesign

### Current Design Issues

**StructureGridPanel.svelte** currently shows:
- ❌ **All structures** in a 10x10 grid (buildings AND extractors mixed)
- ❌ **Position-based placement** (x,y coordinates for everything)
- ❌ **Confusing for users** (what's a building vs extractor?)

### Proposed Redesign

**Split into TWO separate views**:

#### A. Buildings Panel (Detailed List View)
```
┌─────────────────────────────────────────────────────────┐
│ 🏛️ Settlement Buildings                                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ ┌───────────────────────────────────────────────────┐  │
│ │ 🏠 House #1              Level 2     Health: 85%  │  │
│ │ Capacity: +10 population                          │  │
│ │ [Upgrade] [Repair] [Demolish]                     │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ ┌───────────────────────────────────────────────────┐  │
│ │ 🏛️ Town Hall             Level 1     Health: 100% │  │
│ │ Unlocks: Advanced structures, Trading             │  │
│ │ [Upgrade] [View Details]                          │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ ┌───────────────────────────────────────────────────┐  │
│ │ 📦 Warehouse #1          Level 3     Health: 92%  │  │
│ │ Storage: +1500 capacity                           │  │
│ │ [Upgrade] [Demolish]                              │  │
│ └───────────────────────────────────────────────────┘  │
│                                                         │
│ [+ Build New Building]                                 │
└─────────────────────────────────────────────────────────┘
```

**Why List View?**:
- Buildings don't have spatial relationships (no position needed)
- Better for showing detailed stats (health, level, bonuses)
- Easier to scan and compare
- More accessible (screen readers)
- Better on mobile (scrollable list)

#### B. Extractors Panel (Grid View)
```
┌─────────────────────────────────────────────────────────┐
│ ⛏️ Resource Extractors (by Tile)                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Tile (2,3) - Grassland [High Food Quality: 85]         │
│ ┌────┬────┬────┬────┬────┐                             │
│ │ 🌾 │ 🌾 │ 🌾 │ +  │ +  │  5 slots                    │
│ │ L2 │ L1 │ L3 │    │    │                             │
│ └────┴────┴────┴────┴────┘                             │
│                                                         │
│ Tile (5,7) - Forest [High Wood Quality: 92]            │
│ ┌────┬────┬────┬────┬────┐                             │
│ │ 🪵 │ 🪵 │ +  │ +  │ +  │  5 slots                    │
│ │ L3 │ L2 │    │    │    │                             │
│ └────┴────┴────┴────┴────┘                             │
│                                                         │
│ Tile (8,4) - Mountain [High Ore Quality: 78]           │
│ ┌────┬────┬────┬────┬────┐                             │
│ │ ⛏️ │ ⛏️ │ ⛏️ │ ⛏️ │ +  │  5 slots                    │
│ │ L4 │ L3 │ L2 │ L1 │    │                             │
│ └────┴────┴────┴────┴────┘                             │
│                                                         │
│ [Claim New Tile]                                       │
└─────────────────────────────────────────────────────────┘
```

**Why Grid View for Extractors?**:
- Extractors ARE position-based (5 slots per tile)
- Visual representation of slot utilization
- Shows tile resource quality context
- Easy to see expansion opportunities
- Matches mental model (slots on tiles)

### Implementation Plan

**Step 1: Create BuildingsListPanel.svelte** (2 hours)
```svelte
<script lang="ts">
  interface Building {
    id: string;
    type: StructureType;
    name: string;
    level: number;
    health: number;
    category: 'BUILDING'; // Only buildings
    modifiers: StructureModifier[];
  }
  
  let { buildings, onUpgrade, onRepair, onDemolish } = $props();
</script>
```

**Step 2: Create ExtractorsGridPanel.svelte** (3 hours)
```svelte
<script lang="ts">
  interface ExtractorGroup {
    tileId: string;
    tileCoords: { x: number; y: number };
    tileBiome: string;
    resourceQuality: { food?: number; wood?: number; stone?: number; ore?: number };
    slots: (Extractor | null)[]; // Array of 5 slots
  }
  
  let { extractorGroups, onBuildExtractor, onUpgrade } = $props();
</script>
```

**Step 3: Update SettlementDashboard.svelte** (1 hour)
- Replace `<StructureGridPanel>` with two new panels
- Add tab/toggle to switch between Buildings and Extractors views
- Update props to pass filtered data

### Open Questions

1. **Should we show empty tiles in extractors view?**
   - Option A: Only show tiles with at least 1 extractor
   - Option B: Show all claimed tiles (including empty ones)
   - **Recommendation**: Option A (less clutter)

2. **How to handle tile claiming UI?**
   - Option A: Separate "Claim Tile" modal
   - Option B: Minimap with tile selection
   - **Recommendation**: Option B (more intuitive)

3. **Should extractors view group by resource type or tile?**
   - Current design: Group by tile (shows spatial context)
   - Alternative: Group by resource (all farms together)
   - **Recommendation**: Keep tile grouping (matches GDD)

---

## 3. Quick Actions Bar Rethink

### Current Issues

**QuickActionsBar.svelte** currently has:
- ✅ Good: Real-time badge updates (alerts, construction)
- ✅ Good: Keyboard shortcuts (B, C, U, R, A)
- ❌ Problem: 5 buttons cluttered on mobile
- ❌ Problem: "Collect" button unclear purpose
- ❌ Problem: "Upgrade" auto-upgrades (no user control)
- ❌ Problem: "Alerts" button → where does it go? (no panel exists yet)

### Proposed Redesign

**Option A: Contextual Actions** (Recommended)
```
Desktop View:
┌────────────────────────────────────────────────────────┐
│ [🏗️ Build] [⬆️ Manage Structures] [⚠️ Alerts (3)]     │
└────────────────────────────────────────────────────────┘

Mobile View (Stacked):
┌──────────────────────┐
│ [🏗️ Build]           │
├──────────────────────┤
│ [⬆️ Manage (2)]      │ ← Badge shows upgradable count
├──────────────────────┤
│ [⚠️ Alerts (3)]      │ ← Red if critical
└──────────────────────┘
```

**Why This Change?**:
- "Manage Structures" replaces "Upgrade" + "Repair" (opens structures panel with filters)
- "Collect" removed (resources auto-collect via 60Hz game loop)
- Fewer buttons = less cognitive load
- Mobile-friendly (stacks vertically)

**Option B: Floating Action Button (FAB)** 
```
┌─────────────────────────────────────┐
│                                     │
│  Settlement Dashboard               │
│                                     │
│                          ┌────┐    │
│                          │ 🏗️ │←FAB│
│                          └────┘    │
│                                     │
│  (Tap FAB → expands to menu)       │
│  ┌────┐                             │
│  │ ⚠️ │ Alerts                      │
│  ├────┤                             │
│  │ 🏗️ │ Build                       │
│  ├────┤                             │
│  │ ⬆️ │ Manage                      │
│  └────┘                             │
└─────────────────────────────────────┘
```

**Why This?**:
- Very mobile-friendly (Material Design pattern)
- Saves screen space
- Modern UX
- **Concern**: Discoverability (hidden until tapped)

### Recommended Approach: **Option A + Smart Visibility**

**Rules**:
1. **Always Visible**: Build, Alerts
2. **Conditional**: Manage (only if upgradable/damaged structures exist)
3. **Badges**: Real-time counts from stores
4. **Mobile**: Stack vertically, full width buttons

### Implementation Plan

**Step 1: Simplify Actions** (30 minutes)
```svelte
<!-- Remove: Collect, separate Upgrade/Repair -->
<!-- Add: Manage Structures (combines both) -->

<button onclick={handleManageStructures}>
  ⬆️ Manage
  {#if upgradeCount + repairCount > 0}
    <span class="badge">{upgradeCount + repairCount}</span>
  {/if}
</button>
```

**Step 2: Update Modal Routes** (1 hour)
- Build → `<MobileBuildMenu>` (already exists)
- Manage → `<StructureManagementModal>` (new component)
- Alerts → `<AlertsDrawer>` (slide-in from right)

**Step 3: Responsive Layout** (30 minutes)
```svelte
<nav class="quick-actions {mobile ? 'stack' : 'row'}">
  <!-- Responsive layout with Tailwind -->
</nav>
```

### Open Questions

1. **Should "Manage Structures" open a modal or navigate to a page?**
   - Modal: Faster, stays in context
   - Page: More space, better for detailed actions
   - **Recommendation**: Modal (consistent with Build)

2. **Do we need "Collect Resources" button?**
   - GDD says resources auto-collect every tick
   - Button might be confusing (manual vs auto)
   - **Recommendation**: Remove (show production rate instead)

3. **Keyboard shortcuts - keep or remove?**
   - Keep: Power users love them
   - Remove: Clutters aria-labels
   - **Recommendation**: Keep but make configurable in settings

---

## 4. Alerts Panel Redesign (Marquee in Header)

### Current State

**AlertsPanel.svelte** is:
- ✅ Good: WCAG 2.1 AA compliant
- ✅ Good: Severity-based styling (critical/warning/info)
- ✅ Good: Dismissible alerts
- ❌ Problem: Shown as a full panel (takes up space)
- ❌ Problem: Not integrated in dashboard
- ❌ Problem: No persistent visibility for critical alerts

### Proposed Redesign: Hybrid Approach

**A. Header Marquee (Critical Alerts Only)**
```
┌────────────────────────────────────────────────────────────┐
│ 🔴 CRITICAL: Food depleting (2hr left) • 🔴 DISASTER: Ea...│
│ ← Scrolls automatically if multiple critical alerts    →  │
└────────────────────────────────────────────────────────────┘
```

**Features**:
- Auto-scrolling marquee (CSS animation)
- Only critical alerts
- Click to open full alerts drawer
- Red background, urgent styling
- ARIA live region for screen readers

**B. Alerts Drawer (All Alerts)**
```
┌───────────────────────────────────┐
│ ⚠️ Alerts (5)              [✕]   │
├───────────────────────────────────┤
│                                   │
│ 🔴 CRITICAL                       │
│ ┌─────────────────────────────┐  │
│ │ Food Depleting (2hr left)   │  │
│ │ Build Farm                  │  │
│ │ [Take Action] [Dismiss]     │  │
│ └─────────────────────────────┘  │
│                                   │
│ ⚠️ WARNING                        │
│ ┌─────────────────────────────┐  │
│ │ Population at 82% capacity  │  │
│ │ Build House                 │  │
│ │ [Take Action] [Dismiss]     │  │
│ └─────────────────────────────┘  │
│                                   │
│ ℹ️ INFO                           │
│ ┌─────────────────────────────┐  │
│ │ New region discovered       │  │
│ │ Send Scout                  │  │
│ │ [Take Action] [Dismiss]     │  │
│ └─────────────────────────────┘  │
│                                   │
│ [Mark All Read]                   │
└───────────────────────────────────┘
```

**Features**:
- Slide-in from right (mobile) or top (desktop)
- All alerts grouped by severity
- Persistent until dismissed
- Action buttons with deep links

### Implementation Plan

**Step 1: Create AlertsMarquee.svelte** (1 hour)
```svelte
<script lang="ts">
  import { alertsStore } from '$lib/stores/game/alerts.svelte';
  
  const criticalAlerts = $derived(
    alertsStore.getAlerts(settlementId)
      .filter(a => a.severity === 'critical' && !a.dismissed)
  );
  
  // Auto-scroll animation
  let scrollPosition = $state(0);
</script>

{#if criticalAlerts.length > 0}
  <div class="marquee critical" role="alert" aria-live="assertive">
    <div class="marquee-content" style="transform: translateX(-{scrollPosition}px)">
      {#each criticalAlerts as alert}
        <span class="alert-item">{alert.title}</span>
      {/each}
    </div>
  </div>
{/if}
```

**Step 2: Create AlertsDrawer.svelte** (2 hours)
```svelte
<script lang="ts">
  let { open, onClose } = $props();
  
  // Similar to current AlertsPanel but as a drawer
  // Add slide-in animation
  // Add backdrop/overlay
</script>

<aside class="drawer {open ? 'open' : ''}" aria-hidden={!open}>
  <!-- Drawer content -->
</aside>
```

**Step 3: Integrate into Layout** (1 hour)
- Add `<AlertsMarquee>` to global header
- Add `<AlertsDrawer>` to root layout
- Update QuickActionsBar to open drawer on click

### Accessibility Considerations

**ARIA Live Regions**:
```svelte
<!-- Critical marquee: assertive -->
<div role="alert" aria-live="assertive" aria-atomic="true">
  {criticalAlert.title}
</div>

<!-- Drawer: polite -->
<aside role="region" aria-live="polite" aria-labelledby="alerts-heading">
  <h2 id="alerts-heading">Alerts</h2>
</aside>
```

**Keyboard Navigation**:
- `Escape` key closes drawer
- `Tab` cycles through action buttons
- `Space/Enter` activates buttons
- `Arrow keys` navigate between alerts (roving tabindex)

**Screen Reader Announcements**:
- New critical alert: Immediate announcement (assertive)
- Alert dismissed: Polite announcement
- Drawer opened: Focus trap + announcement

### Open Questions

1. **Should marquee be dismissible?**
   - Yes: User can hide temporarily
   - No: Forces visibility of critical issues
   - **Recommendation**: No (critical = must see)

2. **Auto-scroll speed?**
   - Slow: ~20s per full scroll
   - Fast: ~10s per full scroll
   - **Recommendation**: 15s (readable, not annoying)

3. **Should marquee pause on hover?**
   - Yes: Allows reading full text
   - No: Continuous visibility
   - **Recommendation**: Yes (UX best practice)

4. **Mobile: Header marquee or bottom toast?**
   - Header: Consistent with desktop
   - Bottom: Easier to reach (thumb zone)
   - **Recommendation**: Header (predictable location)

---

## Implementation Priority

**Week 1 (High Priority)**:
1. ✅ Mock Data → Real Data (Structures fetch) - 1 hour
2. ✅ Buildings List Panel - 2 hours
3. ✅ Extractors Grid Panel - 3 hours
4. ✅ Quick Actions Bar Simplification - 1 hour

**Week 2 (Medium Priority)**:
5. ✅ Alerts Marquee - 1 hour
6. ✅ Alerts Drawer - 2 hours
7. ✅ Suggestions Engine (Backend) - 3 hours

**Week 3 (Polish)**:
8. ✅ Responsive testing
9. ✅ Accessibility audit
10. ✅ Performance optimization

---

## Next Steps

**Before Implementation**:
1. ✅ Review this document
2. ✅ Discuss open questions
3. ✅ Finalize designs
4. ✅ Get approval on approach

**After Approval**:
1. Create feature branch: `feature/ui-redesign-dec-2025`
2. Implement in priority order
3. Test each component thoroughly
4. Update documentation
5. Create PR with screenshots

---

## Questions for Discussion

**For Item 1 (Mock Data)**:
1. Does `GET /api/settlements/:id/structures` exist? If not, create it?
2. Should suggestions be real-time (Socket.IO) or static (page load)?
3. Start with basic suggestions or full AI logic?

**For Item 2 (Structure Grid)**:
1. Show empty tiles in extractors view?
2. How to handle tile claiming UI (modal vs minimap)?
3. Group extractors by tile or resource type?

**For Item 3 (Quick Actions)**:
1. "Manage Structures" modal or page?
2. Remove "Collect Resources" button?
3. Keep keyboard shortcuts?

**For Item 4 (Alerts)**:
1. Marquee dismissible or persistent?
2. Auto-scroll speed (10s, 15s, 20s)?
3. Pause on hover?
4. Mobile: header or bottom toast?

---

**Document Created**: December 7, 2025  
**Author**: GitHub Copilot  
**Review Status**: Pending Discussion
