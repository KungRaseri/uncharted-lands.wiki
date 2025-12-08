# Phase 3 Visual Verification Guide - ExtractorsGridPanel

> **Purpose**: Manual testing checklist for ExtractorsGridPanel.svelte  
> **Component**: Tile-based grid panel for resource extractors  
> **Created**: December 7, 2025  
> **Unit Tests**: ✅ 15/15 passing (100%)

---

## Overview

**ExtractorsGridPanel.svelte** displays resource extractors grouped by tile in a tile-based grid layout with health monitoring and action buttons. This guide provides a comprehensive checklist for manual visual verification.

**Test Results**:
- Unit Tests: ✅ 15/15 passing (100%)
- Execution Time: 208ms
- Coverage: Rendering (5), Health Display (4), Action Buttons (3), Event Callbacks (3)

---

## Pre-Testing Setup

### 1. Start Development Server

```powershell
cd client
npm run dev
```

### 2. Navigate to Settlement Dashboard

```
URL: http://localhost:5173/game/settlements/[settlementId]
```

### 3. Locate ExtractorsGridPanel

- Panel ID: `extractor-grid`
- Location: Main content area (below header)
- Section: "Extractor Grid" or "Resource Extractors"

---

## Visual Verification Checklist

### A. Tile Grouping and Layout ✅

**Expected Behavior**: Extractors grouped by tile, each tile displayed as a card.

#### Test 1: Multiple Tiles Display

**Steps**:
1. Navigate to settlement with multiple extractors
2. Verify each tile has its own card
3. Count tiles displayed vs. expected

**Expected**:
- ✅ Each tile shows as separate card
- ✅ Tiles display in grid layout
- ✅ Responsive grid (1 column mobile, 2-3 columns desktop)

**Checklist**:
- [ ] Tiles separated visually (border/shadow)
- [ ] Grid responsive on resize
- [ ] Card padding consistent
- [ ] Tile headers visible

#### Test 2: Tile Header Information

**Steps**:
1. Check tile header for each card
2. Verify coordinates, biome, special resources

**Expected**:
- ✅ Tile coordinates shown (e.g., "Tile 42, 17")
- ✅ Biome type displayed (e.g., "Grassland")
- ✅ Special resources shown (if applicable)

**Checklist**:
- [ ] Coordinates accurate
- [ ] Biome name correct
- [ ] Special resources listed (if any)
- [ ] Header styling distinct

#### Test 3: Empty State

**Steps**:
1. Navigate to settlement with no extractors
2. Verify empty state message

**Expected**:
- ✅ Message: "No extractors built yet"
- ✅ "Build your first extractor" prompt
- ✅ Empty state styled appropriately

**Checklist**:
- [ ] Empty state message visible
- [ ] Styling appropriate (not alarming)
- [ ] Message helpful/actionable

---

### B. Extractor Display ✅

**Expected Behavior**: Each extractor shows structure type, level, health, and production stats.

#### Test 4: Extractor Card Structure

**Steps**:
1. Select tile with extractors
2. Verify each extractor card layout

**Expected**:
- ✅ Structure name/type (e.g., "Farm")
- ✅ Level indicator (e.g., "Level 3")
- ✅ Health bar with percentage
- ✅ Production stats (if applicable)

**Checklist**:
- [ ] Structure name visible
- [ ] Level shown correctly
- [ ] Health bar rendered
- [ ] Production stats accurate

#### Test 5: Multiple Extractors per Tile

**Steps**:
1. Find tile with multiple extractors
2. Verify all extractors listed

**Expected**:
- ✅ All extractors on tile shown
- ✅ Extractors in separate cards/sections
- ✅ Clear separation between extractors

**Checklist**:
- [ ] All extractors visible
- [ ] No overlap/clipping
- [ ] Separation clear
- [ ] Order consistent (by slot position)

---

### C. Health Bar Display ✅

**Expected Behavior**: Visual health bars with color-coded severity and percentage text.

#### Test 6: Health Bar Colors

**Steps**:
1. Find extractors with various health levels
2. Verify color coding

**Expected Colors**:
- ✅ 80-100%: Green (good health)
- ✅ 60-79%: Yellow (moderate damage)
- ✅ 40-59%: Orange (significant damage)
- ✅ 20-39%: Red (poor condition)
- ✅ 0-19%: Dark red (critical)

**Checklist**:
- [ ] Green for pristine/excellent
- [ ] Yellow for good condition
- [ ] Orange for damaged
- [ ] Red for poor/critical
- [ ] Colors distinct and accessible

#### Test 7: Health Percentage Text

**Steps**:
1. Hover over health bar
2. Verify percentage text visible

**Expected**:
- ✅ Health percentage shown (e.g., "85%")
- ✅ Text readable on all backgrounds
- ✅ Text updates in real-time (if health changes)

**Checklist**:
- [ ] Percentage accurate
- [ ] Text readable
- [ ] Font size appropriate
- [ ] Contrast sufficient (WCAG AA)

#### Test 8: Health Bar Animation (if applicable)

**Steps**:
1. Damage extractor (via simulation or real disaster)
2. Watch health bar update

**Expected**:
- ✅ Smooth transition
- ✅ Color change animates
- ✅ Width adjusts proportionally

**Checklist**:
- [ ] Animation smooth (not jarring)
- [ ] Color transition visible
- [ ] Width updates correctly
- [ ] No flickering

---

### D. Action Buttons ✅

**Expected Behavior**: Repair and Upgrade buttons with proper state management.

#### Test 9: Repair Button State

**Steps**:
1. Find damaged extractor (health < 100%)
2. Verify Repair button enabled
3. Find pristine extractor (health = 100%)
4. Verify Repair button disabled

**Expected**:
- ✅ Enabled when health < 100%
- ✅ Disabled when health = 100%
- ✅ Visual difference (opacity, cursor)
- ✅ Tooltip explains state

**Checklist**:
- [ ] Enabled state correct
- [ ] Disabled state correct
- [ ] Visual feedback clear
- [ ] Tooltip helpful

#### Test 10: Upgrade Button State

**Steps**:
1. Find extractor below max level (< 5)
2. Verify Upgrade button enabled
3. Find max level extractor (level 5)
4. Verify Upgrade button disabled

**Expected**:
- ✅ Enabled when level < 5
- ✅ Disabled when level = 5
- ✅ Visual difference
- ✅ Tooltip explains max level

**Checklist**:
- [ ] Enabled state correct
- [ ] Disabled state correct
- [ ] Visual feedback clear
- [ ] Max level tooltip shown

#### Test 11: Button Click Feedback

**Steps**:
1. Click Repair button
2. Click Upgrade button
3. Observe visual feedback

**Expected**:
- ✅ Active state on click (scale down)
- ✅ Loading state (if async)
- ✅ Success/error feedback

**Checklist**:
- [ ] Click registers immediately
- [ ] Active state visible
- [ ] Async actions show loading
- [ ] Feedback clear (toast/modal)

---

### E. Event Callbacks ✅

**Expected Behavior**: Repair and Upgrade actions trigger parent component callbacks.

#### Test 12: Repair Event Propagation

**Steps**:
1. Click Repair button
2. Verify repair modal/action triggers

**Expected**:
- ✅ Repair modal opens (if applicable)
- ✅ Event data includes structure ID
- ✅ No console errors

**Checklist**:
- [ ] Repair action triggered
- [ ] Correct structure ID passed
- [ ] Modal/confirmation shown
- [ ] No errors in console

#### Test 13: Upgrade Event Propagation

**Steps**:
1. Click Upgrade button
2. Verify upgrade modal/action triggers

**Expected**:
- ✅ Upgrade modal opens (if applicable)
- ✅ Event data includes structure ID
- ✅ No console errors

**Checklist**:
- [ ] Upgrade action triggered
- [ ] Correct structure ID passed
- [ ] Modal/confirmation shown
- [ ] No errors in console

---

### F. Responsive Design ✅

**Expected Behavior**: Adapts to mobile, tablet, desktop viewports.

#### Test 14: Mobile Layout (320px - 767px)

**Steps**:
1. Resize browser to mobile width (e.g., 375px)
2. Verify layout adapts

**Expected**:
- ✅ Single column grid
- ✅ Readable text sizes
- ✅ Touch-friendly buttons (44px min)
- ✅ No horizontal overflow

**Checklist**:
- [ ] Grid switches to 1 column
- [ ] Text scales appropriately
- [ ] Buttons large enough (44px)
- [ ] No scrollbars (horizontal)
- [ ] Card padding sufficient

#### Test 15: Tablet Layout (768px - 1023px)

**Steps**:
1. Resize browser to tablet width (e.g., 768px)
2. Verify layout adapts

**Expected**:
- ✅ 2-column grid
- ✅ Balanced spacing
- ✅ Readable fonts

**Checklist**:
- [ ] Grid shows 2 columns
- [ ] Spacing balanced
- [ ] Text readable
- [ ] Cards not too wide/narrow

#### Test 16: Desktop Layout (1024px+)

**Steps**:
1. Resize browser to desktop width (e.g., 1920px)
2. Verify layout adapts

**Expected**:
- ✅ 3-column grid (or more)
- ✅ Optimal card width
- ✅ No excessive whitespace

**Checklist**:
- [ ] Grid shows 3+ columns
- [ ] Cards not too wide (max-width)
- [ ] Spacing optimal
- [ ] Utilizes screen space

---

### G. Accessibility ✅

**Expected Behavior**: WCAG 2.1 AA compliance.

#### Test 17: Keyboard Navigation

**Steps**:
1. Tab through panel
2. Verify all interactive elements focusable

**Expected**:
- ✅ All buttons tabbable
- ✅ Focus indicators visible
- ✅ Logical tab order
- ✅ Enter/Space activates buttons

**Checklist**:
- [ ] Tab order logical (top → bottom, left → right)
- [ ] Focus indicators visible (outline)
- [ ] Enter activates buttons
- [ ] Space activates buttons
- [ ] No keyboard traps

#### Test 18: Screen Reader Compatibility

**Steps**:
1. Use screen reader (NVDA/JAWS/VoiceOver)
2. Navigate through panel

**Expected**:
- ✅ Tile headers announced
- ✅ Extractor names announced
- ✅ Health percentages announced
- ✅ Button labels clear

**Checklist**:
- [ ] Tile structure navigable
- [ ] Headings properly announced
- [ ] Health bars have aria-labels
- [ ] Button labels descriptive
- [ ] No unlabeled elements

#### Test 19: Color Contrast

**Steps**:
1. Use browser DevTools (Lighthouse)
2. Check contrast ratios

**Expected**:
- ✅ Text: 4.5:1 minimum
- ✅ Large text: 3:1 minimum
- ✅ Interactive elements: 3:1 minimum

**Checklist**:
- [ ] Body text passes (4.5:1)
- [ ] Headings pass (3:1)
- [ ] Buttons pass (3:1)
- [ ] Health bars pass (if text overlay)

---

### H. Real-Time Updates ✅

**Expected Behavior**: Component updates when extractor data changes.

#### Test 20: Health Change Updates

**Steps**:
1. Damage extractor (simulation or disaster)
2. Verify health bar updates

**Expected**:
- ✅ Health bar updates immediately
- ✅ Color changes if threshold crossed
- ✅ Percentage text updates

**Checklist**:
- [ ] Real-time update visible
- [ ] No flicker/lag
- [ ] Color transition smooth
- [ ] Percentage accurate

#### Test 21: Level Change Updates

**Steps**:
1. Upgrade extractor
2. Verify level indicator updates

**Expected**:
- ✅ Level number increases
- ✅ Upgrade button disabled if max level
- ✅ Production stats update (if shown)

**Checklist**:
- [ ] Level updates immediately
- [ ] Button state changes
- [ ] Production stats update
- [ ] No errors in console

---

## Performance Verification

### Test 22: Large Dataset Performance

**Steps**:
1. Navigate to settlement with 10+ extractors
2. Scroll through panel
3. Monitor performance

**Expected**:
- ✅ Smooth scrolling (60fps)
- ✅ No lag on interactions
- ✅ Quick render time (< 100ms)

**Checklist**:
- [ ] Scrolling smooth
- [ ] No frame drops
- [ ] Interactions responsive
- [ ] Memory usage reasonable

---

## Cross-Browser Testing

### Test 23: Browser Compatibility

**Browsers to Test**:
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest, if Mac available)
- [ ] Edge (latest)

**Expected**:
- ✅ Identical layout
- ✅ Same functionality
- ✅ No browser-specific bugs

---

## Issue Reporting Template

If you find issues, document using this template:

```markdown
**Issue**: [Brief description]
**Browser**: [Chrome/Firefox/Safari/Edge + version]
**Viewport**: [Mobile/Tablet/Desktop + width]
**Steps to Reproduce**:
1. Step 1
2. Step 2
3. Step 3

**Expected**: [What should happen]
**Actual**: [What actually happens]
**Screenshots**: [Attach if applicable]
**Console Errors**: [Paste any errors]
```

---

## Completion Checklist

### Before Marking Phase 3 Complete:

- [ ] All 23 tests completed
- [ ] All checklists checked
- [ ] Cross-browser testing done
- [ ] No critical issues found
- [ ] Screenshots taken (optional)
- [ ] Issues documented (if any)

---

## Test Results Summary

**Date Tested**: _______________  
**Tester**: _______________  
**Tests Passed**: _____ / 23  
**Critical Issues**: _____  
**Minor Issues**: _____  
**Status**: ✅ PASS / ❌ FAIL

---

**Prepared By**: GitHub Copilot  
**Last Updated**: December 7, 2025  
**Version**: 1.0.0
