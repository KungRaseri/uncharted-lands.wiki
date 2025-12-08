# Phase 2: Visual Verification Guide

> **Purpose**: Step-by-step instructions for manually testing BuildingsListPanel in the browser  
> **Prerequisites**: Client and server dev servers running (confirmed)  
> **Date**: December 7, 2025

---

## 🎯 Objective

Verify that **BuildingsListPanel.svelte** renders correctly and functions as expected in the live application, including the dark mode CSS additions you made (lines 243-253).

---

## 📋 Pre-Verification Checklist

✅ **Dev Servers Running**: 7 Node.js processes detected  
✅ **Unit Tests Passing**: 25/25 tests (100%)  
✅ **Component File**: BuildingsListPanel.svelte (253 lines with your dark mode CSS)  
✅ **Integration**: Imported and rendered in SettlementDashboard.svelte  

---

## 🌐 Step 1: Navigate to Settlement Dashboard

### 1.1 Open Browser
```
URL: http://localhost:5173
(or whatever your client dev server URL is)
```

### 1.2 Login
- If not logged in, use your test account credentials
- Navigate to the game interface

### 1.3 Access Settlement
- Click on a settlement (or create one if none exist)
- You should see the **Settlement Dashboard** page

### 1.4 Locate BuildingsListPanel
- Look for **"Structures"** section in the dashboard
- Within Structures, find **"Buildings"** subsection
- BuildingsListPanel should render here (below "Extractors")

**Expected Location**:
```
Settlement Dashboard
  └─ Structures Panel
      ├─ Extractors (old StructureGridPanel - ignore for now)
      └─ Buildings ← BuildingsListPanel.svelte
```

---

## 👁️ Step 2: Visual Rendering Verification

### 2.1 Component Visibility
- [ ] **BuildingsListPanel is visible** in the Structures panel
- [ ] **Header shows**: "Buildings (N)" where N = number of buildings
- [ ] **Card styling**: Uses Skeleton UI `.card` class
- [ ] **No console errors**: Open DevTools > Console, check for errors

### 2.2 Empty State (If No Buildings)
If your settlement has no buildings yet:
- [ ] **Message displays**: "No buildings yet. Build your first building to get started!"
- [ ] **Styling is centered** and readable
- [ ] **Card background** is visible

**How to add a building**:
- Use the "Build" button in the QuickActionsBar
- Select a building type (e.g., "House")
- Place it in your settlement

### 2.3 Buildings List (If Buildings Exist)
For each building in the list:
- [ ] **Building name** displays (e.g., "House", "Farm", "Warehouse")
- [ ] **Level display** shows "Level X/Y" format (e.g., "Level 1/5")
- [ ] **Description** shows below name
- [ ] **Health section** visible with:
  - [ ] Health percentage (e.g., "85%")
  - [ ] Health label (e.g., "Excellent Condition")
  - [ ] Health color (see Step 3)
  - [ ] Progress bar
- [ ] **Vertical spacing** between buildings is adequate
- [ ] **No layout overflow** or horizontal scrolling

---

## 🎨 Step 3: Health Display Verification

Test health colors and labels with different building states:

### 3.1 Pristine/Excellent (95-100% health)
If you have a building with high health:
- [ ] **Health text color**: Green (`.text-success-500`)
- [ ] **Health label**: "Pristine" or "Excellent Condition"
- [ ] **Progress bar color**: Green
- [ ] **Progress bar width**: Nearly full (95-100%)

### 3.2 Good (60-79% health)
If you have a moderately damaged building:
- [ ] **Health text color**: Yellow (`.text-warning-500` or `.text-warning-700`)
- [ ] **Health label**: "Good Condition"
- [ ] **Progress bar color**: Yellow
- [ ] **Progress bar width**: 60-79%

### 3.3 Damaged (40-59% health)
If you have a damaged building:
- [ ] **Health text color**: Orange (`.text-warning-700`)
- [ ] **Health label**: "Damaged"
- [ ] **Progress bar color**: Orange
- [ ] **Progress bar width**: 40-59%

### 3.4 Poor/Critical (<40% health)
If you have a critically damaged building:
- [ ] **Health text color**: Red (`.text-error-500`)
- [ ] **Health label**: "Poor Condition" or "Critical"
- [ ] **Progress bar color**: Red
- [ ] **Progress bar width**: <40%

**Note**: You may need to manually damage buildings to test all health states.

---

## 🌓 Step 4: Dark Mode Testing (Your CSS Additions)

You added custom dark mode styles in lines 243-253. Let's verify they work:

### 4.1 Switch to Dark Mode
- Look for theme toggle in the UI (usually in header/navbar)
- Click to switch to dark mode
- Page background should darken

### 4.2 Verify Dark Mode Colors
In dark mode, check BuildingsListPanel:
- [ ] **Card background** is dark and visible
- [ ] **Text is readable** (good contrast)
- [ ] **Health colors work**:
  - [ ] Green health text: Uses `rgb(var(--color-success-500))`
  - [ ] Yellow health text: Uses `rgb(var(--color-warning-500))` or `rgb(var(--color-warning-700))`
  - [ ] Red health text: Uses `rgb(var(--color-error-500))`
- [ ] **Progress bars** visible and color-coded
- [ ] **Buttons** have good contrast

### 4.3 Switch Back to Light Mode
- Toggle theme back to light mode
- [ ] All colors still work correctly
- [ ] No styling glitches

---

## 🔘 Step 5: Modifiers Toggle Testing

If any building has modifiers (e.g., "Production +10%"):

### 5.1 Initial State
- [ ] **"Modifiers (N)" button** visible (N = number of modifiers)
- [ ] **Button is clickable** (shows pointer cursor on hover)
- [ ] **Arrow icon** points right (→) when collapsed
- [ ] **aria-expanded="false"** attribute present

### 5.2 Expand Modifiers
- Click the "Modifiers (N)" button
- [ ] **Modifiers section expands** with slide animation
- [ ] **Arrow icon rotates** to point down (↓)
- [ ] **aria-expanded="true"** attribute updated
- [ ] **Modifiers list displays**:
  - [ ] Each modifier shows name
  - [ ] Each modifier shows description
  - [ ] Each modifier shows value (e.g., "+10%")
- [ ] **Animation is smooth** (no jank)

### 5.3 Collapse Modifiers
- Click the "Modifiers (N)" button again
- [ ] **Modifiers section collapses** with slide animation
- [ ] **Arrow icon rotates back** to right (→)
- [ ] **aria-expanded="false"** attribute updated
- [ ] **Animation is smooth**

### 5.4 Keyboard Navigation
- Tab to the "Modifiers (N)" button
- [ ] **Focus outline visible** (accessibility)
- Press **Enter** key
  - [ ] Section expands/collapses
- Press **Space** key
  - [ ] Section expands/collapses

**Note**: If no buildings have modifiers, the button won't show. This is expected.

---

## 🔲 Step 6: Action Buttons Verification

### 6.1 Upgrade Button

**When should it show?**
- Building level < max level (e.g., Level 1/5)
- Building health > 0%

**Visual Test**:
- [ ] **Button displays**: "Upgrade to Level X" (where X = next level)
- [ ] **Button style**: Primary variant (blue background)
- [ ] **Hover effect**: Button color changes on hover
- [ ] **Cursor**: Pointer cursor on hover

**When should it hide?**
- [ ] **At max level**: Button hidden, replaced with "Max level reached" text
- [ ] **When destroyed** (health = 0%): Button hidden

### 6.2 Repair Button

**When should it show?**
- Building health < 100%

**Visual Test**:
- [ ] **Button displays**: "Repair (X% damage)" where X = 100 - health
- [ ] **Button style**: Warning variant (yellow/orange)
- [ ] **Hover effect**: Button color changes
- [ ] **Damage % correct**: Matches health display (e.g., 85% health → "Repair (15% damage)")

**When should it hide?**
- [ ] **At 100% health**: Button hidden

### 6.3 Demolish Button

**Always shows** (no conditions):
- [ ] **Button displays**: "Demolish"
- [ ] **Button style**: Ghost error variant (red outline, transparent background)
- [ ] **Hover effect**: Background becomes red on hover
- [ ] **Always visible**: Shows even at max level or 100% health

---

## ⚡ Step 7: Functional Testing (Action Buttons)

### 7.1 Prepare DevTools
- **Open Browser DevTools**: Press F12
- **Go to Console tab**: To see console.log messages
- **Go to Network tab**: To see API calls

### 7.2 Test Upgrade Button

**Steps**:
1. Find a building with level < max level
2. Click **"Upgrade to Level X"** button

**Expected Console Output**:
```
Upgrading building: [building-id]
```

**Expected Network Request**:
- **Method**: POST
- **URL**: `/api/structures/[building-id]/upgrade`
- **Status**: **404 Not Found** (endpoint doesn't exist yet - this is OK!)

**Expected User Feedback**:
- [ ] **Alert dialog** shows with error message (e.g., "Failed to upgrade building")
- [ ] **No page crash**
- [ ] **Building list still visible** after error

### 7.3 Test Repair Button

**Steps**:
1. Find a building with health < 100%
2. Click **"Repair (X% damage)"** button

**Expected Console Output**:
```
Repairing building: [building-id]
```

**Expected Network Request**:
- **Method**: POST
- **URL**: `/api/structures/[building-id]/repair`
- **Status**: **404 Not Found** (endpoint doesn't exist yet - this is OK!)

**Expected User Feedback**:
- [ ] **Alert dialog** shows with error message
- [ ] **No page crash**
- [ ] **Building list still visible**

### 7.4 Test Demolish Button

**Steps**:
1. Find any building
2. Click **"Demolish"** button

**Expected Behavior**:
- [ ] **Confirmation dialog** appears:
  ```
  Are you sure you want to demolish [Building Name] (Level X)?
  This action cannot be undone.
  ```
- [ ] **Cancel button** present
- [ ] **OK button** present

**If you click Cancel**:
- [ ] Dialog closes
- [ ] Nothing happens
- [ ] Building still in list

**If you click OK**:

**Expected Console Output**:
```
Demolishing building: [building-id]
```

**Expected Network Request**:
- **Method**: DELETE
- **URL**: `/api/structures/[building-id]`
- **Status**: Check response (may be 200 OK if endpoint exists, or 404)

**If DELETE succeeds** (200 OK):
- [ ] **Building removed** from the list
- [ ] **Buildings count** decreases by 1
- [ ] **No errors** in console

**If DELETE fails** (404 or error):
- [ ] **Alert dialog** shows error message
- [ ] **Building still in list**
- [ ] **No page crash**

---

## 📱 Step 8: Responsive Design Testing

### 8.1 Desktop (1920px)
- [ ] Layout looks good
- [ ] Text is readable
- [ ] Buttons are properly sized
- [ ] No layout issues

### 8.2 Laptop (1366px)
- Resize browser to ~1366px width
- [ ] Layout adapts properly
- [ ] No horizontal scrolling
- [ ] Text remains readable

### 8.3 Tablet (768px)
- Resize to ~768px width
- [ ] Card layout stacks/adapts
- [ ] Buttons are touch-friendly
- [ ] No text cutoff

### 8.4 Mobile (375px)
- Resize to ~375px width (or use mobile emulation)
- [ ] Single column layout
- [ ] All content visible
- [ ] Buttons stacked vertically
- [ ] Text readable without zoom

**Use DevTools Device Toolbar**:
- Press Ctrl+Shift+M (or Cmd+Shift+M on Mac)
- Select different devices (iPhone, iPad, etc.)
- Test all screen sizes

---

## ♿ Step 9: Accessibility Testing

### 9.1 Keyboard Navigation
- **Tab through elements**:
  1. Press Tab repeatedly
  2. [ ] **Focus outline visible** on each interactive element
  3. [ ] **Tab order logical** (top to bottom)
  4. [ ] Can reach:
     - [ ] Modifiers toggle button (if visible)
     - [ ] Upgrade button (if visible)
     - [ ] Repair button (if visible)
     - [ ] Demolish button (always visible)

- **Activate with keyboard**:
  1. Tab to a button
  2. Press **Enter** or **Space**
  3. [ ] **Button activates** (same as click)

### 9.2 Screen Reader Testing (Optional)
If you have a screen reader (NVDA, JAWS, VoiceOver):
- [ ] **Landmarks announced**: "Buildings" section
- [ ] **List announced**: "List with N items"
- [ ] **ARIA labels read**: Each button has descriptive label
- [ ] **Health info read**: "85%, Excellent Condition"
- [ ] **Progressbar announced**: "Progressbar, 85%"

### 9.3 Color Contrast
- Use browser extensions (e.g., axe DevTools, WAVE):
- [ ] **Text contrast** meets WCAG AA (4.5:1 for normal text)
- [ ] **Button contrast** sufficient
- [ ] **Both light and dark modes** pass contrast checks

---

## ✅ Step 10: Final Verification Checklist

### Visual Rendering
- [ ] Component renders without errors
- [ ] Empty state works (if no buildings)
- [ ] Buildings list displays correctly
- [ ] Health indicators show colors and labels
- [ ] Progress bars render with correct widths
- [ ] Modifiers toggle works (if applicable)
- [ ] Action buttons visible based on conditions
- [ ] Dark mode CSS works correctly

### Functional Behavior
- [ ] Upgrade button calls `handleUpgradeBuilding`
- [ ] Repair button calls `handleRepairBuilding`
- [ ] Demolish button shows confirmation dialog
- [ ] Demolish button calls `handleDemolishBuilding`
- [ ] Network requests sent correctly (POST/DELETE)
- [ ] Error handling works (alerts on 404)
- [ ] No page crashes on any action

### Responsive & Accessibility
- [ ] Works on desktop, tablet, mobile
- [ ] Keyboard navigation functional
- [ ] Focus indicators visible
- [ ] ARIA attributes present
- [ ] Color contrast sufficient

---

## 🐛 Troubleshooting

### Issue: Component Not Visible
**Check**:
1. Open DevTools > Elements
2. Search for "BuildingsListPanel" in DOM
3. If not found: Check SettlementDashboard integration (line 527)
4. If found but hidden: Check CSS styles

### Issue: No Buildings Showing
**Possible Causes**:
- Settlement has no buildings (build one using "Build" button)
- API call failed (check Network tab for errors)
- Data structure mismatch (check Console for TypeScript errors)

### Issue: Action Buttons Don't Work
**Check**:
1. Console tab for JavaScript errors
2. Network tab for API requests
3. Action handler functions in SettlementDashboard.svelte (lines 260-324)
4. Session authentication (cookie present in request headers)

### Issue: Dark Mode Colors Wrong
**Check**:
1. Your CSS additions in BuildingsListPanel.svelte (lines 243-253)
2. Skeleton UI theme is applied
3. CSS variables defined in Skeleton theme config
4. No conflicting styles from parent components

### Issue: Animations Not Smooth
**Possible Causes**:
- Browser performance (try in Chrome/Edge)
- Too many elements on page
- CSS conflicts
- Animation duration too short (increase in component)

---

## 📊 Expected Results Summary

### Success Indicators ✅
- BuildingsListPanel renders correctly
- All health states display with correct colors
- Modifiers toggle works smoothly
- Action buttons appear/hide correctly
- API calls triggered (even if 404)
- Error handling prevents crashes
- Dark mode CSS works
- Keyboard navigation functional
- No console errors (except expected 404s)

### Known Expected Failures ⚠️
- **Upgrade API**: 404 Not Found (endpoint not implemented yet)
- **Repair API**: 404 Not Found (endpoint not implemented yet)
- **Delete API**: May be 404 (depends on server implementation)

These are **expected** and will be resolved in later phases.

---

## 🎯 Phase 2 Completion Criteria

Phase 2 is **COMPLETE** when:
- ✅ All visual tests pass
- ✅ All functional tests pass (with expected 404s OK)
- ✅ Responsive design works
- ✅ Accessibility checks pass
- ✅ Dark mode works correctly
- ✅ No unexpected crashes or errors

---

## 🚀 Next Steps After Verification

Once Phase 2 visual verification is complete:

1. **Document Results**: Fill out the PHASE-2-COMPLETION-CHECKLIST.md
2. **Report Issues**: Create a list of any unexpected bugs
3. **Proceed to Backend Mod**: Add `tilePlotSlots` field to API response
4. **Begin Phase 3**: Create ExtractorsGridPanel.svelte

---

## 📝 Notes Section (Fill In During Testing)

### Bugs Found
- [ ] Issue 1: [Description]
- [ ] Issue 2: [Description]

### Visual Improvements Needed
- [ ] Improvement 1: [Description]
- [ ] Improvement 2: [Description]

### Performance Issues
- [ ] Issue 1: [Description]

### Browser Compatibility
- [ ] Chrome: [Pass/Fail + Notes]
- [ ] Firefox: [Pass/Fail + Notes]
- [ ] Edge: [Pass/Fail + Notes]
- [ ] Safari: [Pass/Fail + Notes] (if available)

---

**Verification Completed By**: [Your Name]  
**Date**: [Date]  
**Time Spent**: [Duration]  
**Overall Result**: [Pass/Fail + Summary]
