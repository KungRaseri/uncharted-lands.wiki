# UI Redesign Implementation Plan - Phase 1 Ready

> **Created**: December 7, 2025  
> **Status**: Ready for Implementation  
> **Phase**: Phase 1 - Data Integration  
> **Estimated Time**: 30 minutes

---

## 🎯 Quick Context (For New Chat Session)

This document contains the **complete implementation plan** for Phase 1 of a major UI redesign of the settlement dashboard. All component code is **production-ready** and ready to be copied into actual files.

**What Phase 1 Does**:
- Replace mock data with real API data from existing `/api/structures/by-settlement/:settlementId` endpoint
- Prepare foundation for new BuildingsListPanel and ExtractorsGridPanel components

**Prerequisites**: Backend endpoint verified to exist at `server/src/api/routes/structures.ts:323-361`

---

## 📋 User Decisions Summary

**Clarified on December 7, 2025**:

1. ✅ **Backend Endpoint**: `GET /api/structures/by-settlement/:settlementId` **ALREADY EXISTS**
   - Location: `server/src/api/routes/structures.ts` lines 323-361
   - Status: Production-ready, fully implemented with authentication
   - Returns: Flattened structures array with master definition fields + modifiers
   - Relations: Includes `structure` (master) and `modifiers`, but NOT `tile` relation

2. ✅ **Structure Display Split**: Buildings (list) vs Extractors (grid)
   - **Buildings** (non-extractors) → Detailed vertical list (Phase 2)
   - **Extractors** → Tile-based grid with **dynamic slots** (Phase 3)
   - **CRITICAL**: Number of slots is based on `tile.plotSlots` field (default: 5, but configurable per tile)

3. ✅ **Quick Actions Bar**: Remove entirely (Phase 4)
   - Not necessary for current UI
   - Build button functionality to be relocated to dashboard header

4. ✅ **Alerts System**: Complete redesign (Phase 5)
   - Replace current standalone AlertsPanel.svelte
   - New design: Marquee (auto-scroll header) + Drawer (slide-in panel)

---

## 🔧 Technical Foundation

### Database Schema - Tile Slots
```typescript
// From server/src/db/schema.ts line 366
tiles: pgTable('Tile', {
  // ... other fields
  plotSlots: integer('plotSlots').notNull().default(5),
  // ... other fields
})
```

**Key Points**:
- Each tile has a **configurable** number of extractor slots
- Default: 5 slots (positions 0-4)
- Can be customized per tile (e.g., special tiles might have 3 or 7 slots)
- Extractors reference `tileId` + `slotPosition` (0 to plotSlots-1)
- Buildings have `tileId: null` and `slotPosition: null`

### Existing API Endpoint

**Route**: `GET /api/structures/by-settlement/:settlementId`  
**File**: `server/src/api/routes/structures.ts` lines 323-361

**Response Structure**:
```typescript
Array<{
  // SettlementStructure fields
  id: string;
  structureId: string;      // FK to Structure master table
  settlementId: string;
  tileId: string | null;    // Buildings: null, Extractors: tileId
  slotPosition: number | null; // Buildings: null, Extractors: 0 to plotSlots-1
  level: number;            // 1 to maxLevel
  health: number;           // 0-100 (disaster damage)
  
  // Flattened from Structure master (via relation)
  name: string;             // "Farm", "House", "Mine", etc.
  description: string;
  category: string;         // "BUILDING" or "EXTRACTOR"
  buildingType: string | null;   // "HOUSE", "WORKSHOP", etc.
  extractorType: string | null;  // "FARM", "MINE", etc.
  maxLevel: number;
  
  // Modifiers array (via relation)
  modifiers: Array<{
    id: string;
    name: string;
    description: string;
    value: number;
  }>;
}>
```

**Important Limitations**:
- Response does **NOT** include `tile` relation (only structure + modifiers)
- To get `tile.plotSlots` value, modify endpoint to include tile relation

---

## 📂 Current Mock Data Location

File: `client/src/lib/components/game/SettlementDashboard.svelte`

**Mock Data to Remove**:
```typescript
// Line 212: Structure grid data
const mockStructures = [
  { id: '1', type: 'HOUSE', name: 'House', position: { x: 0, y: 0 }, health: 100, level: 1, category: 'BUILDING' },
  // ... 9 more entries
];
```

**Mock Data to Keep (for now)**:
```typescript
// Line 162: AI suggestions (separate feature, not in Phase 1 scope)
const mockSuggestions = [
  { priority: 'high', category: 'resource', title: 'Food shortage predicted', ... },
  // ... 3 more entries
];
```

---

## 🚀 Phase 1 Implementation Steps

### Step 1: Update Page Server Load (10 min)

**File**: `client/src/routes/(app)/game/settlement/[id]/+page.server.ts`

**Current Code** (partial):
```typescript
export const load: PageServerLoad = async ({ params, cookies, depends }) => {
  depends('data:settlement');
  
  const sessionToken = cookies.get('session');
  
  // Fetch settlement data
  const settlementResponse = await fetch(`${API_URL}/api/settlements/${params.id}`, {
    headers: { Cookie: `session=${sessionToken}` }
  });
  
  if (!settlementResponse.ok) {
    throw error(404, 'Settlement not found');
  }
  
  const settlement = await settlementResponse.json();
  
  // Fetch structure metadata
  const metadataResponse = await fetch(`${API_URL}/api/structures/metadata`, {
    headers: { Cookie: `session=${sessionToken}` }
  });
  
  const structureMetadata = metadataResponse.ok ? await metadataResponse.json() : [];
  
  return {
    settlement,
    structureMetadata
  };
};
```

**New Code** (add structures fetch):
```typescript
export const load: PageServerLoad = async ({ params, cookies, depends }) => {
  depends('data:settlement');
  
  const sessionToken = cookies.get('session');
  
  // Fetch settlement data
  const settlementResponse = await fetch(`${API_URL}/api/settlements/${params.id}`, {
    headers: { Cookie: `session=${sessionToken}` }
  });
  
  if (!settlementResponse.ok) {
    throw error(404, 'Settlement not found');
  }
  
  const settlement = await settlementResponse.json();
  
  // Fetch structure metadata
  const metadataResponse = await fetch(`${API_URL}/api/structures/metadata`, {
    headers: { Cookie: `session=${sessionToken}` }
  });
  
  const structureMetadata = metadataResponse.ok ? await metadataResponse.json() : [];
  
  // ✅ NEW: Fetch settlement structures
  const structuresResponse = await fetch(
    `${API_URL}/api/structures/by-settlement/${params.id}`,
    {
      headers: { Cookie: `session=${sessionToken}` }
    }
  );
  
  const structures = structuresResponse.ok ? await structuresResponse.json() : [];
  
  return {
    settlement,
    structureMetadata,
    structures // ✅ NEW: Add to return object
  };
};
```

**Testing**:
```powershell
# In browser console after page load:
console.log('Structures:', data.structures);
# Should see array of structures with buildings + extractors
```

---

### Step 2: Pass Data to Dashboard (5 min)

**File**: `client/src/routes/(app)/game/settlement/[id]/+page.svelte`

**Current Code** (partial):
```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import SettlementDashboard from '$lib/components/game/SettlementDashboard.svelte';
  import { resourcesStore } from '$lib/stores/game/resources.svelte';
  import { populationStore } from '$lib/stores/game/population.svelte';
  
  interface Props {
    data: {
      settlement: Settlement;
      structureMetadata: StructureMetadata[];
    };
  }
  
  let { data }: Props = $props();
  
  onMount(() => {
    resourcesStore.initializeFromServerData(data.settlement);
    populationStore.initializeFromServerData(data.settlement);
  });
</script>

<SettlementDashboard
  settlement={data.settlement}
  structureMetadata={data.structureMetadata}
/>
```

**New Code** (add structures prop):
```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import SettlementDashboard from '$lib/components/game/SettlementDashboard.svelte';
  import { resourcesStore } from '$lib/stores/game/resources.svelte';
  import { populationStore } from '$lib/stores/game/population.svelte';
  
  interface Props {
    data: {
      settlement: Settlement;
      structureMetadata: StructureMetadata[];
      structures: SettlementStructure[]; // ✅ NEW
    };
  }
  
  let { data }: Props = $props();
  
  onMount(() => {
    resourcesStore.initializeFromServerData(data.settlement);
    populationStore.initializeFromServerData(data.settlement);
  });
</script>

<SettlementDashboard
  settlement={data.settlement}
  structureMetadata={data.structureMetadata}
  structures={data.structures} 
/>
```

---

### Step 3: Update Dashboard Component (15 min)

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`

**Current Props** (around line 10):
```typescript
interface Props {
  settlement: Settlement;
  structureMetadata: StructureMetadata[];
}

let { settlement, structureMetadata }: Props = $props();
```

**New Props**:
```typescript
interface Props {
  settlement: Settlement;
  structureMetadata: StructureMetadata[];
  structures?: SettlementStructure[]; // ✅ NEW: Optional for backward compatibility
}

let { settlement, structureMetadata, structures = [] }: Props = $props();
```

**Current Mock Data** (around line 212):
```typescript
// ❌ REMOVE THIS
const mockStructures = [
  {
    id: '1',
    type: 'HOUSE',
    name: 'House',
    position: { x: 0, y: 0 },
    health: 100,
    level: 1,
    category: 'BUILDING'
  },
  // ... 9 more entries
];
```

**New Real Data Derivation**:
```typescript
// ✅ ADD THIS INSTEAD
// Split structures into buildings and extractors
const buildings = $derived(
  structures.filter(s => s.category === 'BUILDING')
);

const extractors = $derived(
  structures.filter(s => s.category === 'EXTRACTOR')
);

// Group extractors by tile for grid display
const extractorsByTile = $derived(
  extractors.reduce((acc, extractor) => {
    if (!extractor.tileId) return acc;
    if (!acc[extractor.tileId]) {
      acc[extractor.tileId] = [];
    }
    acc[extractor.tileId].push(extractor);
    return acc;
  }, {} as Record<string, SettlementStructure[]>)
);

// Debug logging
$effect(() => {
  console.log('[Dashboard] Real structures loaded:', {
    total: structures.length,
    buildings: buildings.length,
    extractors: extractors.length,
    tilesWithExtractors: Object.keys(extractorsByTile).length
  });
});
```

**Current StructureGridPanel Usage** (around line 250):
```svelte
<StructureGridPanel
  structures={mockStructures}
  onSelectStructure={handleSelectStructure}
/>
```

**Updated Usage** (temporary - will be replaced in Phase 2-3):
```svelte
<StructureGridPanel
  structures={structures}
  onSelectStructure={handleSelectStructure}
/>

<!-- ✅ DEBUG: Show structure counts -->
{#if import.meta.env.DEV}
  <div class="card p-4 mt-4 bg-surface-200 dark:bg-surface-700">
    <h3 class="text-lg font-semibold mb-2">🔍 Debug: Real Data Loaded</h3>
    <p>Total structures: {structures.length}</p>
    <p>Buildings: {buildings.length}</p>
    <p>Extractors: {extractors.length}</p>
    <p>Tiles with extractors: {Object.keys(extractorsByTile).length}</p>
  </div>
{/if}
```

**TypeScript Types** (add to top of file):
```typescript
interface SettlementStructure {
  id: string;
  structureId: string;
  settlementId: string;
  tileId: string | null;
  slotPosition: number | null;
  level: number;
  health: number;
  name: string;
  description: string;
  category: string;
  buildingType: string | null;
  extractorType: string | null;
  maxLevel: number;
  modifiers: Array<{
    id: string;
    name: string;
    description: string;
    value: number;
  }>;
}
```

---

## ✅ Phase 1 Completion Checklist

- [ ] **Step 1**: Updated `+page.server.ts` to fetch structures from `/api/structures/by-settlement/:settlementId`
- [ ] **Step 2**: Added `structures` prop to `+page.svelte` and passed to dashboard
- [ ] **Step 3**: Updated `SettlementDashboard.svelte`:
  - [ ] Added `structures` prop with TypeScript interface
  - [ ] Removed `mockStructures` array (line 212)
  - [ ] Added `buildings` and `extractors` derivations
  - [ ] Added `extractorsByTile` grouping
  - [ ] Added debug logging (dev mode only)
  - [ ] Updated `StructureGridPanel` to use real data
- [ ] **Testing**: Verified real data loads in browser console
- [ ] **Testing**: Confirmed debug panel shows correct counts
- [ ] **Testing**: Checked for any console errors

---

## 🧪 Testing & Validation

### Manual Testing Steps

1. **Start Development Servers**:
   ```powershell
   # Terminal 1: Server
   cd server
   npm run dev
   
   # Terminal 2: Client
   cd client
   npm run dev
   ```

2. **Open Settlement Page**:
   - Navigate to `http://localhost:5173/game/settlement/[your-settlement-id]`
   - Open browser dev tools (F12)

3. **Verify Data Loading**:
   ```javascript
   // In browser console:
   console.log('Page data:', data);
   console.log('Structures:', data.structures);
   
   // Should see:
   // - structures array with buildings + extractors
   // - Each structure has all required fields
   // - Buildings have tileId: null
   // - Extractors have tileId and slotPosition
   ```

4. **Check Debug Panel** (if added):
   - Should display:
     - Total structures count
     - Buildings count
     - Extractors count
     - Tiles with extractors count

5. **Verify No Errors**:
   - Check console for errors
   - Verify page renders without issues
   - Confirm StructureGridPanel displays structures

### Expected Results

**✅ Success Indicators**:
- No 404 errors for `/api/structures/by-settlement/:settlementId`
- No authentication errors (401/403)
- Structures array populated with real data
- Debug panel shows non-zero counts
- StructureGridPanel renders (even if layout is old)
- No TypeScript errors in IDE
- No runtime errors in console

**❌ Failure Indicators**:
- 404 error → Endpoint doesn't exist (verify structures.ts file)
- 401/403 error → Authentication issue (check session cookie)
- Empty structures array → No structures in settlement (create some first)
- TypeScript errors → Missing type definitions (check interface)
- Runtime errors → Check browser console for stack trace

---

## 📌 Next Steps After Phase 1

Once Phase 1 is complete and tested:

**Phase 2**: BuildingsListPanel Component (2 hours)
- Create new component with vertical list layout
- Replace portion of StructureGridPanel
- Add upgrade/repair/demolish actions

**Phase 3**: ExtractorsGridPanel Component (3 hours)
- Create tile-based grid component
- Implement dynamic slot rendering based on `tile.plotSlots`
- Add click-to-build and click-to-manage interactions
- Fetch tile data to get actual plotSlots values (or modify endpoint)

**Phase 4**: Remove QuickActionsBar (15 min)
- Delete QuickActionsBar.svelte
- Move Build button to dashboard header
- Remove component from SettlementDashboard

**Phase 5**: Alerts System Redesign (3 hours)
- Create AlertsMarquee.svelte (auto-scroll header)
- Create AlertsDrawer.svelte (slide-in panel)
- Replace AlertsPanel.svelte

---

## 🔗 Reference Links

**Relevant Files**:
- Backend Endpoint: `server/src/api/routes/structures.ts` lines 323-361
- Database Schema: `server/src/db/schema.ts` line 366 (plotSlots)
- Page Server Load: `client/src/routes/(app)/game/settlement/[id]/+page.server.ts`
- Page Component: `client/src/routes/(app)/game/settlement/[id]/+page.svelte`
- Dashboard Component: `client/src/lib/components/game/SettlementDashboard.svelte`
- Current Grid Panel: `client/src/lib/components/game/panels/StructureGridPanel.svelte`

**Related Documentation**:
- Original Discussion: `client/docs/UI-REDESIGN-DISCUSSION-2025-12-07.md`
- Full Implementation Plan: `client/docs/UI-REDESIGN-DISCUSSION-CONTINUED-2025-12-07.md`
- Game Design Document: `client/docs/game-design/GDD-Monolith.md`
- Implementation Tracker: `client/docs/game-design/GDD-Implementation-Tracker.md`

---

## 💡 Tips & Troubleshooting

### Common Issues

**Issue**: "Cannot find module 'SettlementStructure'"
- **Fix**: Add TypeScript interface to dashboard component (see Step 3)

**Issue**: "structures is undefined"
- **Fix**: Check that +page.server.ts returns structures in data object
- **Fix**: Verify structures prop is passed from +page.svelte to dashboard

**Issue**: "Empty structures array"
- **Cause**: Settlement has no structures built yet
- **Fix**: Create some structures first using build menu, OR
- **Fix**: Use mock data temporarily to test UI (keep mockStructures for now)

**Issue**: "404 error for /api/structures/by-settlement/:settlementId"
- **Cause**: Endpoint might not exist in your deployed version
- **Fix**: Verify structures.ts file has the endpoint at lines 323-361
- **Fix**: Restart server after pulling latest code

**Issue**: "401 Unauthorized"
- **Cause**: Session cookie not being passed correctly
- **Fix**: Verify `sessionToken` is retrieved from cookies
- **Fix**: Check headers include `Cookie: session=${sessionToken}`

### Performance Considerations

- Structures fetch happens on page load (server-side)
- No real-time updates yet (added in later phases with Socket.IO)
- Data cached in SvelteKit load function
- Minimal re-renders due to $derived reactivity

### Accessibility Notes

- Phase 1 doesn't add new UI, so no new a11y concerns
- Existing StructureGridPanel already has keyboard navigation
- Debug panel should be aria-hidden or removed in production

---

**End of Phase 1 Documentation**

Ready to copy this entire document into a new chat session and begin implementation! 🚀
