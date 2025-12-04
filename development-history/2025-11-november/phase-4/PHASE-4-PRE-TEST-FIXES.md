# Phase 4 Pre-Test Fixes - Quick Guide

**Date**: December 1, 2025  
**Purpose**: Fix compilation/linting errors before creating test scaffolds  
**Estimated Time**: 30-60 minutes

---

## Issue 1: DraggablePanelList.svelte Accessibility

**File**: `client/src/lib/components/game/DraggablePanelList.svelte`  
**Lines**: 147-165  
**Errors**:
- ❌ Non-interactive element with `tabindex="0"`
- ❌ Non-interactive element with mouse/keyboard event listeners

### Current Code (Line 147):
```svelte
<div
  class="panel-item"
  class:dragging={draggedPanelId === panel.id}
  class:drag-over={draggedOverPanelId === panel.id && draggedPanelId !== panel.id}
  data-panel-id={panel.id}
  role="listitem"
  draggable="true"
  ondragstart={(e) => handleDragStart(e, panel.id)}
  ondragover={(e) => handleDragOver(e, panel.id)}
  ondragend={handleDragEnd}
  ondrop={(e) => handleDrop(e, panel.id)}
  ontouchstart={(e) => handleTouchStart(e, panel.id)}
  ontouchmove={handleTouchMove}
  ontouchend={handleTouchEnd}
  tabindex="0"  <!-- ❌ ERROR HERE -->
  ...
>
```

### Fix Option 1 (Recommended): Add Interactive Role
```svelte
<div
  class="panel-item"
  class:dragging={draggedPanelId === panel.id}
  class:drag-over={draggedOverPanelId === panel.id && draggedPanelId !== panel.id}
  data-panel-id={panel.id}
  role="button"        <!-- ✅ CHANGE: listitem → button for interactive -->
  draggable="true"
  ondragstart={(e) => handleDragStart(e, panel.id)}
  ondragover={(e) => handleDragOver(e, panel.id)}
  ondragend={handleDragEnd}
  ondrop={(e) => handleDrop(e, panel.id)}
  ontouchstart={(e) => handleTouchStart(e, panel.id)}
  ontouchmove={handleTouchMove}
  ontouchend={handleTouchEnd}
  tabindex="0"
  ...
>
```

**Why**: `role="button"` makes the element interactive, so `tabindex` and event listeners are valid.

### Fix Option 2: Use `<button>` Element
```svelte
<button
  type="button"        <!-- ✅ Interactive by default -->
  class="panel-item"
  class:dragging={draggedPanelId === panel.id}
  class:drag-over={draggedOverPanelId === panel.id && draggedPanelId !== panel.id}
  data-panel-id={panel.id}
  draggable="true"
  ondragstart={(e) => handleDragStart(e, panel.id)}
  ondragover={(e) => handleDragOver(e, panel.id)}
  ondragend={handleDragEnd}
  ondrop={(e) => handleDrop(e, panel.id)}
  ontouchstart={(e) => handleTouchStart(e, panel.id)}
  ontouchmove={handleTouchMove}
  ontouchend={handleTouchEnd}
  ...
>
```

**Note**: May require CSS adjustments (buttons have default styles).

**Recommendation**: Use **Fix Option 1** (simpler, no CSS changes needed).

---

## Issue 2: SettingsModal.svelte Accessibility

**File**: `client/src/lib/components/game/modals/SettingsModal.svelte`  
**Line**: 147  
**Errors**:
- ❌ Dialog role missing `tabindex`
- ❌ Click event without keyboard handler

### Current Code (Line 147):
```svelte
<div
  class="modal-container"
  onclick={(e) => e.stopPropagation()}  <!-- ❌ ERROR: Click without keyboard -->
  role="dialog"                         <!-- ❌ ERROR: Dialog without tabindex -->
  aria-modal="true"
  aria-labelledby="settings-modal-title"
>
```

### Fix:
```svelte
<div
  class="modal-container"
  tabindex="-1"                         <!-- ✅ ADDED: Allow programmatic focus -->
  role="dialog"
  aria-modal="true"
  aria-labelledby="settings-modal-title"
>
  <!-- ✅ REMOVED: onclick={(e) => e.stopPropagation()} -->
  <!-- Not needed - clicks inside modal won't propagate to backdrop anyway -->
```

**Why**:
1. `tabindex="-1"` allows programmatic focus (for screen readers)
2. The `onclick` stopPropagation is unnecessary - the backdrop is a separate element

**Alternative** (if you want to keep stopPropagation):
```svelte
<div
  class="modal-container"
  tabindex="-1"
  onclick={(e) => e.stopPropagation()}
  onkeydown={(e) => {                   <!-- ✅ ADDED: Keyboard handler -->
    if (e.key === 'Escape') {
      onClose();
    }
  }}
  role="dialog"
  aria-modal="true"
  aria-labelledby="settings-modal-title"
>
```

**Recommendation**: Use **first fix** (simpler, remove onclick).

---

## Issue 3: SettlementDashboard.svelte TypeScript Error

**File**: `client/src/lib/components/game/SettlementDashboard.svelte`  
**Line**: 453  
**Error**: Type mismatch - `mockSuggestions` doesn't match `ActionSuggestion` type

### Current Code (Line 453):
```svelte
<NextActionSuggestion
  {settlementId}
  suggestions={mockSuggestions}  <!-- ❌ TYPE ERROR HERE -->
  ...
/>
```

### Problem:
The `mockSuggestions` data structure doesn't match the expected `ActionSuggestion` type.

**Expected type** (from `NextActionSuggestion.svelte`):
```typescript
interface ActionSuggestion {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  reasoning: string;
  actionLabel: string;      // ❌ MISSING in mock data
  actionHref?: string;      // ❌ MISSING in mock data
  estimatedTime: string;
  impact: string;
}
```

**Actual mock data** (line ~360-440):
```typescript
const mockSuggestions = [
  {
    id: '...',
    priority: 'critical',
    category: 'resources',
    title: '...',
    reasoning: '...',
    action: {              // ❌ ERROR: Nested object instead of flat properties
      label: '...',
      href: '...'
    },
    estimatedTime: '...',
    impact: '...'
  }
];
```

### Fix: Update Mock Data Structure

**Find the `mockSuggestions` definition** (around line 360-440) and change:

```typescript
// ❌ CURRENT (nested action object):
action: {
  label: 'Build More Farms',
  href: '/game/settlements/' + settlementId + '/build?type=farm'
}

// ✅ FIXED (flat properties):
actionLabel: 'Build More Farms',
actionHref: '/game/settlements/' + settlementId + '/build?type=farm'
```

**Full example of one suggestion**:
```typescript
const mockSuggestions: ActionSuggestion[] = [
  {
    id: 'food-critical-1',
    priority: 'critical' as const,
    category: 'resources',
    title: 'Food shortage imminent',
    reasoning: 'Current food reserves will be depleted in 2 hours at current consumption rate.',
    actionLabel: 'Build More Farms',     // ✅ CHANGED from action.label
    actionHref: `/game/settlements/${settlementId}/build?type=farm`,  // ✅ CHANGED from action.href
    estimatedTime: '~3 minutes',
    impact: 'Prevents starvation, adds +50 food/hour production'
  },
  // ... repeat for all suggestions
];
```

**Where to find it**: Search for `mockSuggestions` in `SettlementDashboard.svelte` - likely in `<script>` section around line 360-440.

---

## Verification Steps

After applying fixes:

1. **Run linting**:
   ```powershell
   cd c:\code\uncharted-lands\client
   npm run lint
   ```
   Expected: ✅ **No errors**

2. **Run dev server**:
   ```powershell
   npm run dev
   ```
   Expected: ✅ **Compiles successfully**

3. **Check in browser**:
   - Open http://localhost:5173
   - Navigate to settlement dashboard
   - Open settings modal (gear icon)
   - Verify panel list works
   - Verify suggestions display correctly

---

## Quick Summary

**3 Files to Edit**:

1. **DraggablePanelList.svelte** (line 147):
   - Change `role="listitem"` to `role="button"`

2. **SettingsModal.svelte** (line 147):
   - Add `tabindex="-1"` to modal container
   - Remove `onclick={(e) => e.stopPropagation()}`

3. **SettlementDashboard.svelte** (line ~360-440):
   - Find `mockSuggestions` definition
   - Change nested `action: { label, href }` to flat `actionLabel, actionHref`
   - Repeat for all suggestions in array

**Estimated Time**: 15-30 minutes

---

## After Fixes Complete

Once all fixes applied and verified:

1. Create a PR or commit with message: `fix: resolve accessibility and TypeScript errors before Phase 4`
2. Return here and we'll proceed with **Phase 4 Part 2: Test Scaffolds**
3. I'll generate comprehensive test files for all components

**Ready to proceed?** After fixing, ping me with "fixes complete" and I'll start creating test scaffolds! 🚀

---

**Document Created**: December 1, 2025  
**Status**: ✅ **READY TO APPLY**
