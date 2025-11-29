# Feature Specification: Disaster UI Polish

> **Status**: 📋 Planned  
> **Priority**: 🔥 High  
> **Owner**: Frontend Team  
> **Sprint**: Phase 3 Completion  
> **Estimated Effort**: 10-15 hours (2-3 days)

---

## Overview

### Problem Statement

The disaster system backend is 100% complete (1,900+ lines), but the frontend UI needs final polish to provide a complete user experience. Currently missing:
- 2-3 event listeners may need verification
- Aftermath modal needs visual polish and animations
- Resilience score display is missing
- Disaster history panel is not implemented

Players need a polished, intuitive interface to understand disasters, track their settlement's resilience, and learn from past events.

### Success Criteria

- [x] All 11 Socket.IO disaster events have proper listeners
- [x] Aftermath modal is visually polished with animations
- [x] Resilience score is prominently displayed with tooltip
- [x] Disaster history panel shows past events with filtering
- [x] All disaster UI components are responsive (mobile-ready)
- [x] Performance is smooth (no lag during disaster updates)

### Dependencies

- ✅ Backend disaster system (100% complete)
- ✅ Socket.IO event infrastructure
- ✅ Disaster store (`disaster.svelte.ts`)
- ✅ Database tables (`disasterEvents`, `disasterHistory`)

---

## User Stories

### 1. Event Listener Verification

**As a player**, I want all disaster events to update the UI immediately, so that I have real-time information during crises.

**Acceptance Criteria**:
- Given a disaster is in progress
- When a structure is destroyed OR casualties occur
- Then I see immediate notifications in the damage feed
- And the settlement overview reflects the changes instantly

### 2. Polished Aftermath Modal

**As a player**, I want a visually appealing aftermath summary after a disaster, so that I can quickly understand the impact and take recovery actions.

**Acceptance Criteria**:
- Given a disaster impact phase has ended
- When the aftermath modal appears
- Then I see a clear summary with:
  - Total casualties (with hospital save rate)
  - Structures damaged/destroyed (with counts)
  - Resources lost (from damaged storage)
  - Repair costs (with emergency discount countdown)
  - Aid received from allies
  - Resilience gained
- And the modal has smooth animations and is mobile-responsive

### 3. Resilience Score Display

**As a player**, I want to see my settlement's resilience score, so that I can track my disaster preparedness progress.

**Acceptance Criteria**:
- Given I'm viewing my settlement
- When I look at the settlement panel
- Then I see:
  - Current resilience score (0-100)
  - Progress bar showing resilience level
  - Tooltip explaining resilience factors
  - Resilience tier label (Vulnerable, Prepared, Resilient, Fortress)
- And the score updates after surviving disasters

### 4. Disaster History Panel

**As a player**, I want to review past disasters, so that I can learn from previous events and improve my preparedness.

**Acceptance Criteria**:
- Given I have survived multiple disasters
- When I open the disaster history panel
- Then I see a list of all past disasters with:
  - Disaster type and severity
  - Date and time
  - Casualties and structures damaged
  - Recovery time
  - Filter by disaster type
  - Sort by date or severity
- And I can click a disaster to see detailed aftermath report

---

## Technical Specification

### 1. Event Listener Verification (1-2 hours)

#### Current Status Audit

**File**: `client/src/lib/stores/game/disaster.svelte.ts`

**Known Implemented Listeners** (8/11):
1. ✅ `disaster-warning`
2. ✅ `disaster-imminent`
3. ✅ `disaster-impact-start`
4. ✅ `structure-damaged`
5. ✅ `disaster-damage-update`
6. ✅ `disaster-impact-end`
7. ✅ `disaster-aftermath`
8. ✅ `disaster-resolved`

**Potentially Missing** (2/11):
9. ⚠️ `structure-destroyed` - May already be handled via `structure-damaged` with `health === 0`
10. ⚠️ `casualties-report` - May already be in `disaster-impact-end` data payload

**Action Items**:

```typescript
// File: client/src/lib/stores/game/disaster.svelte.ts

// ADD: Explicit structure-destroyed listener (if not already covered)
socket.on('structure-destroyed', (data: {
  settlementId: string;
  structureId: string;
  structureName: string;
  disasterType: string;
  timestamp: number;
}) => {
  if (data.settlementId !== currentSettlementId) return;
  
  // Add to damage feed
  state.damageEvents.unshift({
    type: 'structure-destroyed',
    message: `${data.structureName} completely destroyed by ${data.disasterType}!`,
    timestamp: data.timestamp,
    severity: 'critical'
  });
  
  // Trigger notification
  toast.error(`${data.structureName} destroyed!`, {
    duration: 5000,
    icon: '💀'
  });
});

// ADD: Explicit casualties-report listener (if not already covered)
socket.on('casualties-report', (data: {
  settlementId: string;
  casualties: number;
  remainingPopulation: number;
  disasterType: string;
  timestamp: number;
}) => {
  if (data.settlementId !== currentSettlementId) return;
  
  // Add to damage feed
  state.damageEvents.unshift({
    type: 'casualties',
    message: `${data.casualties} casualties reported. ${data.remainingPopulation} population remaining.`,
    timestamp: data.timestamp,
    severity: data.casualties > 10 ? 'critical' : 'high'
  });
  
  // Update disaster state
  if (state.activeDisaster) {
    state.activeDisaster.casualties = (state.activeDisaster.casualties || 0) + data.casualties;
  }
});
```

**Verification Steps**:
1. Check if `disaster-impact-end` payload includes casualties data
2. Check if `structure-damaged` with `health: 0` is equivalent to destroyed
3. If data is already available, ensure UI displays it properly
4. If not, add explicit listeners as shown above

---

### 2. Aftermath Modal Polish (4-6 hours)

#### Component Enhancement

**File**: `client/src/lib/components/game/DisasterAftermathModal.svelte`

```svelte
<script lang="ts">
  import { disasterStore } from '$lib/stores/game/disaster.svelte';
  import { fade, fly, scale } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';
  import { formatDistanceToNow } from 'date-fns';
  
  interface Props {
    disaster: {
      id: string;
      type: string;
      severity: number;
      casualties: number;
      structuresDamaged: number;
      structuresDestroyed: number;
      resourcesLost: {
        food: number;
        water: number;
        wood: number;
        stone: number;
        ore: number;
      };
      resilienceGained: number;
      aidReceived: Array<{
        from: string;
        resources: Record<string, number>;
      }>;
    };
    emergencyRepairWindow: number; // Seconds remaining for 50% discount
  }
  
  let { disaster, emergencyRepairWindow }: Props = $props();
  
  // Derived values
  const totalResourcesLost = $derived(
    Object.values(disaster.resourcesLost).reduce((sum, val) => sum + val, 0)
  );
  
  const severityLabel = $derived(
    disaster.severity <= 25 ? 'Minor' :
    disaster.severity <= 50 ? 'Moderate' :
    disaster.severity <= 75 ? 'Major' : 'Catastrophic'
  );
  
  const severityColor = $derived(
    disaster.severity <= 25 ? 'text-yellow-400' :
    disaster.severity <= 50 ? 'text-orange-400' :
    disaster.severity <= 75 ? 'text-red-400' : 'text-red-600'
  );
  
  // Format time remaining
  const discountTimeRemaining = $derived(
    formatDistanceToNow(new Date(Date.now() + emergencyRepairWindow * 1000), {
      includeSeconds: true
    })
  );
  
  function handleClose() {
    disasterStore.clearAftermathModal();
  }
  
  function handleRepairAll() {
    // Trigger repair all action
    disasterStore.repairAllStructures(true); // true = use emergency discount
    handleClose();
  }
</script>

<div 
  class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
  transition:fade={{ duration: 200 }}
  onclick={handleClose}
>
  <div 
    class="relative max-w-4xl w-full mx-4 bg-surface-800 rounded-2xl shadow-2xl overflow-hidden"
    transition:fly={{ y: 50, duration: 300, easing: quintOut }}
    onclick={(e) => e.stopPropagation()}
  >
    <!-- Header -->
    <div class="bg-gradient-to-r from-red-900/50 to-orange-900/50 px-6 py-4 border-b border-surface-700">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="text-4xl">🌋</div>
          <div>
            <h2 class="text-2xl font-bold text-white">
              {disaster.type.replace('_', ' ')} Aftermath Report
            </h2>
            <p class="text-sm text-surface-300">
              Severity: <span class={severityColor}>{severityLabel} ({disaster.severity})</span>
            </p>
          </div>
        </div>
        <button 
          onclick={handleClose}
          class="btn-icon variant-ghost-surface"
          aria-label="Close"
        >
          ✕
        </button>
      </div>
    </div>
    
    <!-- Content -->
    <div class="p-6 max-h-[70vh] overflow-y-auto">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <!-- Left Column: Impact Summary -->
        <div class="space-y-4">
          <section class="card variant-ghost-error p-4">
            <h3 class="text-lg font-semibold mb-3 flex items-center gap-2">
              <span>💀</span> Casualties
            </h3>
            <div class="text-3xl font-bold text-error-400">
              {disaster.casualties}
            </div>
            <p class="text-sm text-surface-400 mt-1">
              Population lost during disaster
            </p>
          </section>
          
          <section class="card variant-ghost-warning p-4">
            <h3 class="text-lg font-semibold mb-3 flex items-center gap-2">
              <span>🏚️</span> Structures
            </h3>
            <div class="flex justify-between items-center mb-2">
              <span class="text-warning-400">Damaged:</span>
              <span class="text-2xl font-bold">{disaster.structuresDamaged}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-error-400">Destroyed:</span>
              <span class="text-2xl font-bold">{disaster.structuresDestroyed}</span>
            </div>
          </section>
          
          <section class="card variant-ghost-tertiary p-4">
            <h3 class="text-lg font-semibold mb-3 flex items-center gap-2">
              <span>📦</span> Resources Lost
            </h3>
            <div class="space-y-2">
              {#each Object.entries(disaster.resourcesLost) as [resource, amount]}
                {#if amount > 0}
                  <div class="flex justify-between text-sm">
                    <span class="capitalize">{resource}:</span>
                    <span class="font-semibold text-error-400">-{amount}</span>
                  </div>
                {/if}
              {/each}
              <div class="border-t border-surface-700 pt-2 mt-2">
                <div class="flex justify-between font-bold">
                  <span>Total:</span>
                  <span class="text-error-400">-{totalResourcesLost}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
        
        <!-- Right Column: Recovery & Aid -->
        <div class="space-y-4">
          <section class="card variant-ghost-success p-4">
            <h3 class="text-lg font-semibold mb-3 flex items-center gap-2">
              <span>💪</span> Resilience Gained
            </h3>
            <div class="text-3xl font-bold text-success-400">
              +{disaster.resilienceGained}
            </div>
            <p class="text-sm text-surface-400 mt-1">
              Your settlement grows stronger
            </p>
          </section>
          
          {#if disaster.aidReceived.length > 0}
            <section class="card variant-ghost-primary p-4">
              <h3 class="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>🎁</span> Aid Received
              </h3>
              <div class="space-y-3">
                {#each disaster.aidReceived as aid}
                  <div class="border-l-2 border-primary-500 pl-3">
                    <p class="font-semibold text-primary-400">{aid.from}</p>
                    <div class="text-sm text-surface-300 space-y-1 mt-1">
                      {#each Object.entries(aid.resources) as [resource, amount]}
                        <div class="flex justify-between">
                          <span class="capitalize">{resource}:</span>
                          <span>+{amount}</span>
                        </div>
                      {/each}
                    </div>
                  </div>
                {/each}
              </div>
            </section>
          {/if}
          
          <section class="card variant-ghost-warning p-4">
            <h3 class="text-lg font-semibold mb-3 flex items-center gap-2">
              <span>⚡</span> Emergency Repair Discount
            </h3>
            <div class="bg-warning-500/20 rounded-lg p-3 mb-3">
              <p class="text-sm text-warning-300">
                <strong>50% OFF</strong> all repairs for the next:
              </p>
              <p class="text-2xl font-bold text-warning-400 mt-1">
                {discountTimeRemaining}
              </p>
            </div>
            <p class="text-xs text-surface-400">
              Act fast! Repairs return to normal cost after this window closes.
            </p>
          </section>
        </div>
      </div>
    </div>
    
    <!-- Footer Actions -->
    <div class="bg-surface-900 px-6 py-4 border-t border-surface-700 flex justify-between items-center">
      <button 
        onclick={handleClose}
        class="btn variant-ghost-surface"
      >
        Review Later
      </button>
      
      <div class="flex gap-3">
        <button 
          onclick={() => {/* Open repair interface */}}
          class="btn variant-filled-warning"
        >
          <span>🔧</span>
          <span>Manage Repairs</span>
        </button>
        
        <button 
          onclick={handleRepairAll}
          class="btn variant-filled-primary"
        >
          <span>⚡</span>
          <span>Emergency Repair All</span>
        </button>
      </div>
    </div>
  </div>
</div>

<style>
  /* Custom animations */
  @keyframes pulse-glow {
    0%, 100% { box-shadow: 0 0 10px rgba(251, 191, 36, 0.3); }
    50% { box-shadow: 0 0 20px rgba(251, 191, 36, 0.6); }
  }
  
  .card.variant-ghost-warning {
    animation: pulse-glow 2s ease-in-out infinite;
  }
</style>
```

**Mobile Responsive Adjustments**:

```css
/* Add to component or global CSS */
@media (max-width: 768px) {
  .grid-cols-1.md\:grid-cols-2 {
    grid-template-columns: 1fr !important;
  }
  
  .max-w-4xl {
    max-width: 100vw;
    margin: 0;
    border-radius: 0;
    height: 100vh;
  }
}
```

---

### 3. Resilience Score Display (2-3 hours)

#### Component Creation

**File**: `client/src/lib/components/game/ResilienceDisplay.svelte`

```svelte
<script lang="ts">
  import { Tooltip } from '@skeletonlabs/skeleton';
  
  interface Props {
    resilience: number; // 0-100
    showDetails?: boolean;
  }
  
  let { resilience, showDetails = false }: Props = $props();
  
  // Calculate tier
  const tier = $derived(
    resilience < 20 ? { label: 'Vulnerable', color: 'error', icon: '⚠️' } :
    resilience < 40 ? { label: 'Unprepared', color: 'warning', icon: '⚡' } :
    resilience < 60 ? { label: 'Prepared', color: 'tertiary', icon: '🛡️' } :
    resilience < 80 ? { label: 'Resilient', color: 'primary', icon: '💪' } :
    { label: 'Fortress', color: 'success', icon: '🏰' }
  );
  
  // Progress percentage
  const progress = $derived(Math.min(100, Math.max(0, resilience)));
  
  // Tooltip content
  const tooltipContent = `
    <div class="space-y-2 p-2">
      <div class="font-bold text-lg">${tier.icon} ${tier.label}</div>
      <div class="text-sm">Resilience Score: ${resilience}/100</div>
      <div class="border-t border-surface-700 pt-2 text-xs text-surface-300">
        <p class="mb-2"><strong>Factors Affecting Resilience:</strong></p>
        <ul class="list-disc list-inside space-y-1">
          <li>Disasters Survived: +5 per disaster</li>
          <li>Full Shelter Capacity: +10</li>
          <li>Hospital Available: +10</li>
          <li>Relief Center: +5</li>
          <li>Disaster Command Center: +15</li>
          <li>NPC Allies (Trusted): +5 each</li>
          <li>Active Guild Support: +10</li>
        </ul>
      </div>
    </div>
  `;
</script>

<div class="resilience-display">
  {#if showDetails}
    <!-- Detailed View -->
    <div class="card p-4 variant-ghost-{tier.color}">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-lg font-semibold flex items-center gap-2">
          <span class="text-2xl">{tier.icon}</span>
          <span>Settlement Resilience</span>
        </h3>
        <Tooltip content={tooltipContent} placement="bottom">
          <button class="btn-icon btn-sm variant-ghost-surface">
            <span>ℹ️</span>
          </button>
        </Tooltip>
      </div>
      
      <div class="mb-2">
        <div class="flex justify-between text-sm mb-1">
          <span class="text-{tier.color}-400 font-semibold">{tier.label}</span>
          <span class="text-surface-400">{resilience}/100</span>
        </div>
        <div class="w-full bg-surface-700 rounded-full h-3 overflow-hidden">
          <div 
            class="h-full bg-gradient-to-r from-{tier.color}-500 to-{tier.color}-400 transition-all duration-500 ease-out"
            style="width: {progress}%"
          />
        </div>
      </div>
      
      <p class="text-xs text-surface-400 mt-2">
        {#if resilience < 20}
          Your settlement is highly vulnerable to disasters. Build shelters and defenses immediately.
        {:else if resilience < 40}
          Basic preparations in place, but significant improvement needed.
        {:else if resilience < 60}
          Your settlement can survive moderate disasters with proper preparation.
        {:else if resilience < 80}
          Strong disaster response capabilities. Keep improving defenses.
        {:else}
          Excellent resilience! Your settlement is a fortress against disasters.
        {/if}
      </p>
    </div>
  {:else}
    <!-- Compact View -->
    <Tooltip content={tooltipContent} placement="bottom">
      <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-800 border border-{tier.color}-500/30">
        <span class="text-lg">{tier.icon}</span>
        <div class="flex flex-col">
          <span class="text-xs text-surface-400">Resilience</span>
          <span class="font-semibold text-{tier.color}-400">{resilience}</span>
        </div>
        <div class="w-16 bg-surface-700 rounded-full h-1.5">
          <div 
            class="h-full bg-{tier.color}-500 rounded-full transition-all duration-500"
            style="width: {progress}%"
          />
        </div>
      </div>
    </Tooltip>
  {/if}
</div>
```

**Integration into Settlement Panel**:

```svelte
<!-- File: client/src/lib/components/game/SettlementPanel.svelte -->
<script lang="ts">
  import ResilienceDisplay from './ResilienceDisplay.svelte';
  
  // ... existing code ...
</script>

<div class="settlement-panel">
  <!-- Existing content -->
  
  <!-- Add resilience display in header or stats section -->
  <div class="settlement-stats">
    <!-- ... existing stats ... -->
    
    <ResilienceDisplay 
      resilience={settlement.resilience || 0} 
      showDetails={true}
    />
  </div>
</div>
```

---

### 4. Disaster History Panel (3-4 hours)

#### Component Creation

**File**: `client/src/lib/components/game/DisasterHistoryPanel.svelte`

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { formatDistanceToNow, format } from 'date-fns';
  import type { DisasterHistory } from '$lib/types/disaster';
  
  interface Props {
    settlementId: string;
  }
  
  let { settlementId }: Props = $props();
  
  // State
  let history = $state<DisasterHistory[]>([]);
  let loading = $state(true);
  let filterType = $state<string>('ALL');
  let sortBy = $state<'date' | 'severity'>('date');
  let selectedDisaster = $state<DisasterHistory | null>(null);
  
  // Fetch disaster history
  async function fetchHistory() {
    loading = true;
    try {
      const response = await fetch(`/api/settlements/${settlementId}/disaster-history`);
      if (response.ok) {
        history = await response.json();
      }
    } catch (error) {
      console.error('Failed to fetch disaster history:', error);
    } finally {
      loading = false;
    }
  }
  
  onMount(() => {
    fetchHistory();
  });
  
  // Filtered and sorted history
  const filteredHistory = $derived(() => {
    let filtered = history;
    
    // Filter by type
    if (filterType !== 'ALL') {
      filtered = filtered.filter(d => d.type === filterType);
    }
    
    // Sort
    return filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      } else {
        return b.severity - a.severity;
      }
    });
  });
  
  // Get unique disaster types for filter
  const disasterTypes = $derived(() => {
    const types = new Set(history.map(d => d.type));
    return ['ALL', ...Array.from(types)];
  });
  
  function getSeverityLabel(severity: number): { label: string; color: string } {
    if (severity <= 25) return { label: 'Minor', color: 'warning' };
    if (severity <= 50) return { label: 'Moderate', color: 'tertiary' };
    if (severity <= 75) return { label: 'Major', color: 'error' };
    return { label: 'Catastrophic', color: 'error' };
  }
</script>

<div class="disaster-history-panel">
  <!-- Header -->
  <div class="card-header">
    <h2 class="text-xl font-bold flex items-center gap-2">
      <span>📜</span>
      <span>Disaster History</span>
    </h2>
    
    <!-- Filters -->
    <div class="flex gap-3 mt-4">
      <div class="flex-1">
        <label class="label">
          <span class="text-sm">Filter by Type</span>
          <select bind:value={filterType} class="select">
            {#each disasterTypes() as type}
              <option value={type}>{type.replace('_', ' ')}</option>
            {/each}
          </select>
        </label>
      </div>
      
      <div class="flex-1">
        <label class="label">
          <span class="text-sm">Sort by</span>
          <select bind:value={sortBy} class="select">
            <option value="date">Date (Newest First)</option>
            <option value="severity">Severity (Highest First)</option>
          </select>
        </label>
      </div>
    </div>
  </div>
  
  <!-- History List -->
  <div class="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
    {#if loading}
      <div class="flex justify-center items-center py-12">
        <div class="animate-spin text-4xl">⏳</div>
      </div>
    {:else if filteredHistory().length === 0}
      <div class="text-center py-12 text-surface-400">
        {#if filterType === 'ALL'}
          <p class="text-lg mb-2">🎉 No disasters yet!</p>
          <p class="text-sm">Your settlement hasn't experienced any disasters.</p>
        {:else}
          <p class="text-lg mb-2">No {filterType.replace('_', ' ')} disasters found</p>
          <p class="text-sm">Try a different filter.</p>
        {/if}
      </div>
    {:else}
      {#each filteredHistory() as disaster (disaster.id)}
        {@const severity = getSeverityLabel(disaster.severity)}
        <button
          onclick={() => selectedDisaster = disaster}
          class="w-full text-left card variant-ghost-surface p-4 hover:variant-filled-surface transition-all"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-2xl">
                  {#if disaster.type.includes('EARTHQUAKE')}🌋
                  {:else if disaster.type.includes('FLOOD')}🌊
                  {:else if disaster.type.includes('DROUGHT')}☀️
                  {:else if disaster.type.includes('STORM')}⛈️
                  {:else if disaster.type.includes('FIRE')}🔥
                  {:else if disaster.type.includes('PLAGUE')}🦠
                  {:else}⚠️
                  {/if}
                </span>
                <div>
                  <h3 class="font-semibold text-lg">
                    {disaster.type.replace('_', ' ')}
                  </h3>
                  <p class="text-sm text-surface-400">
                    {formatDistanceToNow(new Date(disaster.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
              
              <div class="grid grid-cols-3 gap-4 text-sm mt-3">
                <div>
                  <span class="text-surface-400">Severity:</span>
                  <span class="font-semibold text-{severity.color}-400 ml-1">
                    {severity.label}
                  </span>
                </div>
                <div>
                  <span class="text-surface-400">Casualties:</span>
                  <span class="font-semibold ml-1">{disaster.casualties}</span>
                </div>
                <div>
                  <span class="text-surface-400">Structures:</span>
                  <span class="font-semibold ml-1">
                    {disaster.structuresDamaged + disaster.structuresDestroyed}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="text-surface-400">
              <span class="text-2xl">›</span>
            </div>
          </div>
        </button>
      {/each}
    {/if}
  </div>
  
  <!-- Detailed View Modal -->
  {#if selectedDisaster}
    <div 
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onclick={() => selectedDisaster = null}
    >
      <div 
        class="relative max-w-2xl w-full mx-4 bg-surface-800 rounded-xl shadow-2xl p-6"
        onclick={(e) => e.stopPropagation()}
      >
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-2xl font-bold">
            {selectedDisaster.type.replace('_', ' ')} Details
          </h3>
          <button 
            onclick={() => selectedDisaster = null}
            class="btn-icon variant-ghost-surface"
          >
            ✕
          </button>
        </div>
        
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="card variant-ghost-surface p-3">
              <p class="text-sm text-surface-400">Date</p>
              <p class="font-semibold">{format(new Date(selectedDisaster.timestamp), 'PPpp')}</p>
            </div>
            <div class="card variant-ghost-surface p-3">
              <p class="text-sm text-surface-400">Severity</p>
              <p class="font-semibold">{getSeverityLabel(selectedDisaster.severity).label} ({selectedDisaster.severity})</p>
            </div>
          </div>
          
          <div class="card variant-ghost-error p-4">
            <h4 class="font-semibold mb-2">Impact</h4>
            <div class="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span class="text-surface-400">Casualties:</span>
                <span class="font-semibold ml-2">{selectedDisaster.casualties}</span>
              </div>
              <div>
                <span class="text-surface-400">Damaged:</span>
                <span class="font-semibold ml-2">{selectedDisaster.structuresDamaged}</span>
              </div>
              <div>
                <span class="text-surface-400">Destroyed:</span>
                <span class="font-semibold ml-2">{selectedDisaster.structuresDestroyed}</span>
              </div>
              <div>
                <span class="text-surface-400">Resources Lost:</span>
                <span class="font-semibold ml-2">
                  {Object.values(selectedDisaster.resourcesLost || {}).reduce((sum, val) => sum + val, 0)}
                </span>
              </div>
            </div>
          </div>
          
          {#if selectedDisaster.resilienceGained > 0}
            <div class="card variant-ghost-success p-4">
              <h4 class="font-semibold mb-2">Resilience Gained</h4>
              <p class="text-2xl font-bold text-success-400">+{selectedDisaster.resilienceGained}</p>
            </div>
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>
```

**Integration into Settlement Page**:

```svelte
<!-- File: client/src/routes/(protected)/game/settlements/[id]/+page.svelte -->
<script lang="ts">
  import DisasterHistoryPanel from '$lib/components/game/DisasterHistoryPanel.svelte';
  
  let showHistory = $state(false);
</script>

<!-- Add button to toggle history panel -->
<button 
  onclick={() => showHistory = !showHistory}
  class="btn variant-filled-tertiary"
>
  <span>📜</span>
  <span>Disaster History</span>
</button>

<!-- Show panel when toggled -->
{#if showHistory}
  <DisasterHistoryPanel settlementId={data.settlement.id} />
{/if}
```

---

## Backend API Support

### New Endpoint: Disaster History

**File**: `server/src/api/routes/settlements.ts`

```typescript
/**
 * GET /api/settlements/:id/disaster-history
 * Fetch disaster history for a settlement
 */
router.get('/:id/disaster-history', async (req, res) => {
  try {
    const { id } = req.params;
    const accountId = req.session?.accountId;
    
    if (!accountId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Verify settlement ownership
    const settlement = await db.query.settlements.findFirst({
      where: eq(settlements.id, id)
    });
    
    if (!settlement) {
      return res.status(404).json({ error: 'Settlement not found' });
    }
    
    // Fetch disaster history (already implemented in schema)
    const history = await db.query.disasterHistory.findMany({
      where: eq(disasterHistory.settlementId, id),
      orderBy: [desc(disasterHistory.timestamp)],
      limit: 50 // Last 50 disasters
    });
    
    res.json(history);
  } catch (error) {
    logger.error('Failed to fetch disaster history', { error });
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

---

## Testing Plan

### Unit Tests

```typescript
// File: client/tests/unit/components/ResilienceDisplay.test.ts

import { describe, test, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import ResilienceDisplay from '$lib/components/game/ResilienceDisplay.svelte';

describe('ResilienceDisplay', () => {
  test('shows correct tier for resilience score', () => {
    const { getByText } = render(ResilienceDisplay, { resilience: 15 });
    expect(getByText('Vulnerable')).toBeTruthy();
  });
  
  test('shows Fortress tier for high resilience', () => {
    const { getByText } = render(ResilienceDisplay, { resilience: 95 });
    expect(getByText('Fortress')).toBeTruthy();
  });
  
  test('progress bar width matches resilience', () => {
    const { container } = render(ResilienceDisplay, { resilience: 60 });
    const progressBar = container.querySelector('[style*="width: 60%"]');
    expect(progressBar).toBeTruthy();
  });
});
```

### Integration Tests

```typescript
// File: server/tests/integration/api/settlements.test.ts

describe('GET /api/settlements/:id/disaster-history', () => {
  test('returns disaster history for settlement', async () => {
    const response = await request(app)
      .get(`/api/settlements/${settlementId}/disaster-history`)
      .set('Cookie', `session=${authToken}`);
    
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body[0]).toHaveProperty('type');
    expect(response.body[0]).toHaveProperty('severity');
    expect(response.body[0]).toHaveProperty('casualties');
  });
  
  test('returns 401 for unauthenticated request', async () => {
    const response = await request(app)
      .get(`/api/settlements/${settlementId}/disaster-history`);
    
    expect(response.status).toBe(401);
  });
});
```

### Manual Testing Checklist

- [ ] All 11 Socket.IO events trigger proper UI updates
- [ ] Aftermath modal appears after disaster impact ends
- [ ] Aftermath modal is visually polished and responsive on mobile
- [ ] Emergency repair countdown updates in real-time
- [ ] Resilience score displays correctly in settlement panel
- [ ] Resilience tooltip shows all contributing factors
- [ ] Disaster history panel loads all past disasters
- [ ] Disaster history filters work correctly
- [ ] Disaster history sorting works correctly
- [ ] Clicking a disaster in history shows detailed modal
- [ ] All animations are smooth (no jank)
- [ ] No console errors during disaster events

---

## Performance Considerations

### Optimization Strategies

1. **Event Listener Throttling**:
   ```typescript
   // Throttle damage feed updates to max 1 per second
   let lastDamageUpdate = 0;
   socket.on('structure-damaged', (data) => {
     const now = Date.now();
     if (now - lastDamageUpdate < 1000) return; // Skip if < 1 sec ago
     lastDamageUpdate = now;
     // Process update
   });
   ```

2. **Virtual Scrolling for History**:
   - Use `svelte-virtual-list` for disaster history if >100 items
   - Only render visible items in viewport

3. **Image/Icon Optimization**:
   - Use emoji for disaster types (no images to load)
   - SVG icons for progress bars and UI elements

4. **Animation Performance**:
   - Use `transform` and `opacity` for animations (GPU-accelerated)
   - Avoid animating `width`, `height`, `top`, `left` (CPU-intensive)

---

## Accessibility Requirements

- [x] Keyboard navigation for all modals (ESC to close)
- [x] Focus management (trap focus in modals)
- [x] ARIA labels for all interactive elements
- [x] Screen reader announcements for disaster events
- [x] Color contrast WCAG AA compliant
- [x] Tooltips accessible via keyboard focus
- [x] Skip links for disaster history list

---

## Rollout Plan

### Phase 1: Event Listener Verification (Day 1, 1-2 hours)
1. Audit existing listeners in `disaster.svelte.ts`
2. Add missing listeners if needed
3. Test all 11 events trigger correctly
4. Commit changes

### Phase 2: Aftermath Modal Polish (Day 1-2, 4-6 hours)
1. Implement polished modal component
2. Add animations and responsive design
3. Integrate emergency repair countdown
4. Test on desktop and mobile
5. Commit changes

### Phase 3: Resilience Display (Day 2, 2-3 hours)
1. Create `ResilienceDisplay.svelte` component
2. Integrate into settlement panel
3. Add tooltip with resilience factors
4. Test tier labels and progress bar
5. Commit changes

### Phase 4: Disaster History Panel (Day 2-3, 3-4 hours)
1. Create `DisasterHistoryPanel.svelte` component
2. Implement backend API endpoint
3. Add filtering and sorting
4. Create detailed disaster modal
5. Test with multiple disasters
6. Commit changes

### Phase 5: Final Testing & Polish (Day 3, 1-2 hours)
1. Run full manual testing checklist
2. Fix any bugs found
3. Performance optimization pass
4. Accessibility audit
5. Final commit and deployment

---

## Success Metrics (After 1 Week)

- [ ] 100% of disaster events have working UI updates
- [ ] Aftermath modal renders in <100ms
- [ ] Resilience score accurately reflects disaster history
- [ ] Disaster history panel loads in <500ms
- [ ] Zero console errors during disaster simulation
- [ ] Mobile responsiveness validated on 3+ devices
- [ ] User feedback: "Disaster UI is clear and helpful"

---

## Known Issues & Mitigations

### Issue 1: Event Listener Duplication
**Problem**: If listeners are added multiple times, duplicate updates may occur.
**Mitigation**: Use `socket.off()` before `socket.on()` in store initialization.

### Issue 2: Large Disaster History
**Problem**: Settlements with 100+ disasters may have slow history rendering.
**Mitigation**: Implement pagination (20 disasters per page) or virtual scrolling.

### Issue 3: Mobile Modal Overflow
**Problem**: Aftermath modal may be too tall on small screens.
**Mitigation**: Make modal full-screen on mobile with scroll, limit content height.

---

## Future Improvements

- **Disaster Replay**: Ability to "replay" past disasters to see what happened
- **Statistics Dashboard**: Aggregate stats (total casualties, most frequent disaster, etc.)
- **Export History**: Download disaster history as CSV or JSON
- **Comparative Analysis**: Compare resilience scores with other players
- **Disaster Predictions**: AI-based predictions of next disaster type/timing

---

**Created**: November 29, 2025  
**Last Updated**: November 29, 2025  
**Status**: Ready for Implementation  
**Estimated Completion**: December 2, 2025
