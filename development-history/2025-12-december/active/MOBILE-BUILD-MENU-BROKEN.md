# MobileBuildMenu Component - Broken Import Discovery

**Date**: November 29, 2025  
**Discovered During**: Phase 4 Test Scaffolds - Component Unit Tests

## Issue

The `MobileBuildMenu.svelte` component has a **fatal import error**:

```svelte
import { structures, type StructureType } from '$lib/game/structures';
```

**Problem**: The file `$lib/game/structures` **does not exist**.

## Root Cause

The component was created with hardcoded structure data import that was never implemented. The actual structure metadata comes from:

- **Server**: `server/src/data/structures.ts` (authoritative source)
- **Client API**: `client/src/lib/api/structures.ts` (async fetch)

## Impact

- ✅ **Component Status**: Exists in codebase (267 lines)
- ❌ **Functionality**: **COMPLETELY BROKEN** - cannot compile
- ❌ **Usage**: **NOT USED ANYWHERE** in the application
- ❌ **Tests**: Cannot run tests - component fails to import

## Search Results

```bash
# No usage found in entire codebase
grep -r "MobileBuildMenu" client/src/
# Returns: 0 results
```

## Options

### Option 1: Fix the Component (2-3 hours)

**Changes Needed**:

1. Remove broken import: `import { structures, type StructureType } from '$lib/game/structures';`
2. Add API import: `import { fetchStructureMetadata, type StructureMetadata } from '$lib/api/structures';`
3. Change from sync to async data loading:
   ```typescript
   // OLD (broken)
   const structuresByCategory = $derived.by(() => {
     const categories: Record<string, typeof structures> = {};
     for (const [key, structure] of Object.entries(structures)) {
       // ...
     }
   });
   
   // NEW (API-based)
   let structures = $state<StructureMetadata[]>([]);
   let loading = $state(true);
   
   $effect(() => {
     fetchStructureMetadata().then((data) => {
       structures = data;
       loading = false;
     });
   });
   
   const structuresByCategory = $derived.by(() => {
     const categories: Record<string, StructureMetadata[]> = {};
     for (const structure of structures) {
       const category = structure.category || 'Other';
       // ...
     }
   });
   ```
4. Update template to handle loading state
5. Adjust structure access patterns (array instead of object keyed by type)
6. **Create integration with actual build API** (currently just logs and closes)
7. **Add to a page** (no pages currently use it)

**Effort**: ~2-3 hours to fix component + integrate into UI

### Option 2: Skip Testing (Recommended for Now)

**Reasoning**:

- Component is not used in production
- Testing a broken component provides no value
- Would need to fix component first before meaningful tests
- Test scaffold phase goal is to test **working components**
- Can revisit when/if component is ever integrated

**Action**: Mark as "Not Tested - Component Broken/Unused" in Phase 4 tracker

### Option 3: Delete the Component

**Reasoning**:

- No usage in codebase
- Broken import
- Would need full rewrite to work
- Can recreate if needed in future

**Risk**: Minimal - no dependencies

## Recommendation

**Option 2: Skip Testing** for the Phase 4 test scaffolds.

**Rationale**:

- Phase 4 goal is to scaffold tests for **functional** components
- This component is non-functional (fatal import error)
- No integration point in application
- Time better spent testing components that are actually used:
  - ✅ BottomSheet (working, tested, 10/10 passing)
  - 📋 SettingsModal (next target - likely working)
  - 📋 LayoutPresetSelector (next target - likely working)
  - 📋 DraggablePanelList (next target - likely working)
  - 📋 QuickActionsBar (next target - likely working)

## Phase 4 Tracker Update

Update `PHASE-4-TEST-SCAFFOLDS.md`:

```markdown
### Part 2: Component Unit Tests

**2.1 BottomSheet.svelte.test.ts** ✅ COMPLETE
- Tests: 10/10 passing
- Coverage: Rendering, interactions, accessibility

**2.2 MobileBuildMenu.svelte.test.ts** ❌ SKIPPED
- Reason: Component has fatal import error (broken)
- Status: Not used in production codebase
- Action: Skip testing until component is fixed/integrated
- Test file exists: Created but cannot run (import fails)

**2.3 SettingsModal.svelte.test.ts** 📋 NEXT
- Priority: High (move to this next)
```

## Next Steps

1. ✅ Document this finding (this file)
2. ✅ Update Phase 4 tracker to skip MobileBuildMenu
3. 🔄 Move to next component: SettingsModal.svelte
4. 🔄 Continue with remaining 4 working components

## Future Work

If MobileBuildMenu is ever needed:

1. Fix import to use `$lib/api/structures`
2. Implement async loading with proper loading states
3. Connect to actual build API endpoint
4. Integrate into a page (mobile game view?)
5. **THEN** create comprehensive tests

Until then, this component remains **broken and unused**.

---

**Filed By**: Test Scaffolding Phase 4  
**Status**: Documented - No Action Required  
**Impact**: None (component not in use)
