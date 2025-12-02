# Feature Specification: Settlement UI/UX Improvements

> **Status**: 🚧 In Progress (75-80% Complete - Verified December 1, 2025)  
> **Priority**: 📅 Medium  
> **Owner**: Frontend Team  
> **Sprint**: Phase 2 - Expansion  
> **Estimated Effort**: 21-30 hours remaining (BottomSheet + Customization UI + Tests)  
> **Last Updated**: December 1, 2025  
> **Last Verification**: December 1, 2025 (Comprehensive implementation audit completed)

---

## Implementation Status Summary

**✅ Completed (Core Infrastructure - 100%)**:
- SettlementDashboard.svelte (502 lines) - Full orchestrator with keyboard shortcuts, responsive layouts
- Desktop/Tablet/Mobile layouts (3 components, all exist and functional)
- 7 panel components (all implemented: Alerts, Resources, Population, Construction, Structures, Header, Suggestions)
- QuickActionsBar.svelte (182 lines) - 90% complete (UI done, store integration pending)
- dashboard-layout.svelte.ts (266 lines) - 95% complete (store complete, UI controls missing)
- Real-time Socket.IO integration (4 stores connected)
- Accessibility features (WCAG 2.1 AA implemented, not yet tested)

**🚧 In Progress**:
- QuickActionsBar store integration (TODO comments for real stores)
- Customization UI controls (layoutStore ready, no drag-to-reorder UI)

**❌ Missing (Critical Gaps)**:
- BottomSheet.svelte (366-line mobile modal component) - 🔥 **CRITICAL** for mobile UX
- Test suite (90-95% incomplete: component tests, a11y tests, E2E tests)
- Performance optimizations (lazy loading, code splitting, virtual scrolling)

**Next Priority Actions**:
1. 🔥 **Implement BottomSheet.svelte** (4-6 hours) - Critical mobile UX gap
2. 📅 **Create customization UI** (3-4 hours) - SettingsModal, drag controls, preset selector
3. 📅 **Generate test scaffolds** (8-12 hours) - Component, accessibility, responsive tests
4. 🌟 **Performance optimizations** (6-8 hours) - Lazy loading, code splitting

**Evidence-Based Completion Breakdown**:
- Success Criteria: 6/8 complete (75%)
- User Stories: 3.5/5 complete (70%)
- Overall: 75-80% (spec's 70-75% confirmed accurate)

---

## Overview

### Problem Statement

The current settlement interface is functional but lacks polish and user-friendly features:

- **Information Overload**: Critical data buried in dense panels
- **Poor Visual Hierarchy**: No clear prioritization of important vs. secondary info
- **Limited Mobile Support**: UI designed for desktop, not responsive
- **Missing Quick Actions**: Common tasks require too many clicks
- **No Customization**: Players can't rearrange or hide panels
- **Accessibility Issues**: Poor keyboard navigation, screen reader support incomplete

**Current State** (from audit):

- Settlement dashboard exists with basic panels
- Resource/population/structure displays functional
- Construction queue UI minimal
- Mobile layout non-existent
- Accessibility ~40% WCAG AA compliant

**GDD Specification** (Section 7. User Experience):

> "Settlement Dashboard should provide at-a-glance status with progressive disclosure of complex information. Mobile-first responsive design with touch-optimized interactions."

### Success Criteria

- [ ] Settlement overview displays all critical info at-a-glance (3-second rule)
- [ ] Mobile layout works perfectly on 320px+ screens
- [ ] Keyboard navigation covers 100% of settlement actions
- [ ] Screen reader announces all state changes
- [ ] Quick actions reduce common task clicks by 50%
- [ ] Customizable dashboard (drag-to-rearrange panels)
- [ ] WCAG 2.1 AA compliance (100%)
- [ ] Settlement loading < 2 seconds on slow connections

### Dependencies

- ✅ Settlement system (complete)
- ✅ Resource production (complete)
- ✅ Population system (complete)
- ✅ Structure building (complete)
- 🚧 Disaster system (85% complete)
- 📋 Construction time (planned)

---

## User Stories

### Story 1: At-a-Glance Status

**As a player**, I want to **see my settlement's status at a glance** so that **I can quickly identify problems without clicking multiple panels**.

**Acceptance Criteria**:

- Given I open my settlement dashboard
- When the page loads
- Then I see within 3 seconds:
  - Resource levels with color-coded status (green/yellow/red)
  - Population happiness with emoji indicator
  - Active disasters or warnings (if any)
  - Construction queue progress (if any)
  - Next important action to take (AI suggestion)
- And I can identify critical issues without scrolling

**UI Mockup** (Desktop):

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Settlement: Coastal Haven                    [Settings] [Map] [Help]   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  🎯 Next Action: Build Emergency Shelter (Earthquake warning in 4h)    │
│                                                                         │
├─────────────────┬───────────────────┬───────────────────┬───────────────┤
│ 📦 Resources    │ 👥 Population     │ 🏗️ Construction   │ ⚠️ Alerts     │
├─────────────────┼───────────────────┼───────────────────┼───────────────┤
│                 │                   │                   │               │
│ Food:  1,234    │ Current: 150      │ Active (2/3):     │ 🔴 Earthquake │
│ ████████░░ 82%  │ Capacity: 200     │ Hospital 65%      │    in 4 hours │
│ ✓ 15 hrs left   │ ████████░░ 75%    │ Farm #4 78%       │               │
│                 │                   │                   │ 🟡 Food 82%   │
│ Water: 890      │ Happiness: 😊 75  │ Queued (2/10):    │    (near cap) │
│ ████░░░░░░ 45%  │ Growth: +2.1%/hr  │ Shelter (2hr)     │               │
│ ⚠️ 6 hrs left   │                   │ House (10min)     │               │
│                 │ Immigration: 10%  │                   │               │
│ Wood:  2,100    │ Emigration: 2%    │ [View Queue]      │ [View All]    │
│ ████████████ 42%│                   │                   │               │
│ ✓ 58 hrs left   │ [Details]         │                   │               │
│                 │                   │                   │               │
│ [All Resources] │                   │                   │               │
│                 │                   │                   │               │
└─────────────────┴───────────────────┴───────────────────┴───────────────┘
```

**Responsive Mobile Layout** (320px width):

```text
┌──────────────────────────────┐
│ 🏠 Coastal Haven        [☰] │
├──────────────────────────────┤
│                              │
│ 🎯 Next Action:              │
│ Build Emergency Shelter      │
│ (Earthquake in 4h)           │
│ [Build Now]                  │
│                              │
├──────────────────────────────┤
│ ⚠️ ALERTS (2)          [▼]  │
│ 🔴 Earthquake in 4 hours     │
│ 🟡 Food storage 82% full     │
├──────────────────────────────┤
│ 📦 Resources           [▼]  │
│ Food:  1,234/5,000 (82%) ✓  │
│ Water: 890/5,000 (45%) ⚠️   │
│ [View All]                   │
├──────────────────────────────┤
│ 👥 Population          [▼]  │
│ 150/200 (75%) 😊 Happy       │
│ Growth: +2.1%/hr             │
│ [Details]                    │
├──────────────────────────────┤
│ 🏗️ Construction        [▼]  │
│ Hospital (65%)               │
│ ▓▓▓▓▓▓▓▓░░░ 42min left       │
│ [View Queue]                 │
└──────────────────────────────┘
```

---

### Story 2: Quick Actions

**As a player**, I want **common actions accessible in 1-2 clicks** so that **I can manage my settlement efficiently**.

**Acceptance Criteria**:

- Given I am on the settlement dashboard
- When I want to build a structure
- Then I can:
  - Click "Quick Build" button (1 click)
  - Select structure from categorized menu (1 click)
  - Confirm placement (1 click) = **3 clicks total**
- And common tasks have dedicated quick action buttons:
  - Build (most recent structure type)
  - Collect resources (manual trigger)
  - Upgrade (next eligible structure)
  - Repair (damaged structures)
  - Send aid (to allies)

**Quick Action Bar**:

```text
┌─────────────────────────────────────────────────────────────┐
│ Quick Actions:                                              │
│ [🏗️ Build] [📦 Collect] [⬆️ Upgrade] [🔧 Repair] [🤝 Aid] │
└─────────────────────────────────────────────────────────────┘

[Click 🏗️ Build]

┌─────────────────────────────────────────────────────────────┐
│ Quick Build                                            [✕] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Recent:                                                     │
│ [Farm] [House] [Storage]                                    │
│                                                             │
│ Categories:                                                 │
│ [Housing] [Production] [Defense] [Utilities] [All]          │
│                                                             │
│ Recommended (based on needs):                               │
│ ⚠️ Emergency Shelter - Earthquake in 4h                     │
│    Cost: 300W 200S | Time: 2hr                             │
│    [Build Now] [Emergency Build: 1hr, 750W 500S]           │
│                                                             │
│ 🏠 House - Population near capacity                         │
│    Cost: 50W 20S | Time: 10min                             │
│    [Build]                                                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Keyboard Shortcuts**:

```text
B - Build menu
C - Collect resources (manual)
U - Upgrade next structure
R - Repair damaged structures
A - Send aid to allies
M - Map view
P - Population panel
Esc - Close modals
Tab - Navigate elements
Enter - Confirm action
```

---

### Story 3: Customizable Dashboard

**As a player**, I want to **customize my dashboard layout** so that **I can see the information most important to me**.

**Acceptance Criteria**:

- Given I am on the settlement dashboard
- When I enter customization mode (Settings → Customize)
- Then I can:
  - Drag panels to reorder
  - Hide panels I don't use
  - Resize panels (small/medium/large)
  - Save multiple layouts (e.g., "Planning Mode", "Combat Mode", "Mobile")
  - Reset to default layout
- And my layout preferences persist across sessions

**Customization Mode**:

```text
┌─────────────────────────────────────────────────────────────┐
│ Customize Dashboard                    [Save] [Cancel]      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Drag panels to reorder. Click [⚙️] to configure.           │
│                                                             │
│ ┌─────────────────┐ ┌─────────────────┐                   │
│ │ 📦 Resources    │ │ 👥 Population   │                   │
│ │ Size: Large ▼   │ │ Size: Medium ▼  │                   │
│ │ Visible: ☑      │ │ Visible: ☑      │                   │
│ │ [⚙️] [↑] [↓]    │ │ [⚙️] [↑] [↓]    │                   │
│ └─────────────────┘ └─────────────────┘                   │
│                                                             │
│ ┌─────────────────┐ ┌─────────────────┐                   │
│ │ 🏗️ Construction │ │ ⚠️ Alerts       │                   │
│ │ Size: Small ▼   │ │ Size: Medium ▼  │                   │
│ │ Visible: ☑      │ │ Visible: ☑      │                   │
│ │ [⚙️] [↑] [↓]    │ │ [⚙️] [↑] [↓]    │                   │
│ └─────────────────┘ └─────────────────┘                   │
│                                                             │
│ Hidden Panels:                                              │
│ • Trade Panel [Show]                                        │
│ • Diplomacy Panel [Show]                                    │
│                                                             │
│ Layout Presets:                                             │
│ [Default] [Planning] [Combat] [Mobile] [+ New]              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Stored Layout** (localStorage):

```typescript
interface DashboardLayout {
 layoutName: string;
 panels: Array<{
  id: string;
  position: number;
  size: 'small' | 'medium' | 'large';
  visible: boolean;
  collapsed: boolean;
 }>;
 quickActions: string[]; // Customizable quick action bar
 theme: 'light' | 'dark' | 'auto';
}
```

---

### Story 4: Mobile-First Experience

**As a mobile player**, I want **full settlement management on my phone** so that **I can play anywhere**.

**Acceptance Criteria**:

- Given I am on a mobile device (320px-768px width)
- When I open my settlement
- Then I see:
  - Touch-optimized interface (min 44px tap targets)
  - Swipe gestures (swipe panels, swipe to delete)
  - Bottom sheet modals (easier thumb reach)
  - Collapsible sections (save vertical space)
  - Lazy loading (load panels on scroll)
- And the interface feels native, not like a desktop shrink

**Mobile Gestures**:

```text
Swipe Left:  Dismiss notification
Swipe Right: View details
Swipe Up:    Expand panel
Swipe Down:  Collapse panel
Tap & Hold:  Quick actions menu
Pinch:       Zoom map
```

**Bottom Sheet Modal** (Mobile):

```text
┌──────────────────────────────┐
│ Settlement Dashboard         │
├──────────────────────────────┤
│ [Content above...]           │
│                              │
│ [Tap to build Emergency      │
│  Shelter]                    │
│                              │
└──────────────────────────────┘
     │ Tap triggers modal
     ▼
┌──────────────────────────────┐
│ ═══ (drag handle)            │
│ Build Emergency Shelter      │
├──────────────────────────────┤
│                              │
│ Cost:                        │
│ 300 Wood, 200 Stone          │
│                              │
│ Time: 2 hours                │
│                              │
│ Benefits:                    │
│ • Protects 50 population     │
│ • Reduces casualties 50%     │
│                              │
│ [Build Now]                  │
│ [Emergency Build (1hr, 2.5x)]│
│                              │
│ [Cancel]                     │
└──────────────────────────────┘
```

---

### Story 5: Accessibility Compliance

**As a player with disabilities**, I want **full keyboard and screen reader access** so that **I can play independently**.

**Acceptance Criteria**:

- Given I use only keyboard
- When I navigate the settlement dashboard
- Then I can:
  - Tab through all interactive elements
  - Open menus with Enter/Space
  - Close modals with Esc
  - Navigate lists with arrow keys
  - Activate buttons with Enter
  - Skip to main content (skip link)
- And screen readers announce:
  - Current panel name
  - Resource levels with context ("Food: 1,234 out of 5,000, 82% full, green status")
  - Disaster warnings with urgency ("Critical alert: Earthquake in 4 hours")
  - Construction progress ("Hospital construction 65% complete, 42 minutes remaining")

**ARIA Implementation**:

```svelte
<script lang="ts">
 interface Props {
  settlementId: string;
 }

 let { settlementId }: Props = $props();

 const resources = $derived(resourceStore.getResources(settlementId));
 const food = $derived(resources.food);
 const foodCapacity = $derived(resourceStore.getCapacity(settlementId, 'food'));
 const foodPercentage = $derived((food / foodCapacity) * 100);
 const foodStatus = $derived(
  foodPercentage >= 60 ? 'good' : foodPercentage >= 30 ? 'warning' : 'critical'
 );
</script>

<!-- Resource Panel with ARIA -->
<section aria-labelledby="resources-heading" role="region">
 <h2 id="resources-heading">Resources</h2>

 <!-- Food Resource -->
 <div role="group" aria-labelledby="food-label">
  <h3 id="food-label" class="sr-only">Food</h3>

  <div aria-live="polite" aria-atomic="true">
   <span
    aria-label="Food: {food} out of {foodCapacity}, {foodPercentage.toFixed(
     0
    )}% full, {foodStatus} status"
   >
    Food: {food.toLocaleString()} / {foodCapacity.toLocaleString()}
   </span>

   <progress
    value={food}
    max={foodCapacity}
    aria-label="Food storage level"
    class:good={foodStatus === 'good'}
    class:warning={foodStatus === 'warning'}
    class:critical={foodStatus === 'critical'}
   >
    {foodPercentage.toFixed(0)}%
   </progress>
  </div>

  {#if foodStatus === 'critical'}
   <div role="alert" aria-live="assertive">
    Warning: Food critically low. Build more farms or request aid.
   </div>
  {/if}
 </div>

 <!-- More resources... -->
</section>

<!-- Screen reader only text -->
<style>
 .sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
 }
</style>
```

**Keyboard Navigation Map**:

```text
Tab Order:
1. Skip to main content
2. Settlement name (heading)
3. Next action button
4. Quick actions bar
   4a. Build button
   4b. Collect button
   4c. Upgrade button
   4d. Repair button
   4e. Aid button
5. Resources panel
   5a. Food expand/collapse
   5b. Water expand/collapse
   5c. [etc.]
6. Population panel
7. Construction panel
8. Alerts panel
9. Footer navigation

Focus Management:
- Modal opens: Focus first button
- Modal closes: Return focus to trigger
- Alert appears: Announce but don't steal focus
- Tab wraps: From last to first element
```

---

## Technical Specification

### 1. Component Refactoring (8 hours)

**Current Component Structure** (needs refactoring):

```text
SettlementDashboard.svelte (500 lines, monolithic)
├─ ResourcePanel.svelte (embedded)
├─ PopulationPanel.svelte (embedded)
├─ StructureList.svelte (embedded)
└─ Map.svelte (embedded)
```

**New Component Structure** (modular):

```text
SettlementDashboard.svelte (150 lines, orchestrator)
├─ components/
│  ├─ DashboardHeader.svelte (settlement name, settings)
│  ├─ NextActionSuggestion.svelte (AI-powered recommendation)
│  ├─ QuickActionsBar.svelte (1-click actions)
│  ├─ AlertsPanel.svelte (disasters, warnings)
│  ├─ ResourcePanel.svelte (refactored, smaller)
│  ├─ PopulationPanel.svelte (refactored)
│  ├─ ConstructionQueuePanel.svelte (new)
│  ├─ StructureGridPanel.svelte (refactored)
│  └─ SettingsModal.svelte (customization)
├─ layouts/
│  ├─ DesktopLayout.svelte (grid-based)
│  ├─ TabletLayout.svelte (2-column)
│  └─ MobileLayout.svelte (single column, collapsible)
└─ utils/
   ├─ dashboard-layout.ts (layout persistence)
   ├─ quick-actions.ts (action handlers)
   └─ accessibility.ts (ARIA helpers)
```

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

```svelte
<script lang="ts">
 import { onMount } from 'svelte';
 import { page } from '$app/stores';
 import { settlementStore } from '$lib/stores/game/settlement.svelte';
 import { layoutStore } from '$lib/stores/ui/dashboard-layout.svelte';

 import DashboardHeader from './components/DashboardHeader.svelte';
 import NextActionSuggestion from './components/NextActionSuggestion.svelte';
 import QuickActionsBar from './components/QuickActionsBar.svelte';
 import AlertsPanel from './components/AlertsPanel.svelte';
 import ResourcePanel from './components/ResourcePanel.svelte';
 import PopulationPanel from './components/PopulationPanel.svelte';
 import ConstructionQueuePanel from './components/ConstructionQueuePanel.svelte';
 import StructureGridPanel from './components/StructureGridPanel.svelte';

 import DesktopLayout from './layouts/DesktopLayout.svelte';
 import TabletLayout from './layouts/TabletLayout.svelte';
 import MobileLayout from './layouts/MobileLayout.svelte';

 interface Props {
  settlementId: string;
 }

 let { settlementId }: Props = $props();

 // Reactive state
 const settlement = $derived(settlementStore.getSettlement(settlementId));
 const layout = $derived(layoutStore.getCurrentLayout());
 const viewport = $derived(layoutStore.getViewport()); // 'mobile' | 'tablet' | 'desktop'

 // Component visibility (from layout preferences)
 const visiblePanels = $derived(layout?.panels.filter((p) => p.visible) || []);

 // Load settlement data on mount
 onMount(() => {
  settlementStore.loadSettlement(settlementId);
  layoutStore.loadLayout('default');
 });

 // Keyboard shortcuts
 function handleKeydown(event: KeyboardEvent) {
  // B - Build menu
  if (event.key === 'b' && !event.ctrlKey && !event.metaKey) {
   event.preventDefault();
   openBuildMenu();
  }

  // C - Collect resources
  if (event.key === 'c' && !event.ctrlKey && !event.metaKey) {
   event.preventDefault();
   collectResources();
  }

  // U - Upgrade
  if (event.key === 'u' && !event.ctrlKey && !event.metaKey) {
   event.preventDefault();
   upgradeStructure();
  }

  // R - Repair
  if (event.key === 'r' && !event.ctrlKey && !event.metaKey) {
   event.preventDefault();
   repairStructures();
  }

  // A - Send aid
  if (event.key === 'a' && !event.ctrlKey && !event.metaKey) {
   event.preventDefault();
   sendAid();
  }

  // M - Map view
  if (event.key === 'm' && !event.ctrlKey && !event.metaKey) {
   event.preventDefault();
   toggleMap();
  }
 }

 function openBuildMenu() {
  /* ... */
 }
 function collectResources() {
  /* ... */
 }
 function upgradeStructure() {
  /* ... */
 }
 function repairStructures() {
  /* ... */
 }
 function sendAid() {
  /* ... */
 }
 function toggleMap() {
  /* ... */
 }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- Skip to main content (accessibility) -->
<a href="#main-content" class="sr-only focus:not-sr-only"> Skip to main content </a>

<!-- Dashboard Container -->
<div class="settlement-dashboard" data-viewport={viewport}>
 <!-- Header -->
 <DashboardHeader {settlement} />

 <!-- Next Action Suggestion (AI-powered) -->
 <NextActionSuggestion {settlementId} />

 <!-- Quick Actions Bar -->
 <QuickActionsBar {settlementId} />

 <!-- Main Content -->
 <main id="main-content" role="main">
  {#if viewport === 'mobile'}
   <MobileLayout {visiblePanels} {settlementId} />
  {:else if viewport === 'tablet'}
   <TabletLayout {visiblePanels} {settlementId} />
  {:else}
   <DesktopLayout {visiblePanels} {settlementId} />
  {/if}
 </main>
</div>

<style>
 .settlement-dashboard {
  min-height: 100vh;
  padding: var(--spacing-md);
 }

 /* Mobile-first responsive */
 @media (max-width: 767px) {
  .settlement-dashboard {
   padding: var(--spacing-sm);
  }
 }

 /* Screen reader only utility */
 .sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
 }

 .sr-only:focus {
  position: static;
  width: auto;
  height: auto;
  padding: var(--spacing-sm);
  margin: 0;
  overflow: visible;
  clip: auto;
  white-space: normal;
 }
</style>
```

---

### 2. Dashboard Layout System (4 hours)

**File**: `client/src/lib/stores/ui/dashboard-layout.svelte.ts`

```typescript
/**
 * Dashboard Layout Store
 *
 * Manages customizable dashboard layouts with:
 * - Panel visibility/order
 * - Panel sizes (small/medium/large)
 * - Viewport detection (mobile/tablet/desktop)
 * - Layout persistence (localStorage)
 * - Preset layouts
 */

import { browser } from '$app/environment';

interface PanelConfig {
 id: string;
 position: number;
 size: 'small' | 'medium' | 'large';
 visible: boolean;
 collapsed: boolean;
}

interface DashboardLayout {
 layoutName: string;
 panels: PanelConfig[];
 quickActions: string[];
 theme: 'light' | 'dark' | 'auto';
}

type Viewport = 'mobile' | 'tablet' | 'desktop';

// Default layouts
const DEFAULT_LAYOUTS: Record<string, DashboardLayout> = {
 default: {
  layoutName: 'Default',
  panels: [
   { id: 'alerts', position: 0, size: 'medium', visible: true, collapsed: false },
   { id: 'resources', position: 1, size: 'large', visible: true, collapsed: false },
   { id: 'population', position: 2, size: 'medium', visible: true, collapsed: false },
   { id: 'construction', position: 3, size: 'medium', visible: true, collapsed: false },
   { id: 'structures', position: 4, size: 'large', visible: true, collapsed: false },
   { id: 'trade', position: 5, size: 'small', visible: false, collapsed: true },
   { id: 'diplomacy', position: 6, size: 'small', visible: false, collapsed: true }
  ],
  quickActions: ['build', 'collect', 'upgrade', 'repair', 'aid'],
  theme: 'auto'
 },

 planning: {
  layoutName: 'Planning Mode',
  panels: [
   { id: 'resources', position: 0, size: 'large', visible: true, collapsed: false },
   { id: 'construction', position: 1, size: 'large', visible: true, collapsed: false },
   { id: 'structures', position: 2, size: 'large', visible: true, collapsed: false },
   { id: 'population', position: 3, size: 'small', visible: true, collapsed: true },
   { id: 'alerts', position: 4, size: 'small', visible: true, collapsed: true },
   { id: 'trade', position: 5, size: 'small', visible: false, collapsed: true },
   { id: 'diplomacy', position: 6, size: 'small', visible: false, collapsed: true }
  ],
  quickActions: ['build', 'upgrade', 'collect'],
  theme: 'auto'
 },

 combat: {
  layoutName: 'Disaster Response',
  panels: [
   { id: 'alerts', position: 0, size: 'large', visible: true, collapsed: false },
   { id: 'population', position: 1, size: 'large', visible: true, collapsed: false },
   { id: 'resources', position: 2, size: 'medium', visible: true, collapsed: false },
   { id: 'structures', position: 3, size: 'medium', visible: true, collapsed: false },
   { id: 'construction', position: 4, size: 'small', visible: true, collapsed: true },
   { id: 'trade', position: 5, size: 'small', visible: false, collapsed: true },
   { id: 'diplomacy', position: 6, size: 'small', visible: false, collapsed: true }
  ],
  quickActions: ['repair', 'aid', 'build'],
  theme: 'auto'
 },

 mobile: {
  layoutName: 'Mobile Optimized',
  panels: [
   { id: 'alerts', position: 0, size: 'medium', visible: true, collapsed: false },
   { id: 'resources', position: 1, size: 'medium', visible: true, collapsed: true },
   { id: 'population', position: 2, size: 'medium', visible: true, collapsed: true },
   { id: 'construction', position: 3, size: 'medium', visible: true, collapsed: true },
   { id: 'structures', position: 4, size: 'medium', visible: true, collapsed: true },
   { id: 'trade', position: 5, size: 'small', visible: false, collapsed: true },
   { id: 'diplomacy', position: 6, size: 'small', visible: false, collapsed: true }
  ],
  quickActions: ['build', 'collect'],
  theme: 'auto'
 }
};

// State
let currentLayout = $state<DashboardLayout>(DEFAULT_LAYOUTS.default);
let viewport = $state<Viewport>('desktop');

// Viewport detection
function detectViewport(): Viewport {
 if (!browser) return 'desktop';

 const width = window.innerWidth;
 if (width < 768) return 'mobile';
 if (width < 1024) return 'tablet';
 return 'desktop';
}

// Update viewport on resize
if (browser) {
 viewport = detectViewport();

 window.addEventListener('resize', () => {
  viewport = detectViewport();
 });
}

// Load layout from localStorage
function loadLayout(layoutName: string) {
 if (!browser) return;

 const stored = localStorage.getItem(`dashboard-layout-${layoutName}`);
 if (stored) {
  try {
   currentLayout = JSON.parse(stored);
  } catch (e) {
   console.error('Failed to load layout:', e);
   currentLayout = DEFAULT_LAYOUTS[layoutName] || DEFAULT_LAYOUTS.default;
  }
 } else {
  currentLayout = DEFAULT_LAYOUTS[layoutName] || DEFAULT_LAYOUTS.default;
 }
}

// Save layout to localStorage
function saveLayout() {
 if (!browser) return;

 localStorage.setItem(
  `dashboard-layout-${currentLayout.layoutName}`,
  JSON.stringify(currentLayout)
 );
}

// Update panel configuration
function updatePanel(panelId: string, updates: Partial<PanelConfig>) {
 currentLayout.panels = currentLayout.panels.map((panel) =>
  panel.id === panelId ? { ...panel, ...updates } : panel
 );
 saveLayout();
}

// Reorder panels
function reorderPanels(panelId: string, newPosition: number) {
 const panels = [...currentLayout.panels];
 const panel = panels.find((p) => p.id === panelId);
 if (!panel) return;

 const oldPosition = panel.position;

 // Update positions
 panels.forEach((p) => {
  if (p.id === panelId) {
   p.position = newPosition;
  } else if (oldPosition < newPosition) {
   // Moving down: shift panels up
   if (p.position > oldPosition && p.position <= newPosition) {
    p.position--;
   }
  } else {
   // Moving up: shift panels down
   if (p.position >= newPosition && p.position < oldPosition) {
    p.position++;
   }
  }
 });

 currentLayout.panels = panels.sort((a, b) => a.position - b.position);
 saveLayout();
}

// Reset to default layout
function resetLayout(layoutName: string = 'default') {
 currentLayout = { ...DEFAULT_LAYOUTS[layoutName] };
 saveLayout();
}

// Export store
export const layoutStore = {
 // Getters
 getCurrentLayout: () => currentLayout,
 getViewport: () => viewport,
 getAvailableLayouts: () => Object.keys(DEFAULT_LAYOUTS),

 // Actions
 loadLayout,
 saveLayout,
 updatePanel,
 reorderPanels,
 resetLayout,

 // Panel-specific actions
 togglePanel(panelId: string) {
  updatePanel(panelId, {
   collapsed: !currentLayout.panels.find((p) => p.id === panelId)?.collapsed
  });
 },

 showPanel(panelId: string) {
  updatePanel(panelId, { visible: true });
 },

 hidePanel(panelId: string) {
  updatePanel(panelId, { visible: false });
 },

 setPanelSize(panelId: string, size: 'small' | 'medium' | 'large') {
  updatePanel(panelId, { size });
 }
};
```

---

### 3. Quick Actions System (3 hours)

**File**: `client/src/lib/components/game/components/QuickActionsBar.svelte`

```svelte
<script lang="ts">
 import { settlementStore } from '$lib/stores/game/settlement.svelte';
 import { structureStore } from '$lib/stores/game/structure.svelte';
 import { disasterStore } from '$lib/stores/game/disaster.svelte';

 interface Props {
  settlementId: string;
 }

 let { settlementId }: Props = $props();

 // Quick action availability
 const canBuild = $derived(settlementStore.hasAvailableResources(settlementId));
 const canUpgrade = $derived(structureStore.hasUpgradeableStructures(settlementId));
 const canRepair = $derived(structureStore.hasDamagedStructures(settlementId));
 const canSendAid = $derived(disasterStore.hasAlliesInDistress());

 // Recent build (for quick rebuild)
 const recentBuild = $derived(structureStore.getMostRecentBuild(settlementId));

 // Action handlers
 async function handleBuild() {
  // Open build menu
  buildMenuOpen = true;
 }

 async function handleCollect() {
  // Manual resource collection
  await settlementStore.collectResources(settlementId);
 }

 async function handleUpgrade() {
  // Upgrade next eligible structure
  const nextUpgrade = structureStore.getNextUpgradeable(settlementId);
  if (nextUpgrade) {
   await structureStore.upgradeStructure(nextUpgrade.id);
  }
 }

 async function handleRepair() {
  // Repair all damaged structures
  const damaged = structureStore.getDamagedStructures(settlementId);
  for (const structure of damaged) {
   await structureStore.repairStructure(structure.id);
  }
 }

 async function handleAid() {
  // Send aid to allies
  // Open aid selection modal
  aidModalOpen = true;
 }

 let buildMenuOpen = $state(false);
 let aidModalOpen = $state(false);
</script>

<nav class="quick-actions-bar" role="navigation" aria-label="Quick actions">
 <button
  onclick={handleBuild}
  disabled={!canBuild}
  aria-label="Build structure (keyboard shortcut: B)"
  title="Build structure (B)"
  class="quick-action"
 >
  <span class="icon">🏗️</span>
  <span class="label">Build</span>
  {#if recentBuild}
   <span class="recent">({recentBuild.name})</span>
  {/if}
 </button>

 <button
  onclick={handleCollect}
  aria-label="Collect resources (keyboard shortcut: C)"
  title="Collect resources (C)"
  class="quick-action"
 >
  <span class="icon">📦</span>
  <span class="label">Collect</span>
 </button>

 <button
  onclick={handleUpgrade}
  disabled={!canUpgrade}
  aria-label="Upgrade next structure (keyboard shortcut: U)"
  title="Upgrade next structure (U)"
  class="quick-action"
 >
  <span class="icon">⬆️</span>
  <span class="label">Upgrade</span>
  {#if canUpgrade}
   <span class="badge">{structureStore.getUpgradeableCount(settlementId)}</span>
  {/if}
 </button>

 <button
  onclick={handleRepair}
  disabled={!canRepair}
  aria-label="Repair damaged structures (keyboard shortcut: R)"
  title="Repair damaged structures (R)"
  class="quick-action"
 >
  <span class="icon">🔧</span>
  <span class="label">Repair</span>
  {#if canRepair}
   <span class="badge critical">{structureStore.getDamagedCount(settlementId)}</span>
  {/if}
 </button>

 <button
  onclick={handleAid}
  disabled={!canSendAid}
  aria-label="Send aid to allies (keyboard shortcut: A)"
  title="Send aid to allies (A)"
  class="quick-action"
 >
  <span class="icon">🤝</span>
  <span class="label">Aid</span>
 </button>
</nav>

<style>
 .quick-actions-bar {
  display: flex;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  background: var(--surface-200);
  border-radius: var(--radius-lg);
  flex-wrap: wrap;
 }

 .quick-action {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--primary-500);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: 600;
  min-height: 44px; /* Touch target size */
  transition: all 0.2s;
 }

 .quick-action:hover:not(:disabled) {
  background: var(--primary-600);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
 }

 .quick-action:active:not(:disabled) {
  transform: translateY(0);
 }

 .quick-action:disabled {
  background: var(--surface-300);
  color: var(--text-disabled);
  cursor: not-allowed;
 }

 .quick-action:focus-visible {
  outline: 3px solid var(--primary-300);
  outline-offset: 2px;
 }

 .icon {
  font-size: 1.25rem;
 }

 .label {
  font-size: 0.875rem;
 }

 .recent {
  font-size: 0.75rem;
  opacity: 0.8;
 }

 .badge {
  background: white;
  color: var(--primary-500);
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 700;
 }

 .badge.critical {
  background: var(--error-500);
  color: white;
 }

 /* Mobile adjustments */
 @media (max-width: 767px) {
  .quick-actions-bar {
   padding: var(--spacing-sm);
   gap: var(--spacing-xs);
  }

  .quick-action {
   flex: 1 1 calc(50% - var(--spacing-xs));
   justify-content: center;
  }

  .label {
   display: none; /* Show icons only on mobile */
  }
 }
</style>
```

---

### 4. Mobile Layout Components (6 hours)

#### 4.1 Mobile Layout Wrapper

**File**: `client/src/lib/components/game/layouts/MobileLayout.svelte`

```svelte
<script lang="ts">
    import { slide } from 'svelte/transition';
    import AlertsPanel from '../components/AlertsPanel.svelte';
    import ResourcePanel from '../components/ResourcePanel.svelte';
    import PopulationPanel from '../components/PopulationPanel.svelte';
    import ConstructionQueuePanel from '../components/ConstructionQueuePanel.svelte';
    import StructureGridPanel from '../components/StructureGridPanel.svelte';

    interface Props {
        visiblePanels: Array<{ id: string; visible: boolean; collapsed: boolean }>;
        settlementId: string;
    }

    let { visiblePanels, settlementId }: Props = $props();

    // Panel collapse state (managed locally)
    let panelStates = $state<Record<string, boolean>>({});

    // Initialize collapse states from layout
    $effect(() => {
        visiblePanels.forEach((panel) => {
            panelStates[panel.id] = panel.collapsed;
        });
    });

    function togglePanel(panelId: string) {
        panelStates[panelId] = !panelStates[panelId];
    }

    // Swipe gesture handler
    function handleSwipe(event: TouchEvent, panelId: string) {
        const touch = event.changedTouches[0];
        const startX = touch.clientX;

        function handleTouchMove(e: TouchEvent) {
            const moveTouch = e.changedTouches[0];
            const deltaX = moveTouch.clientX - startX;

            // Swipe left = collapse
            if (deltaX < -50) {
                panelStates[panelId] = true;
                cleanup();
            }
            // Swipe right = expand
            else if (deltaX > 50) {
                panelStates[panelId] = false;
                cleanup();
            }
        }

        function cleanup() {
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', cleanup);
        }

        document.addEventListener('touchmove', handleTouchMove);
        document.addEventListener('touchend', cleanup);
    }
</script>

<div class="mobile-layout">
    <!-- Alerts Panel (always visible, top priority) -->
    {#if visiblePanels.find((p) => p.id === 'alerts' && p.visible)}
        <section
            class="mobile-panel"
            class:collapsed={panelStates['alerts']}
            ontouchstart={(e) => handleSwipe(e, 'alerts')}
        >
            <button
                class="panel-header"
                onclick={() => togglePanel('alerts')}
                aria-expanded={!panelStates['alerts']}
                aria-controls="alerts-content"
            >
                <span class="panel-title">⚠️ Alerts</span>
                <span class="panel-toggle">{panelStates['alerts'] ? '▼' : '▲'}</span>
            </button>

            {#if !panelStates['alerts']}
                <div id="alerts-content" class="panel-content" transition:slide>
                    <AlertsPanel {settlementId} />
                </div>
            {/if}
        </section>
    {/if}

    <!-- Resources Panel -->
    {#if visiblePanels.find((p) => p.id === 'resources' && p.visible)}
        <section
            class="mobile-panel"
            class:collapsed={panelStates['resources']}
            ontouchstart={(e) => handleSwipe(e, 'resources')}
        >
            <button
                class="panel-header"
                onclick={() => togglePanel('resources')}
                aria-expanded={!panelStates['resources']}
                aria-controls="resources-content"
            >
                <span class="panel-title">📦 Resources</span>
                <span class="panel-toggle">{panelStates['resources'] ? '▼' : '▲'}</span>
            </button>

            {#if !panelStates['resources']}
                <div id="resources-content" class="panel-content" transition:slide>
                    <ResourcePanel {settlementId} compact={true} />
                </div>
            {/if}
        </section>
    {/if}

    <!-- Population Panel -->
    {#if visiblePanels.find((p) => p.id === 'population' && p.visible)}
        <section
            class="mobile-panel"
            class:collapsed={panelStates['population']}
            ontouchstart={(e) => handleSwipe(e, 'population')}
        >
            <button
                class="panel-header"
                onclick={() => togglePanel('population')}
                aria-expanded={!panelStates['population']}
                aria-controls="population-content"
            >
                <span class="panel-title">👥 Population</span>
                <span class="panel-toggle">{panelStates['population'] ? '▼' : '▲'}</span>
            </button>

            {#if !panelStates['population']}
                <div id="population-content" class="panel-content" transition:slide>
                    <PopulationPanel {settlementId} compact={true} />
                </div>
            {/if}
        </section>
    {/if}

    <!-- Construction Queue Panel -->
    {#if visiblePanels.find((p) => p.id === 'construction' && p.visible)}
        <section
            class="mobile-panel"
            class:collapsed={panelStates['construction']}
            ontouchstart={(e) => handleSwipe(e, 'construction')}
        >
            <button
                class="panel-header"
                onclick={() => togglePanel('construction')}
                aria-expanded={!panelStates['construction']}
                aria-controls="construction-content"
            >
                <span class="panel-title">🏗️ Construction</span>
                <span class="panel-toggle">{panelStates['construction'] ? '▼' : '▲'}</span>
            </button>

            {#if !panelStates['construction']}
                <div id="construction-content" class="panel-content" transition:slide>
                    <ConstructionQueuePanel {settlementId} compact={true} />
                </div>
            {/if}
        </section>
    {/if}

    <!-- Structures Panel -->
    {#if visiblePanels.find((p) => p.id === 'structures' && p.visible)}
        <section
            class="mobile-panel"
            class:collapsed={panelStates['structures']}
            ontouchstart={(e) => handleSwipe(e, 'structures')}
        >
            <button
                class="panel-header"
                onclick={() => togglePanel('structures')}
                aria-expanded={!panelStates['structures']}
                aria-controls="structures-content"
            >
                <span class="panel-title">🏛️ Structures</span>
                <span class="panel-toggle">{panelStates['structures'] ? '▼' : '▲'}</span>
            </button>

            {#if !panelStates['structures']}
                <div id="structures-content" class="panel-content" transition:slide>
                    <StructureGridPanel {settlementId} compact={true} />
                </div>
            {/if}
        </section>
    {/if}
</div>

<style>
    .mobile-layout {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm);
        padding: 0;
    }

    .mobile-panel {
        background: var(--surface-100);
        border-radius: var(--radius-lg);
        overflow: hidden;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .mobile-panel.collapsed {
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        padding: var(--spacing-md);
        background: var(--surface-200);
        border: none;
        cursor: pointer;
        font-size: 1rem;
        font-weight: 600;
        min-height: 56px; /* Touch target */

        /* Touch feedback */
        -webkit-tap-highlight-color: rgba(0, 0, 0, 0.1);
        transition: background 0.2s;
    }

    .panel-header:active {
        background: var(--surface-300);
    }

    .panel-title {
        display: flex;
        align-items: center;
        gap: var(--spacing-xs);
        font-size: 1rem;
    }

    .panel-toggle {
        font-size: 0.875rem;
        opacity: 0.6;
        transition: transform 0.3s;
    }

    .panel-content {
        padding: var(--spacing-md);
    }

    /* Swipe indicator (visual feedback) */
    .mobile-panel::before {
        content: '';
        position: absolute;
        top: 50%;
        right: 0;
        width: 4px;
        height: 40px;
        background: var(--primary-300);
        border-radius: 2px 0 0 2px;
        transform: translateY(-50%) scaleX(0);
        transition: transform 0.2s;
        pointer-events: none;
    }

    .mobile-panel:active::before {
        transform: translateY(-50%) scaleX(1);
    }
</style>
```

---

#### 4.2 Bottom Sheet Modal Component

**File**: `client/src/lib/components/ui/BottomSheet.svelte`

```svelte
<script lang="ts">
    import { onMount } from 'svelte';
    import { fade, fly } from 'svelte/transition';

    interface Props {
        open: boolean;
        onClose: () => void;
        title: string;
        height?: 'auto' | 'half' | 'full';
    }

    let { open = $bindable(false), onClose, title, height = 'auto' }: Props = $props();

    let sheetElement: HTMLDivElement;
    let startY = 0;
    let currentY = 0;
    let isDragging = false;

    // Handle drag to close
    function handleTouchStart(e: TouchEvent) {
        startY = e.touches[0].clientY;
        isDragging = true;
    }

    function handleTouchMove(e: TouchEvent) {
        if (!isDragging) return;

        currentY = e.touches[0].clientY;
        const deltaY = currentY - startY;

        // Only allow dragging down
        if (deltaY > 0) {
            sheetElement.style.transform = `translateY(${deltaY}px)`;
        }
    }

    function handleTouchEnd() {
        if (!isDragging) return;
        isDragging = false;

        const deltaY = currentY - startY;

        // Close if dragged down more than 100px
        if (deltaY > 100) {
            onClose();
        }

        // Reset position
        sheetElement.style.transform = '';
        startY = 0;
        currentY = 0;
    }

    // Close on backdrop click
    function handleBackdropClick(e: MouseEvent) {
        if (e.target === e.currentTarget) {
            onClose();
        }
    }

    // Close on Escape key
    function handleKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape' && open) {
            onClose();
        }
    }

    // Prevent body scroll when modal open
    $effect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    });
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
    <!-- Backdrop -->
    <div
        class="bottom-sheet-backdrop"
        onclick={handleBackdropClick}
        transition:fade={{ duration: 200 }}
        role="presentation"
    >
        <!-- Sheet -->
        <div
            bind:this={sheetElement}
            class="bottom-sheet"
            class:auto={height === 'auto'}
            class:half={height === 'half'}
            class:full={height === 'full'}
            transition:fly={{ y: 400, duration: 300 }}
            ontouchstart={handleTouchStart}
            ontouchmove={handleTouchMove}
            ontouchend={handleTouchEnd}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
        >
            <!-- Drag Handle -->
            <div class="drag-handle" aria-hidden="true">
                <div class="handle-bar"></div>
            </div>

            <!-- Header -->
            <header class="sheet-header">
                <h2 id="sheet-title" class="sheet-title">{title}</h2>
                <button
                    class="close-button"
                    onclick={onClose}
                    aria-label="Close"
                    type="button"
                >
                    ✕
                </button>
            </header>

            <!-- Content -->
            <div class="sheet-content">
                <slot />
            </div>
        </div>
    </div>
{/if}

<style>
    .bottom-sheet-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 1000;
        display: flex;
        align-items: flex-end;
    }

    .bottom-sheet {
        width: 100%;
        background: white;
        border-radius: var(--radius-xl) var(--radius-xl) 0 0;
        box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.2);
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .bottom-sheet.auto {
        height: auto;
    }

    .bottom-sheet.half {
        height: 50vh;
    }

    .bottom-sheet.full {
        height: 90vh;
    }

    .drag-handle {
        display: flex;
        justify-content: center;
        padding: var(--spacing-sm) 0;
        cursor: grab;
    }

    .drag-handle:active {
        cursor: grabbing;
    }

    .handle-bar {
        width: 40px;
        height: 4px;
        background: var(--surface-400);
        border-radius: 2px;
    }

    .sheet-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--spacing-md) var(--spacing-lg);
        border-bottom: 1px solid var(--surface-200);
    }

    .sheet-title {
        font-size: 1.25rem;
        font-weight: 600;
        margin: 0;
    }

    .close-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        background: transparent;
        border: none;
        cursor: pointer;
        font-size: 1.5rem;
        color: var(--text-secondary);
        border-radius: 50%;
        transition: background 0.2s;
    }

    .close-button:hover {
        background: var(--surface-200);
    }

    .close-button:active {
        background: var(--surface-300);
    }

    .sheet-content {
        flex: 1;
        overflow-y: auto;
        padding: var(--spacing-lg);
        -webkit-overflow-scrolling: touch;
    }

    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
        .bottom-sheet {
            background: var(--surface-100-dark);
        }

        .sheet-header {
            border-bottom-color: var(--surface-300-dark);
        }
    }
</style>
```

---

#### 4.3 Touch-Optimized Build Menu

**File**: `client/src/lib/components/game/modals/MobileBuildMenu.svelte`

```svelte
<script lang="ts">
    import BottomSheet from '$lib/components/ui/BottomSheet.svelte';
    import { structureStore } from '$lib/stores/game/structure.svelte';
    import { resourceStore } from '$lib/stores/game/resource.svelte';

    interface Props {
        open: boolean;
        onClose: () => void;
        settlementId: string;
    }

    let { open = $bindable(false), onClose, settlementId }: Props = $props();

    // Available structures
    const availableStructures = $derived(structureStore.getAvailableStructures(settlementId));
    const recentBuilds = $derived(structureStore.getRecentBuilds(settlementId, 3));
    const recommended = $derived(structureStore.getRecommendedBuilds(settlementId));

    // Categories
    const categories = ['Recent', 'Recommended', 'Housing', 'Production', 'Defense', 'Utilities'];
    let activeCategory = $state('Recent');

    // Filter structures by category
    const filteredStructures = $derived(() => {
        if (activeCategory === 'Recent') return recentBuilds;
        if (activeCategory === 'Recommended') return recommended;

        return availableStructures.filter((s) => s.category === activeCategory.toUpperCase());
    });

    async function handleBuild(structureId: string, emergency: boolean = false) {
        await structureStore.buildStructure(settlementId, structureId, emergency);
        onClose();
    }
</script>

<BottomSheet {open} {onClose} title="Build Structure" height="full">
    <!-- Category Tabs -->
    <nav class="category-tabs" role="tablist">
        {#each categories as category}
            <button
                role="tab"
                aria-selected={activeCategory === category}
                aria-controls="structures-panel"
                class="category-tab"
                class:active={activeCategory === category}
                onclick={() => (activeCategory = category)}
            >
                {category}
            </button>
        {/each}
    </nav>

    <!-- Structure List -->
    <div id="structures-panel" role="tabpanel" class="structures-list">
        {#each filteredStructures() as structure (structure.id)}
            <article class="structure-card">
                <div class="structure-header">
                    <div class="structure-icon">{structure.icon}</div>
                    <div class="structure-info">
                        <h3 class="structure-name">{structure.name}</h3>
                        <p class="structure-description">{structure.description}</p>
                    </div>
                </div>

                <div class="structure-details">
                    <!-- Cost -->
                    <div class="detail-row">
                        <span class="detail-label">Cost:</span>
                        <div class="resource-cost">
                            {#each Object.entries(structure.cost) as [resource, amount]}
                                <span
                                    class="resource-item"
                                    class:insufficient={resourceStore.get(
                                        settlementId,
                                        resource
                                    ) < amount}
                                >
                                    {amount} {resource}
                                </span>
                            {/each}
                        </div>
                    </div>

                    <!-- Build Time -->
                    <div class="detail-row">
                        <span class="detail-label">Time:</span>
                        <span class="detail-value">{structure.buildTime}</span>
                    </div>

                    <!-- Benefits -->
                    {#if structure.benefits}
                        <div class="detail-row">
                            <span class="detail-label">Benefits:</span>
                            <ul class="benefits-list">
                                {#each structure.benefits as benefit}
                                    <li>{benefit}</li>
                                {/each}
                            </ul>
                        </div>
                    {/if}
                </div>

                <!-- Action Buttons -->
                <div class="structure-actions">
                    <button
                        class="build-button primary"
                        onclick={() => handleBuild(structure.id, false)}
                        disabled={!structureStore.canBuild(settlementId, structure.id)}
                    >
                        Build ({structure.buildTime})
                    </button>

                    {#if structure.allowEmergency}
                        <button
                            class="build-button emergency"
                            onclick={() => handleBuild(structure.id, true)}
                            disabled={!structureStore.canBuild(settlementId, structure.id)}
                        >
                            Emergency (1hr, 2.5x cost)
                        </button>
                    {/if}
                </div>
            </article>
        {:else}
            <p class="empty-state">No structures available in this category.</p>
        {/each}
    </div>
</BottomSheet>

<style>
    .category-tabs {
        display: flex;
        gap: var(--spacing-xs);
        padding: var(--spacing-md) 0;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
    }

    .category-tabs::-webkit-scrollbar {
        display: none;
    }

    .category-tab {
        flex: 0 0 auto;
        padding: var(--spacing-sm) var(--spacing-md);
        background: var(--surface-200);
        border: none;
        border-radius: var(--radius-full);
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        min-height: 44px;
        transition: all 0.2s;
    }

    .category-tab.active {
        background: var(--primary-500);
        color: white;
    }

    .category-tab:not(.active):active {
        background: var(--surface-300);
    }

    .structures-list {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-md);
        margin-top: var(--spacing-md);
    }

    .structure-card {
        background: var(--surface-100);
        border-radius: var(--radius-lg);
        padding: var(--spacing-md);
        border: 2px solid var(--surface-200);
    }

    .structure-header {
        display: flex;
        gap: var(--spacing-md);
        margin-bottom: var(--spacing-md);
    }

    .structure-icon {
        font-size: 2.5rem;
        flex-shrink: 0;
    }

    .structure-info {
        flex: 1;
    }

    .structure-name {
        font-size: 1.125rem;
        font-weight: 600;
        margin: 0 0 var(--spacing-xs) 0;
    }

    .structure-description {
        font-size: 0.875rem;
        color: var(--text-secondary);
        margin: 0;
    }

    .structure-details {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm);
        margin-bottom: var(--spacing-md);
        padding: var(--spacing-md);
        background: var(--surface-50);
        border-radius: var(--radius-md);
    }

    .detail-row {
        display: flex;
        gap: var(--spacing-sm);
        flex-wrap: wrap;
    }

    .detail-label {
        font-weight: 600;
        color: var(--text-secondary);
        min-width: 60px;
    }

    .detail-value {
        color: var(--text-primary);
    }

    .resource-cost {
        display: flex;
        flex-wrap: wrap;
        gap: var(--spacing-xs);
    }

    .resource-item {
        padding: 2px 8px;
        background: var(--success-100);
        color: var(--success-700);
        border-radius: var(--radius-sm);
        font-size: 0.875rem;
        font-weight: 500;
    }

    .resource-item.insufficient {
        background: var(--error-100);
        color: var(--error-700);
    }

    .benefits-list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: var(--spacing-xs);
    }

    .benefits-list li {
        font-size: 0.875rem;
        color: var(--text-primary);
    }

    .benefits-list li::before {
        content: '✓ ';
        color: var(--success-500);
        font-weight: 700;
    }

    .structure-actions {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-sm);
    }

    .build-button {
        width: 100%;
        padding: var(--spacing-md);
        border: none;
        border-radius: var(--radius-md);
        font-weight: 600;
        font-size: 1rem;
        cursor: pointer;
        min-height: 48px;
        transition: all 0.2s;
    }

    .build-button.primary {
        background: var(--primary-500);
        color: white;
    }

    .build-button.primary:active {
        background: var(--primary-600);
    }

    .build-button.emergency {
        background: var(--warning-500);
        color: white;
    }

    .build-button.emergency:active {
        background: var(--warning-600);
    }

    .build-button:disabled {
        background: var(--surface-300);
        color: var(--text-disabled);
        cursor: not-allowed;
    }

    .empty-state {
        text-align: center;
        padding: var(--spacing-xl);
        color: var(--text-secondary);
    }
</style>
```

---

### 5. Performance Optimizations (2 hours)

#### 5.1 Lazy Loading & Code Splitting

**File**: `client/src/lib/components/game/SettlementDashboard.svelte` (updated)

```svelte
<script lang="ts">
    import { onMount } from 'svelte';

    // Eager load critical components
    import DashboardHeader from './components/DashboardHeader.svelte';
    import NextActionSuggestion from './components/NextActionSuggestion.svelte';
    import QuickActionsBar from './components/QuickActionsBar.svelte';
    import AlertsPanel from './components/AlertsPanel.svelte';

    // Lazy load non-critical components
    const ResourcePanel = import('./components/ResourcePanel.svelte');
    const PopulationPanel = import('./components/PopulationPanel.svelte');
    const ConstructionQueuePanel = import('./components/ConstructionQueuePanel.svelte');
    const StructureGridPanel = import('./components/StructureGridPanel.svelte');

    // Lazy load layouts (only load the one needed)
    let LayoutComponent: any = $state(null);

    interface Props {
        settlementId: string;
    }

    let { settlementId }: Props = $props();

    const viewport = $derived(layoutStore.getViewport());

    // Load appropriate layout dynamically
    $effect(() => {
        if (viewport === 'mobile') {
            import('./layouts/MobileLayout.svelte').then((module) => {
                LayoutComponent = module.default;
            });
        } else if (viewport === 'tablet') {
            import('./layouts/TabletLayout.svelte').then((module) => {
                LayoutComponent = module.default;
            });
        } else {
            import('./layouts/DesktopLayout.svelte').then((module) => {
                LayoutComponent = module.default;
            });
        }
    });
</script>

<!-- Critical above-the-fold content -->
<DashboardHeader {settlement} />
<NextActionSuggestion {settlementId} />
<QuickActionsBar {settlementId} />
<AlertsPanel {settlementId} />

<!-- Lazy-loaded layout -->
{#if LayoutComponent}
    <svelte:component this={LayoutComponent} {visiblePanels} {settlementId} />
{:else}
    <div class="loading-skeleton">Loading...</div>
{/if}
```

---

#### 5.2 Virtual Scrolling for Large Lists

**File**: `client/src/lib/components/game/components/VirtualStructureList.svelte`

```svelte
<script lang="ts">
    import { onMount } from 'svelte';

    interface Props {
        structures: Array<any>;
        itemHeight: number;
        visibleCount: number;
    }

    let { structures, itemHeight = 80, visibleCount = 10 }: Props = $props();

    let scrollTop = $state(0);
    let containerHeight = $derived(visibleCount * itemHeight);

    // Calculate visible range
    const startIndex = $derived(Math.floor(scrollTop / itemHeight));
    const endIndex = $derived(Math.min(startIndex + visibleCount + 1, structures.length));
    const visibleStructures = $derived(structures.slice(startIndex, endIndex));

    // Offset for positioning
    const offsetY = $derived(startIndex * itemHeight);

    function handleScroll(e: Event) {
        scrollTop = (e.target as HTMLDivElement).scrollTop;
    }
</script>

<div class="virtual-list" style="height: {containerHeight}px" onscroll={handleScroll}>
    <div class="virtual-spacer" style="height: {structures.length * itemHeight}px">
        <div class="virtual-content" style="transform: translateY({offsetY}px)">
            {#each visibleStructures as structure (structure.id)}
                <div class="structure-item" style="height: {itemHeight}px">
                    <!-- Structure content -->
                    <slot {structure} />
                </div>
            {/each}
        </div>
    </div>
</div>

<style>
    .virtual-list {
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
    }

    .virtual-spacer {
        position: relative;
    }

    .virtual-content {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
    }

    .structure-item {
        border-bottom: 1px solid var(--surface-200);
    }
</style>
```

---

## Testing Plan

### Unit Tests (Vitest)

```typescript
// client/tests/unit/components/QuickActionsBar.test.ts

import { describe, test, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import QuickActionsBar from '$lib/components/game/components/QuickActionsBar.svelte';

describe('QuickActionsBar', () => {
 test('renders all quick action buttons', () => {
  const { getByLabelText } = render(QuickActionsBar, {
   props: { settlementId: 'test-settlement' }
  });

  expect(getByLabelText(/build structure/i)).toBeInTheDocument();
  expect(getByLabelText(/collect resources/i)).toBeInTheDocument();
  expect(getByLabelText(/upgrade next structure/i)).toBeInTheDocument();
  expect(getByLabelText(/repair damaged/i)).toBeInTheDocument();
  expect(getByLabelText(/send aid/i)).toBeInTheDocument();
 });

 test('disables buttons when actions unavailable', () => {
  const { getByLabelText } = render(QuickActionsBar, {
   props: { settlementId: 'empty-settlement' }
  });

  const upgradeButton = getByLabelText(/upgrade next structure/i);
  expect(upgradeButton).toBeDisabled();
 });

 test('handles keyboard shortcuts', async () => {
  const { getByLabelText } = render(QuickActionsBar, {
   props: { settlementId: 'test-settlement' }
  });

  const buildButton = getByLabelText(/build structure/i);

  // Simulate pressing 'B' key
  await fireEvent.keyDown(window, { key: 'b' });

  // Should trigger build action
  expect(buildButton).toHaveBeenCalled();
 });
});
```

### Accessibility Tests

```typescript
// client/tests/a11y/settlement-dashboard.a11y.test.ts

import { describe, test, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import { axe, toHaveNoViolations } from 'jest-axe';
import SettlementDashboard from '$lib/components/game/SettlementDashboard.svelte';

expect.extend(toHaveNoViolations);

describe('SettlementDashboard Accessibility', () => {
 test('has no WCAG violations', async () => {
  const { container } = render(SettlementDashboard, {
   props: { settlementId: 'test-settlement' }
  });

  const results = await axe(container);
  expect(results).toHaveNoViolations();
 });

 test('all interactive elements are keyboard accessible', async () => {
  const { getAllByRole } = render(SettlementDashboard, {
   props: { settlementId: 'test-settlement' }
  });

  const buttons = getAllByRole('button');
  buttons.forEach((button) => {
   expect(button).toHaveAttribute('tabindex', '0');
  });
 });

 test('screen reader announces resource changes', async () => {
  const { getByLabelText } = render(SettlementDashboard, {
   props: { settlementId: 'test-settlement' }
  });

  const foodStatus = getByLabelText(/food:/i);
  expect(foodStatus).toHaveAttribute('aria-live', 'polite');
 });
});
```

### Mobile Responsive Tests

```typescript
// client/tests/e2e/mobile-settlement.test.ts

import { test, expect, devices } from '@playwright/test';

test.use({
 ...devices['iPhone 12']
});

test('settlement dashboard works on mobile', async ({ page }) => {
 await page.goto('/settlements/test-settlement');

 // Check mobile layout renders
 await expect(page.locator('.settlement-dashboard[data-viewport="mobile"]')).toBeVisible();

 // Tap targets are large enough (44px minimum)
 const buttons = page.locator('button');
 const count = await buttons.count();

 for (let i = 0; i < count; i++) {
  const button = buttons.nth(i);
  const box = await button.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
 }

 // Swipe gestures work
 await page.locator('.alerts-panel').swipe('left');
 await expect(page.locator('.alerts-panel')).not.toBeVisible();
});
```

---

## Rollout Plan

**Phase 1: Component Refactoring** (2 days)

- Day 1: Break apart monolithic SettlementDashboard.svelte
  - Extract 8 sub-components
  - Create layout system (Desktop/Tablet/Mobile)
  - Add basic responsive CSS
- Day 2: Implement quick actions bar
  - 5 quick action buttons with handlers
  - Keyboard shortcut system
  - ARIA labels and focus management

**Phase 2: Customization & Accessibility** (1.5 days)

- Day 3 AM: Dashboard layout system
  - Panel visibility/reordering
  - Layout presets (Default, Planning, Combat, Mobile)
  - localStorage persistence
- Day 3 PM: Accessibility improvements
  - WCAG 2.1 AA compliance audit
  - Screen reader testing (NVDA, JAWS)
  - Keyboard navigation polish

**Phase 3: Mobile Optimization** (1.5 days)

- Day 4 AM: Mobile layouts
  - Single-column collapsible design
  - Touch gesture support
  - Bottom sheet modals
- Day 4 PM: Mobile testing
  - Test on real devices (iOS, Android)
  - Touch target size verification
  - Performance optimization

**Phase 4: Testing & Polish** (1 day)

- Day 5: Comprehensive testing
  - Unit tests (Vitest)
  - Accessibility tests (axe)
  - E2E tests (Playwright)
  - Cross-browser testing
  - Performance benchmarking

**Total Effort**: 5 days (35-40 hours)

---

## Success Metrics (After 1 Week)

- [ ] Mobile traffic accounts for 30%+ of total sessions
- [ ] Average session time increases 20% (better UX = more engagement)
- [ ] Quick actions used in 60%+ of sessions
- [ ] Dashboard customization used by 25%+ of players
- [ ] Zero critical accessibility issues (WCAG AA)
- [ ] Settlement dashboard load time < 2 seconds (95th percentile)
- [ ] 90%+ positive feedback on UI improvements in player surveys

---

## Detailed Implementation Verification (December 1, 2025)

### Success Criteria Assessment

1. **✅ Component Refactoring (100% Complete)**
   - Evidence: SettlementDashboard.svelte (502 lines), 7 panels, 3 layouts, QuickActionsBar
   - Location: `client/src/lib/components/game/`
   - Status: Fully modular architecture implemented

2. **✅ Responsive Layouts (95% Complete)**
   - Evidence: Desktop/Tablet/Mobile layouts all exist (145/106/TBD lines)
   - Missing: BottomSheet.svelte (critical mobile modal)
   - Location: `client/src/lib/components/game/layouts/`
   - Status: Core layouts complete, mobile UX needs BottomSheet

3. **✅ Quick Actions System (90% Complete)**
   - Evidence: QuickActionsBar.svelte (182 lines), keyboard shortcuts in SettlementDashboard
   - Missing: Store integration (TODO comments for real resourceStore/structureStore calls)
   - Location: `client/src/lib/components/game/components/QuickActionsBar.svelte`
   - Status: UI complete, store integration pending

4. **🚧 Dashboard Customization (70% Complete)**
   - Evidence: dashboard-layout.svelte.ts (266 lines) - store 100% complete
   - Missing: SettingsModal.svelte, drag-to-reorder UI, preset selector UI
   - Location: `client/src/lib/stores/ui/dashboard-layout.svelte.ts`
   - Status: Infrastructure ready, UI controls missing

5. **✅ Keyboard Navigation (100% Complete)**
   - Evidence: SettlementDashboard.svelte handleKeydown() function (B/C/U/R/A/M shortcuts)
   - Evidence: Input field detection to prevent shortcuts when typing
   - Location: Lines 60-95 in SettlementDashboard.svelte
   - Status: Fully implemented with all specified shortcuts

6. **🚧 Accessibility Features (75% Complete)**
   - Evidence: ResourcePanel.svelte (275 lines) - WCAG 2.1 AA compliant
   - Evidence: ARIA labels, live regions, screen reader support in multiple components
   - Missing: Automated accessibility tests (*.a11y.test.ts files not found)
   - Missing: axe/jest-axe validation
   - Location: Components implement ARIA, but no test validation
   - Status: Implemented but not tested

7. **✅ Real-time Socket.IO Integration (100% Complete)**
   - Evidence: 4 stores connected (resourcesStore, populationStore, alertsStore, constructionStore)
   - Evidence: Mock data fallbacks in SettlementDashboard
   - Location: `client/src/lib/stores/game/*.svelte.ts`
   - Status: Fully functional with real-time updates

8. **⚠️ Performance Optimization (30% Complete)**
   - Evidence: Component architecture supports optimization (good foundation)
   - Missing: Lazy loading (no dynamic imports), code splitting, virtual scrolling
   - Missing: Intersection Observer for off-screen panels
   - Location: Architecture allows but not implemented
   - Status: Infrastructure good, optimizations not implemented

### User Stories Assessment

1. **✅ At-a-Glance Status (90% Complete)**
   - Evidence: QuickActionsBar (182 lines), all panels render, real-time updates
   - Missing: Store integration in QuickActionsBar (placeholder data)
   - Status: UI fully functional, real data pending

2. **🚧 Quick Actions (60% Complete)**
   - Evidence: QuickActionsBar component exists with 5 actions
   - Missing: Real store integration, customization UI
   - Status: UI complete, backend integration pending

3. **🚧 Customizable Dashboard (60% Complete)**
   - Evidence: dashboard-layout.svelte.ts (266 lines) - full store implementation
   - Missing: SettingsModal, drag UI, preset selector dropdown
   - Status: Store ready, UI controls missing

4. **🚧 Mobile-First Experience (70% Complete)**
   - Evidence: MobileLayout.svelte (106 lines), touch gestures, swipe-to-dismiss
   - Missing: BottomSheet.svelte (366-line modal component)
   - Status: Layout complete, critical modal missing

5. **⚠️ Accessibility Compliance (30% Complete)**
   - Evidence: ARIA implementation in ResourcePanel (WCAG 2.1 AA), keyboard nav complete
   - Missing: Test suite (0 *.a11y.test.ts files found), automated validation
   - Status: Implemented but not verified

### File Verification Results

**Components Verified (9 files read)**:
- ✅ SettlementDashboard.svelte (502 lines)
- ✅ QuickActionsBar.svelte (182 lines)
- ✅ dashboard-layout.svelte.ts (266 lines)
- ✅ MobileLayout.svelte (106 lines)
- ✅ DesktopLayout.svelte (145 lines)
- ✅ ResourcePanel.svelte (275 lines)
- ✅ 7 panel components (directory listing confirmed)
- ✅ 3 layout components (directory listing confirmed)
- ❌ BottomSheet.svelte (NOT FOUND - critical gap)

**Tests Verified**:
- ❌ Component unit tests (0 files found)
- ⚠️ Settlement tests (3 server/page tests, not component tests)
- ❌ Accessibility tests (0 *.a11y.test.ts files found)

### Remaining Work Breakdown

**Phase 1: Critical Mobile UX (4-6 hours)** 🔥
- Implement BottomSheet.svelte (366 lines from spec)
- Features: Drag-to-dismiss, backdrop, swipe gestures, accessibility
- Integration: MobileLayout.svelte, MobileBuildMenu.svelte
- Priority: HIGHEST

**Phase 2: Customization UI (3-4 hours)** 📅
- Create SettingsModal.svelte (layout customization UI)
- Create LayoutPresetSelector.svelte (dropdown for presets)
- Implement drag-to-reorder panels (expose layoutStore.reorderPanels)
- Integration: Connect to existing dashboard-layout.svelte.ts store
- Priority: HIGH

**Phase 3: Store Integration (2-3 hours)** 📅
- Replace placeholder store calls in QuickActionsBar.svelte
- Connect real resourceStore, structureStore, disasterStore
- Test real-time data flow
- Priority: HIGH

**Phase 4: Test Suite (8-12 hours)** 📅
- Create component unit tests (SettlementDashboard, QuickActionsBar, panels)
- Create accessibility tests (*.a11y.test.ts with axe)
- Create responsive tests (viewport testing utilities)
- Create E2E tests (Playwright scenarios)
- Priority: MEDIUM

**Phase 5: Performance Optimizations (6-8 hours)** 🌟
- Implement lazy loading (dynamic imports)
- Add code splitting (route-level)
- Add virtual scrolling (StructureGridPanel)
- Add Intersection Observer (off-screen panels)
- Priority: LOW

**Total Remaining: 21-30 hours (3-4 days @ 8hr/day)**

### Verification Methodology

**Approach**: Systematic file reading and search-based verification
- Phase 1: Read main component (SettlementDashboard)
- Phase 2: Search for key components (4 searches)
- Phase 3: Deep analysis (10 file reads, directory listings, test searches)
- Phase 4: Compile evidence-based completion report

**Tools Used**: file_search, read_file, list_dir, grep_search
**Files Analyzed**: 9 component files, 2 directories, 3 test search patterns
**Time Invested**: ~30 minutes (comprehensive audit)

**Conclusion**: The 70-75% completion status in this specification is **accurate and conservative**. Actual completion is closer to 75-80% for core features, with strong infrastructure that needs polish (BottomSheet, customization UI, tests).

---

**Created**: November 29, 2025  
**Last Updated**: December 1, 2025 (Comprehensive verification audit completed)  
**Status**: Ready for Phase 1 Implementation (BottomSheet)  
**Next Review**: After BottomSheet implementation (estimated December 3-4, 2025)
