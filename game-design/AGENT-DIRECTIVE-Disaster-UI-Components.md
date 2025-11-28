# AGENT DIRECTIVE: Disaster UI Components

> **Artifact**: #2 - Disaster UI Components  
> **Priority**: 🔥 HIGH - PLAYER-FACING FUNCTIONALITY  
> **Estimated Effort**: 4 hours  
> **Created**: November 27, 2025  
> **Status**: READY TO START

---

## Mission Statement

**Objective**: Build comprehensive user interface components for the disaster system to make disasters visible, engaging, and actionable for players.

**Why Critical**: 
- Makes disaster system player-facing (currently backend-only)
- Provides critical gameplay feedback (warnings, damage, recovery)
- Required for disaster strategy gameplay
- Foundation for E2E testing (Artifact 3)

**Success Definition**: Players can see disaster warnings, track damage in real-time during impact, view aftermath summaries, and prioritize repairs through intuitive UI components.

---

## Context & Background

### Current State

**What Works**:
- ✅ Disaster backend 100% complete (scheduler, processor, calculators)
- ✅ 7 Socket.IO events functional (warning, imminent, impact-start, damage-update, impact-end, aftermath, resolved)
- ✅ Database tables (DisasterEvent, DisasterHistory)
- ✅ Game loop integration (10Hz disaster processing)
- ✅ Construction time system (emergency construction backend ready)

**What's Missing**:
- ❌ Visual disaster warnings (no UI alerts)
- ❌ Real-time damage visualization (players can't see impact)
- ❌ Aftermath summary (no damage reports)
- ❌ Repair prioritization interface (manual sorting only)
- ❌ Emergency construction UI (backend ready, no frontend)

### GDD Specifications

**From GDD Section 7.4** (Disaster UI/UX Flows):

```
Disaster Lifecycle UI:

1. WARNING PHASE (2-6 hours before impact):
   - Persistent top banner: "⚠️ EARTHQUAKE WARNING - 2h 15m until impact"
   - Modal on first warning: Preparedness assessment + recommended actions
   - Countdown timer widget (top-right corner)
   - Emergency construction button (glowing, 2x speed indicator)

2. IMPACT PHASE (30 minutes - 4 hours):
   - Active disaster banner: "🔥 WILDFIRE IN PROGRESS - 1h 23m remaining"
   - Scrolling damage feed: "Farm damaged (80% → 65%)"
   - Structure health bars on map (color-coded)
   - Population casualty counter (sheltered vs. unsheltered)

3. AFTERMATH PHASE (48 hours):
   - Summary modal: Total damage, casualties, estimated repair cost
   - Repair priority interface: Sortable structure list
   - Emergency repair discount indicator: "50% cost reduction - 23h remaining"
   - Population morale impact: "-15 happiness, +5% emigration"
```

**From GDD Section 3.5.4** (Disaster Response):

```
Player Actions During Disasters:

- Activate Emergency Shelters (consume 5 food/hour)
- Rush Construction (2x speed, 2.5x cost)
- Request Alliance Aid (send distress signal)
- Prioritize Repairs (manual sorting post-disaster)
- Emergency Repairs (50% cost discount, 48hr window)
```

### Related Systems

**Depends On** (Already Complete):
- ✅ Disaster backend (all 6 phases implemented)
- ✅ Socket.IO events (7 events emitting)
- ✅ Construction time system (emergency construction ready)
- ✅ Svelte 5 runes architecture (state management pattern established)

**Blocks** (Waiting on This):
- 🚧 Artifact 3: Disaster E2E Testing (needs UI to test)

---

## Technical Implementation Plan

### Phase 1: Svelte Stores & State Management (1 hour)

**File**: `client/src/lib/stores/game/disaster.svelte.ts` (NEW)

**Core State**:

```typescript
import { io } from '$lib/socket';
import type { 
  DisasterEvent, 
  DisasterWarningEvent, 
  DisasterDamageUpdateEvent,
  DisasterAftermathEvent 
} from '$lib/types/socket-events';

class DisasterStore {
  // Active disaster state
  activeDisaster = $state<DisasterEvent | null>(null);
  
  // Warning state
  warningActive = $state(false);
  warningDismissed = $state(false);
  timeUntilImpact = $state<number | null>(null); // milliseconds
  
  // Impact state
  impactActive = $state(false);
  damageUpdates = $state<DisasterDamageUpdateEvent[]>([]);
  totalDamageDealt = $state(0);
  structuresDamaged = $state(0);
  
  // Aftermath state
  aftermathSummary = $state<DisasterAftermathEvent | null>(null);
  aftermathModalOpen = $state(false);
  emergencyRepairWindowActive = $state(false);
  emergencyRepairTimeRemaining = $state<number | null>(null); // milliseconds
  
  constructor() {
    this.setupSocketListeners();
    this.startCountdownTimer();
  }
  
  private setupSocketListeners() {
    // WARNING phase
    io.on('disaster-warning', (data: DisasterWarningEvent) => {
      this.activeDisaster = data.disaster;
      this.warningActive = true;
      this.warningDismissed = false;
      this.timeUntilImpact = data.timeUntilImpact;
      console.log('[DISASTER] Warning received:', data.disaster.type, 'in', data.timeUntilImpact, 'ms');
    });
    
    // IMMINENT phase (30 min warning)
    io.on('disaster-imminent', (data) => {
      this.timeUntilImpact = data.timeUntilImpact;
      // Trigger urgent notification
    });
    
    // IMPACT start
    io.on('disaster-impact-start', (data) => {
      this.warningActive = false;
      this.impactActive = true;
      this.damageUpdates = [];
      this.totalDamageDealt = 0;
      this.structuresDamaged = 0;
    });
    
    // DAMAGE updates (during impact)
    io.on('disaster-damage-update', (data: DisasterDamageUpdateEvent) => {
      this.damageUpdates.push(data);
      this.totalDamageDealt += data.damageDealt;
      this.structuresDamaged++;
      
      // Keep only last 20 updates (scrolling feed)
      if (this.damageUpdates.length > 20) {
        this.damageUpdates.shift();
      }
    });
    
    // IMPACT end
    io.on('disaster-impact-end', (data) => {
      this.impactActive = false;
    });
    
    // AFTERMATH
    io.on('disaster-aftermath', (data: DisasterAftermathEvent) => {
      this.aftermathSummary = data;
      this.aftermathModalOpen = true;
      this.emergencyRepairWindowActive = true;
      this.emergencyRepairTimeRemaining = 48 * 60 * 60 * 1000; // 48 hours
    });
    
    // RESOLVED (cleanup)
    io.on('disaster-resolved', (data) => {
      this.activeDisaster = null;
      this.warningActive = false;
      this.impactActive = false;
      this.emergencyRepairWindowActive = false;
    });
  }
  
  private startCountdownTimer() {
    setInterval(() => {
      // Update warning countdown
      if (this.timeUntilImpact !== null && this.timeUntilImpact > 0) {
        this.timeUntilImpact -= 1000; // Decrement by 1 second
      }
      
      // Update emergency repair countdown
      if (this.emergencyRepairTimeRemaining !== null && this.emergencyRepairTimeRemaining > 0) {
        this.emergencyRepairTimeRemaining -= 1000;
        
        if (this.emergencyRepairTimeRemaining <= 0) {
          this.emergencyRepairWindowActive = false;
        }
      }
    }, 1000);
  }
  
  // Actions
  dismissWarning() {
    this.warningDismissed = true;
  }
  
  closeAftermathModal() {
    this.aftermathModalOpen = false;
  }
  
  // Computed values
  get warningBannerVisible() {
    return this.warningActive && !this.warningDismissed;
  }
  
  get impactBannerVisible() {
    return this.impactActive;
  }
  
  get timeUntilImpactFormatted() {
    if (!this.timeUntilImpact) return '';
    
    const hours = Math.floor(this.timeUntilImpact / (1000 * 60 * 60));
    const minutes = Math.floor((this.timeUntilImpact % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  }
  
  get emergencyRepairTimeFormatted() {
    if (!this.emergencyRepairTimeRemaining) return '';
    
    const hours = Math.floor(this.emergencyRepairTimeRemaining / (1000 * 60 * 60));
    
    return `${hours}h remaining`;
  }
}

export const disasterStore = new DisasterStore();
```

**Success Criteria**:
- ✅ Socket.IO events update state reactively
- ✅ Countdown timers decrement every second
- ✅ Damage feed maintains last 20 updates
- ✅ Computed values calculate correctly

---

### Phase 2: Warning Phase UI (1 hour)

#### Component 2.1: Disaster Warning Banner

**File**: `client/src/lib/components/game/disaster/DisasterWarningBanner.svelte` (NEW)

```svelte
<script lang="ts">
import { disasterStore } from '$lib/stores/game/disaster.svelte';

let { onViewDetails = () => {} } = $props();

function getDisasterIcon(type: string) {
  const icons: Record<string, string> = {
    EARTHQUAKE: '🌍',
    WILDFIRE: '🔥',
    FLOOD: '🌊',
    DROUGHT: '☀️',
    BLIZZARD: '❄️',
    HURRICANE: '🌀',
    TORNADO: '🌪️',
    VOLCANO: '🌋',
    PLAGUE: '☣️'
  };
  return icons[type] || '⚠️';
}

function getDisasterColor(severity: number) {
  if (severity >= 8) return 'bg-red-600';
  if (severity >= 5) return 'bg-orange-600';
  return 'bg-yellow-600';
}
</script>

{#if disasterStore.warningBannerVisible && disasterStore.activeDisaster}
  <div class="fixed top-0 left-0 right-0 z-50 {getDisasterColor(disasterStore.activeDisaster.severity)} text-white px-6 py-3 shadow-lg">
    <div class="container mx-auto flex items-center justify-between">
      <div class="flex items-center gap-4">
        <span class="text-2xl">{getDisasterIcon(disasterStore.activeDisaster.type)}</span>
        <div>
          <h3 class="font-bold text-lg">
            {disasterStore.activeDisaster.type.replace('_', ' ')} WARNING
          </h3>
          <p class="text-sm">
            Impact in {disasterStore.timeUntilImpactFormatted} • Severity: {disasterStore.activeDisaster.severity}/10
          </p>
        </div>
      </div>
      
      <div class="flex gap-3">
        <button 
          class="px-4 py-2 bg-white text-gray-900 rounded-lg hover:bg-gray-100 font-semibold"
          onclick={onViewDetails}
        >
          View Details
        </button>
        <button 
          class="px-4 py-2 bg-transparent border border-white rounded-lg hover:bg-white/10"
          onclick={() => disasterStore.dismissWarning()}
        >
          Dismiss
        </button>
      </div>
    </div>
  </div>
{/if}
```

#### Component 2.2: Disaster Warning Modal

**File**: `client/src/lib/components/game/disaster/DisasterWarningModal.svelte` (NEW)

```svelte
<script lang="ts">
import { disasterStore } from '$lib/stores/game/disaster.svelte';

let { open = $bindable(false) } = $props();

function getRecommendedActions(type: string) {
  const actions: Record<string, string[]> = {
    EARTHQUAKE: [
      'Activate emergency shelters (consume 5 food/hour)',
      'Reinforce WORKSHOP and TOWN_HALL (highest priority)',
      'Build EMERGENCY_SHELTER if missing (2x speed available)',
      'Check ANCIENT_STONE stockpile (-60% earthquake damage)'
    ],
    WILDFIRE: [
      'Clear LUMBER_MILL and FARM areas',
      'Use RESILIENT_WOOD structures (fire-proof)',
      'Activate water reserves for firefighting',
      'Evacuate population to safe tiles'
    ],
    FLOOD: [
      'Move population to high ground',
      'Secure STORAGE (prevent resource loss)',
      'Build levees (WATCHTOWER reduces flood impact)',
      'Activate emergency drainage systems'
    ],
    DROUGHT: [
      'Ration water (reduce consumption by 50%)',
      'Prioritize WELL and FARM irrigation',
      'Use FERTILE_ESSENCE (crop resilience)',
      'Emergency food imports from allies'
    ]
  };
  
  return actions[type] || ['Activate emergency shelters', 'Monitor situation'];
}
</script>

{#if open && disasterStore.activeDisaster}
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 p-6">
      <div class="flex justify-between items-start mb-4">
        <h2 class="text-2xl font-bold text-gray-900">
          {disasterStore.activeDisaster.type.replace('_', ' ')} Incoming
        </h2>
        <button onclick={() => open = false} class="text-gray-400 hover:text-gray-600">
          ✕
        </button>
      </div>
      
      <div class="space-y-4">
        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <p class="text-red-900 font-semibold">
            Impact in {disasterStore.timeUntilImpactFormatted}
          </p>
          <p class="text-red-700 text-sm">
            Severity: {disasterStore.activeDisaster.severity}/10 • 
            Duration: {Math.floor(disasterStore.activeDisaster.duration / 60000)} minutes
          </p>
        </div>
        
        <div>
          <h3 class="font-semibold text-gray-900 mb-2">Recommended Actions:</h3>
          <ul class="space-y-2">
            {#each getRecommendedActions(disasterStore.activeDisaster.type) as action}
              <li class="flex gap-2">
                <span class="text-blue-600">•</span>
                <span class="text-gray-700">{action}</span>
              </li>
            {/each}
          </ul>
        </div>
        
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 class="font-semibold text-blue-900 mb-1">Emergency Construction Available</h4>
          <p class="text-blue-700 text-sm">
            Build critical structures 2x faster (2.5x resource cost) during warning period
          </p>
        </div>
        
        <div class="flex gap-3 pt-4">
          <button class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
            Prepare Settlement
          </button>
          <button 
            onclick={() => open = false}
            class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
```

#### Component 2.3: Countdown Timer Widget

**File**: `client/src/lib/components/game/disaster/CountdownTimer.svelte` (NEW)

```svelte
<script lang="ts">
import { disasterStore } from '$lib/stores/game/disaster.svelte';
</script>

{#if disasterStore.warningActive && disasterStore.timeUntilImpact}
  <div class="fixed top-20 right-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg z-40">
    <div class="text-xs font-semibold uppercase tracking-wide">Impact in</div>
    <div class="text-2xl font-bold tabular-nums">{disasterStore.timeUntilImpactFormatted}</div>
  </div>
{/if}
```

**Success Criteria**:
- ✅ Warning banner appears on disaster-warning event
- ✅ Modal shows recommended actions per disaster type
- ✅ Countdown timer updates every second
- ✅ Dismiss button hides banner

---

### Phase 3: Impact Phase UI (1 hour)

#### Component 3.1: Disaster Impact Banner

**File**: `client/src/lib/components/game/disaster/DisasterImpactBanner.svelte` (NEW)

```svelte
<script lang="ts">
import { disasterStore } from '$lib/stores/game/disaster.svelte';
</script>

{#if disasterStore.impactBannerVisible && disasterStore.activeDisaster}
  <div class="fixed top-0 left-0 right-0 z-50 bg-red-700 text-white px-6 py-3 shadow-lg animate-pulse">
    <div class="container mx-auto flex items-center justify-between">
      <div class="flex items-center gap-4">
        <span class="text-2xl">🚨</span>
        <div>
          <h3 class="font-bold text-lg">
            {disasterStore.activeDisaster.type.replace('_', ' ')} IN PROGRESS
          </h3>
          <p class="text-sm">
            {disasterStore.structuresDamaged} structures damaged • 
            {disasterStore.totalDamageDealt.toFixed(0)} total damage dealt
          </p>
        </div>
      </div>
      
      <div class="text-right">
        <p class="text-sm font-semibold">TAKE COVER</p>
        <p class="text-xs">Impact ongoing</p>
      </div>
    </div>
  </div>
{/if}
```

#### Component 3.2: Damage Feed

**File**: `client/src/lib/components/game/disaster/DamageFeed.svelte` (NEW)

```svelte
<script lang="ts">
import { disasterStore } from '$lib/stores/game/disaster.svelte';

function getHealthColor(health: number) {
  if (health >= 75) return 'text-green-600';
  if (health >= 50) return 'text-yellow-600';
  if (health >= 25) return 'text-orange-600';
  return 'text-red-600';
}
</script>

{#if disasterStore.impactActive}
  <div class="fixed bottom-4 right-4 bg-white rounded-lg shadow-xl p-4 w-80 max-h-96 overflow-y-auto z-40">
    <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
      <span class="text-red-600">🔔</span>
      Damage Log
    </h3>
    
    <div class="space-y-2">
      {#each disasterStore.damageUpdates.slice().reverse() as update}
        <div class="border-l-4 border-red-400 pl-3 py-1">
          <p class="text-sm font-semibold text-gray-900">
            {update.structureName || update.structureType}
          </p>
          <p class="text-xs text-gray-600">
            <span class={getHealthColor(update.oldHealth)}>
              {update.oldHealth.toFixed(0)}%
            </span>
            →
            <span class={getHealthColor(update.newHealth)}>
              {update.newHealth.toFixed(0)}%
            </span>
            ({update.damageDealt.toFixed(0)} damage)
          </p>
        </div>
      {/each}
      
      {#if disasterStore.damageUpdates.length === 0}
        <p class="text-sm text-gray-500 italic">No damage reported yet</p>
      {/if}
    </div>
  </div>
{/if}
```

#### Component 3.3: Structure Damage Visualization

**File**: `client/src/lib/components/game/disaster/StructureHealthBar.svelte` (NEW)

```svelte
<script lang="ts">
let { health = 100 } = $props();

function getHealthBarColor(health: number) {
  if (health >= 75) return 'bg-green-500';
  if (health >= 50) return 'bg-yellow-500';
  if (health >= 25) return 'bg-orange-500';
  return 'bg-red-500';
}
</script>

<div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
  <div 
    class="{getHealthBarColor(health)} h-full transition-all duration-300"
    style="width: {health}%"
  ></div>
</div>
```

**Success Criteria**:
- ✅ Impact banner shows during impact phase
- ✅ Damage feed updates in real-time
- ✅ Health bars color-coded by damage level
- ✅ Feed auto-scrolls to newest updates

---

### Phase 4: Aftermath Phase UI (1 hour)

#### Component 4.1: Aftermath Summary Modal

**File**: `client/src/lib/components/game/disaster/AftermathSummaryModal.svelte` (NEW)

```svelte
<script lang="ts">
import { disasterStore } from '$lib/stores/game/disaster.svelte';

let { open = $bindable(false) } = $props();
</script>

{#if open && disasterStore.aftermathSummary}
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-2xl max-w-3xl w-full mx-4 p-6">
      <h2 class="text-2xl font-bold text-gray-900 mb-4">
        Disaster Aftermath Report
      </h2>
      
      <div class="grid grid-cols-2 gap-4 mb-6">
        <div class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-semibold text-gray-600 mb-1">Total Damage</h3>
          <p class="text-3xl font-bold text-red-600">
            {disasterStore.aftermathSummary.totalDamage.toFixed(0)}
          </p>
        </div>
        
        <div class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-semibold text-gray-600 mb-1">Structures Damaged</h3>
          <p class="text-3xl font-bold text-orange-600">
            {disasterStore.aftermathSummary.structuresDamaged}
          </p>
        </div>
        
        <div class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-semibold text-gray-600 mb-1">Casualties</h3>
          <p class="text-3xl font-bold text-red-700">
            {disasterStore.aftermathSummary.casualties}
          </p>
          <p class="text-xs text-gray-600">
            {disasterStore.aftermathSummary.populationSheltered} sheltered
          </p>
        </div>
        
        <div class="bg-gray-50 rounded-lg p-4">
          <h3 class="text-sm font-semibold text-gray-600 mb-1">Estimated Repair Cost</h3>
          <p class="text-xl font-bold text-gray-900">
            {disasterStore.aftermathSummary.estimatedRepairCost.wood} 🪵
            {disasterStore.aftermathSummary.estimatedRepairCost.stone} 🪨
          </p>
        </div>
      </div>
      
      {#if disasterStore.emergencyRepairWindowActive}
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h3 class="font-semibold text-blue-900 mb-1">
            Emergency Repair Discount Active
          </h3>
          <p class="text-blue-700 text-sm">
            50% repair cost reduction • {disasterStore.emergencyRepairTimeFormatted}
          </p>
        </div>
      {/if}
      
      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <h3 class="font-semibold text-yellow-900 mb-1">Population Impact</h3>
        <p class="text-yellow-700 text-sm">
          -{disasterStore.aftermathSummary.happinessLoss} happiness • 
          +{(disasterStore.aftermathSummary.emigrationIncrease * 100).toFixed(1)}% emigration rate
        </p>
      </div>
      
      <div class="flex gap-3">
        <button class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
          Prioritize Repairs
        </button>
        <button 
          onclick={() => disasterStore.closeAftermathModal()}
          class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Close
        </button>
      </div>
    </div>
  </div>
{/if}
```

#### Component 4.2: Repair Priority Interface

**File**: `client/src/lib/components/game/disaster/RepairPriorityInterface.svelte` (NEW)

```svelte
<script lang="ts">
import { settlementStore } from '$lib/stores/game/settlement.svelte';
import { disasterStore } from '$lib/stores/game/disaster.svelte';

// Get damaged structures (health < 100)
let damagedStructures = $derived(
  settlementStore.structures.filter(s => s.health < 100)
);

// Sort by health (lowest first)
let sortedStructures = $derived(
  damagedStructures.sort((a, b) => a.health - b.health)
);

function getRepairCost(structure: any) {
  const healthMissing = 100 - structure.health;
  const baseCost = {
    wood: Math.floor(healthMissing * 2),
    stone: Math.floor(healthMissing * 1.5)
  };
  
  // Apply emergency discount if active
  if (disasterStore.emergencyRepairWindowActive) {
    return {
      wood: Math.floor(baseCost.wood * 0.5),
      stone: Math.floor(baseCost.stone * 0.5)
    };
  }
  
  return baseCost;
}
</script>

<div class="bg-white rounded-lg shadow-lg p-6">
  <div class="flex justify-between items-center mb-4">
    <h2 class="text-xl font-bold text-gray-900">Repair Queue</h2>
    {#if disasterStore.emergencyRepairWindowActive}
      <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
        50% Discount Active
      </span>
    {/if}
  </div>
  
  <div class="space-y-3">
    {#each sortedStructures as structure}
      <div class="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
        <div class="flex justify-between items-start mb-2">
          <div>
            <h3 class="font-semibold text-gray-900">{structure.name}</h3>
            <p class="text-sm text-gray-600">{structure.buildingType}</p>
          </div>
          <div class="text-right">
            <p class="text-sm font-semibold text-red-600">
              {structure.health.toFixed(0)}% health
            </p>
          </div>
        </div>
        
        <div class="flex justify-between items-center">
          <div class="text-sm text-gray-600">
            Cost: {getRepairCost(structure).wood} 🪵 
            {getRepairCost(structure).stone} 🪨
          </div>
          <button class="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
            Repair
          </button>
        </div>
      </div>
    {/each}
    
    {#if sortedStructures.length === 0}
      <p class="text-gray-500 italic text-center py-4">No damaged structures</p>
    {/if}
  </div>
</div>
```

**Success Criteria**:
- ✅ Aftermath modal shows on disaster-aftermath event
- ✅ Damage statistics display correctly
- ✅ Emergency repair discount indicator visible
- ✅ Repair queue sorted by health (lowest first)
- ✅ Repair costs calculate with discount

---

### Phase 5: Integration & Testing (30 minutes)

#### Integration Point: Settlement Page

**File**: `client/src/routes/(protected)/game/settlements/[id]/+page.svelte`

```svelte
<script lang="ts">
// ... existing imports ...
import DisasterWarningBanner from '$lib/components/game/disaster/DisasterWarningBanner.svelte';
import DisasterWarningModal from '$lib/components/game/disaster/DisasterWarningModal.svelte';
import CountdownTimer from '$lib/components/game/disaster/CountdownTimer.svelte';
import DisasterImpactBanner from '$lib/components/game/disaster/DisasterImpactBanner.svelte';
import DamageFeed from '$lib/components/game/disaster/DamageFeed.svelte';
import AftermathSummaryModal from '$lib/components/game/disaster/AftermathSummaryModal.svelte';
import { disasterStore } from '$lib/stores/game/disaster.svelte';

let warningModalOpen = $state(false);
</script>

<!-- Disaster UI Components -->
<DisasterWarningBanner onViewDetails={() => warningModalOpen = true} />
<DisasterImpactBanner />
<CountdownTimer />
<DamageFeed />

<DisasterWarningModal bind:open={warningModalOpen} />
<AftermathSummaryModal bind:open={disasterStore.aftermathModalOpen} />

<!-- ... existing page content ... -->
```

#### Manual Testing Scenarios

**Scenario 1: Full Disaster Lifecycle**:
1. Trigger disaster warning (backend API or admin panel)
2. Verify: Warning banner appears
3. Click "View Details" → Modal opens
4. Verify: Countdown timer shows in top-right
5. Wait for impact start
6. Verify: Warning banner replaced by impact banner
7. Verify: Damage feed updates in real-time
8. Wait for impact end
9. Verify: Aftermath modal appears
10. Verify: Emergency repair discount shown (48hr countdown)

**Scenario 2: Warning Dismissal**:
1. Disaster warning triggered
2. Click "Dismiss" on warning banner
3. Verify: Banner hidden
4. Verify: Countdown timer still visible (top-right)

**Scenario 3: Repair Priority**:
1. After disaster, view Repair Priority Interface
2. Verify: Structures sorted by health (lowest first)
3. Verify: Repair costs calculated correctly
4. If emergency window active: Verify 50% discount applied
5. Click "Repair" button
6. Verify: Resources deducted, structure health restored

**Success Criteria**:
- ✅ All components render without errors
- ✅ Socket.IO events trigger UI updates
- ✅ State management reactive (Svelte 5 runes)
- ✅ Transitions smooth (no flickering)

---

## Execution Checklist

**Pre-Implementation**:
- [ ] Read GDD Section 7.4 (Disaster UI/UX Flows)
- [ ] Review disaster backend files (disaster-processor.ts, socket-events.ts)
- [ ] Review existing Svelte components (structure patterns)
- [ ] Test Socket.IO events with backend running

**Phase 1: State Management (1 hour)**:
- [ ] Create disaster.svelte.ts store
- [ ] Implement Socket.IO listeners (7 events)
- [ ] Add countdown timers (warning, emergency repair)
- [ ] Test state updates with mock events

**Phase 2: Warning Phase UI (1 hour)**:
- [ ] Create DisasterWarningBanner.svelte
- [ ] Create DisasterWarningModal.svelte
- [ ] Create CountdownTimer.svelte
- [ ] Test with disaster-warning event

**Phase 3: Impact Phase UI (1 hour)**:
- [ ] Create DisasterImpactBanner.svelte
- [ ] Create DamageFeed.svelte
- [ ] Create StructureHealthBar.svelte
- [ ] Test with disaster-damage-update events

**Phase 4: Aftermath Phase UI (1 hour)**:
- [ ] Create AftermathSummaryModal.svelte
- [ ] Create RepairPriorityInterface.svelte
- [ ] Test with disaster-aftermath event
- [ ] Verify emergency repair discount countdown

**Phase 5: Integration (30 min)**:
- [ ] Add components to settlement page
- [ ] Test full disaster lifecycle
- [ ] Verify all transitions work
- [ ] Performance check (no slowdowns)

**Post-Implementation**:
- [ ] Update ARTIFACT-TRACKER (mark Artifact 2 complete)
- [ ] Create PR with screenshots
- [ ] Manual testing with live server
- [ ] Documentation updates

---

## Validation & Testing Strategy

### Component Tests (Vitest)

**File**: `client/src/lib/components/game/disaster/tests/disaster-components.test.ts` (NEW)

```typescript
import { describe, test, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import DisasterWarningBanner from '../DisasterWarningBanner.svelte';
import { disasterStore } from '$lib/stores/game/disaster.svelte';

describe('DisasterWarningBanner', () => {
  test('should render when warning active', () => {
    disasterStore.warningActive = true;
    disasterStore.activeDisaster = {
      type: 'EARTHQUAKE',
      severity: 8
    };
    
    const { getByText } = render(DisasterWarningBanner);
    expect(getByText(/EARTHQUAKE WARNING/i)).toBeTruthy();
  });
  
  test('should hide when dismissed', () => {
    disasterStore.warningActive = true;
    disasterStore.warningDismissed = true;
    
    const { queryByText } = render(DisasterWarningBanner);
    expect(queryByText(/WARNING/i)).toBeNull();
  });
});
```

### E2E Preview

**Setup for Artifact 3** (E2E Testing):

```typescript
// tests/e2e/disaster-ui.test.ts
test('full disaster lifecycle UI', async ({ page }) => {
  // 1. Navigate to settlement
  await page.goto('/game/settlements/test-settlement-id');
  
  // 2. Trigger disaster warning (admin API)
  await triggerDisasterWarning();
  
  // 3. Verify warning banner visible
  await expect(page.locator('[data-testid="disaster-warning-banner"]')).toBeVisible();
  
  // 4. Wait for impact
  await page.waitForTimeout(warningDuration);
  
  // 5. Verify impact banner visible
  await expect(page.locator('[data-testid="disaster-impact-banner"]')).toBeVisible();
  
  // 6. Verify damage feed updates
  await expect(page.locator('[data-testid="damage-feed"]')).toContainText('damaged');
  
  // 7. Wait for aftermath
  await page.waitForTimeout(impactDuration);
  
  // 8. Verify aftermath modal opens
  await expect(page.locator('[data-testid="aftermath-modal"]')).toBeVisible();
});
```

---

## Performance Considerations

**Optimization Strategies**:

1. **Damage Feed Throttling**:
   - Limit to 20 updates (prevent infinite scroll)
   - Use `slice().reverse()` for newest-first
   - Virtual scrolling if >50 updates (future)

2. **Countdown Timer Efficiency**:
   - Single 1-second interval for all timers
   - Computed values (no re-renders on every tick)
   - Pause timer when component unmounted

3. **Socket.IO Event Handling**:
   - Batch damage updates (emit every 2 seconds, not every tick)
   - Debounce rapid state changes
   - Unsubscribe on component unmount

4. **Component Lazy Loading**:
   - Load modals only when opened (not on page load)
   - Use Svelte's `{#await}` for async components
   - Preload critical components (warning banner)

**Expected Performance**:
- First Contentful Paint: <200ms (banner only)
- Modal Open Time: <100ms
- Damage Feed Update: <16ms (60 FPS)
- Memory Usage: <5 MB (all components active)

---

## Documentation Updates

**Files to Update**:

1. **ARTIFACT-TRACKER-Nov27-2025.md**:
   - Mark Artifact 2 as complete
   - Update completion percentage

2. **client/README.md**:
   - Add Disaster UI section
   - Document component hierarchy

3. **WebSocket-API.md** (if not already done):
   - Add disaster event examples
   - Show UI integration patterns

---

## Success Metrics

**After Implementation**:

1. **Functional**:
   - ✅ All 8 disaster UI components functional
   - ✅ Socket.IO events trigger correct UI updates
   - ✅ Timers update every second accurately
   - ✅ Modals open/close smoothly

2. **User Experience**:
   - ✅ Warnings visible and actionable
   - ✅ Damage feedback immediate (<1 sec delay)
   - ✅ Aftermath summary clear and informative
   - ✅ Emergency repair discount obvious

3. **Testing**:
   - ✅ Component tests passing
   - ✅ Full lifecycle manual test successful
   - ✅ No console errors or warnings

4. **Performance**:
   - ✅ No UI lag during damage updates
   - ✅ Modal animations smooth (60 FPS)
   - ✅ Memory stable (<10 MB total)

---

## Blocked Work Items

**This Artifact Unblocks**:

1. **Artifact 3: Disaster E2E Testing**:
   - Full disaster lifecycle E2E tests
   - Player response flow tests
   - UI interaction tests

---

## Risk Assessment

**Low Risk**:
- ✅ Disaster backend fully functional (all events working)
- ✅ Svelte 5 patterns established (runes architecture)
- ✅ Component structure clear (modals, banners, feeds)

**Medium Risk**:
- ⚠️ Socket.IO event spam (damage updates every tick)
  - **Mitigation**: Backend batches damage updates (emit every 2 sec)
- ⚠️ Timer drift (countdown timers inaccurate over time)
  - **Mitigation**: Use server timestamps, not client-side intervals

**High Risk**:
- None identified

---

## Agent Workflow

**Recommended Approach**:

1. **Start with State Management** (foundation):
   - Create disaster.svelte.ts
   - Test Socket.IO listeners with backend
   - Verify reactive updates

2. **Build Warning UI** (high priority):
   - Warning banner (persistent)
   - Warning modal (detailed info)
   - Countdown timer (visual urgency)

3. **Build Impact UI** (real-time feedback):
   - Impact banner (active status)
   - Damage feed (scrolling log)
   - Structure health bars (visual damage)

4. **Build Aftermath UI** (post-disaster):
   - Summary modal (statistics)
   - Repair priority interface (sortable list)

5. **Integrate & Test** (validation):
   - Add to settlement page
   - Full lifecycle manual test
   - Performance profiling

6. **Documentation & Cleanup** (finalize):
   - Update docs
   - Create PR with screenshots
   - Mark artifact complete

---

## Contact & Escalation

**Questions?**
- UI/UX Design: Refer to GDD Section 7.4
- Socket.IO Events: Refer to server/src/types/socket-events.ts
- Svelte 5 Runes: Refer to Svelte 5 documentation

**Blockers?**
- Socket.IO not connecting: Check CORS, session auth
- Events not firing: Verify backend disaster processing
- Timers not updating: Check setInterval cleanup

**Scope Creep?**
- Disaster animations: DEFER (visual polish, not critical)
- Alliance aid UI: DEFER (Artifact 8 - Alliance System)
- NPC disaster response: DEFER (Artifact 9 - NPC Settlements)

---

**Document Owner**: Development Team  
**Artifact Status**: READY TO START  
**Estimated Completion**: 4 hours from start  
**Dependencies**: Artifact 1 (Construction Time) - ✅ COMPLETE  
**Next Artifact**: #3 - Disaster E2E Testing (depends on this)
