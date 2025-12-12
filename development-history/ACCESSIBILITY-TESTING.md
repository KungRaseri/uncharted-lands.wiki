# Accessibility Testing Guide - Settlement Dashboard

This document provides comprehensive testing procedures for ensuring WCAG 2.1 AA compliance for the Settlement Dashboard UI.

## Table of Contents

1. [Keyboard Navigation Testing](#keyboard-navigation-testing)
2. [Screen Reader Testing](#screen-reader-testing)
3. [Focus Indicator Verification](#focus-indicator-verification)
4. [Color Contrast Testing](#color-contrast-testing)
5. [Touch Target Verification](#touch-target-verification)

---

## Keyboard Navigation Testing

### Overview

All interactive elements must be accessible via keyboard alone, with logical tab order and clear focus indicators.

### Test Procedures

#### 1. Tab Order Verification

**Test Steps:**

1. Navigate to Settlement Dashboard page
2. Press `Tab` key repeatedly to move forward through all interactive elements
3. Press `Shift+Tab` to move backward through elements

**Expected Tab Order:**

1. Skip-to-content link (visible on focus)
2. Layout preset selector (if present)
3. Quick Actions Bar buttons (left to right):
   - Build button
   - Collect Resources button
   - Upgrade button
   - Repair button
   - Aid Civilians button
4. Dashboard panels (top-to-bottom, left-to-right based on layout):
   - Panel collapse/expand buttons
   - Panel-specific interactive elements
5. Any footer/navigation elements

**Pass Criteria:**

- [ ] Tab order follows logical reading order
- [ ] No keyboard traps (can tab out of all elements)
- [ ] Focus never gets lost
- [ ] All interactive elements are reachable

#### 2. Keyboard Shortcuts

**Global Shortcuts:**

- `B` - Open Build menu
- `C` - Collect Resources
- `U` - Open Upgrade menu
- `R` - Open Repair interface
- `A` - Open Aid interface
- `M` - Toggle Map view

**Test Steps:**

1. Navigate to Settlement Dashboard
2. Press each keyboard shortcut key
3. Verify appropriate action triggers
4. Ensure shortcuts work regardless of focus position (except when typing in inputs)

**Pass Criteria:**

- [ ] All shortcuts trigger correct actions
- [ ] Shortcuts announce action to screen readers
- [ ] Shortcuts do not conflict with browser shortcuts
- [ ] Shortcuts are disabled when focus is in text input fields

#### 3. Enter/Space Activation

**Test Steps:**

1. Tab to each button element
2. Press `Enter` key
3. Tab back and press `Space` key

**Pass Criteria:**

- [ ] Both `Enter` and `Space` activate buttons
- [ ] Activation triggers same result as mouse click
- [ ] Visual feedback provided on activation

#### 4. Escape Key Behavior

**Test Steps:**

1. Open any modal/dropdown from dashboard
2. Press `Escape` key

**Pass Criteria:**

- [ ] Modals/dropdowns close on Escape
- [ ] Focus returns to triggering element
- [ ] No content is lost

---

## Screen Reader Testing

### Supported Screen Readers

- **NVDA** (Windows) - Primary
- **JAWS** (Windows) - Secondary
- **Narrator** (Windows) - Basic compatibility

### NVDA Testing Procedures

#### Setup

1. Download NVDA from https://www.nvaccess.org/
2. Install and restart computer
3. Press `Ctrl+Alt+N` to start NVDA
4. Use `Insert+Q` to quit NVDA

#### Test Script

**1. Page Structure Navigation**

```
Test Steps:
1. Open Settlement Dashboard
2. Press 'H' to navigate by headings
3. Verify all panels have proper heading hierarchy

Pass Criteria:
- [ ] Dashboard has h1 heading
- [ ] Each panel has h2 heading
- [ ] Sub-sections have h3 headings
- [ ] No heading levels skipped
```

**2. Landmark Navigation**

```
Test Steps:
1. Press 'D' to navigate by landmarks
2. Verify proper landmark structure

Expected Landmarks:
- Main content (role="main")
- Navigation (role="navigation" - Quick Actions)
- Individual panels (role="region" with aria-label)

Pass Criteria:
- [ ] All major sections have landmarks
- [ ] Landmarks have descriptive names
- [ ] Can navigate between landmarks with 'D' key
```

**3. Skip-to-Content Link**

```
Test Steps:
1. Navigate to dashboard
2. Press Tab once
3. NVDA should announce: "Skip to main content, link"
4. Press Enter

Pass Criteria:
- [ ] Link is announced as first interactive element
- [ ] Link text is clear and descriptive
- [ ] Activating link moves focus to main content
- [ ] Main content is properly announced after skip
```

**4. Button Announcements**

```
Test Steps:
1. Tab to Quick Actions Bar
2. Listen to each button announcement

Expected Announcements:
- "Build new structure, button, B shortcut"
- "Collect available resources, button, C shortcut"
- "Upgrade existing structure, button, U shortcut"
- "Repair damaged structure, button, R shortcut"
- "Aid civilians in need, button, A shortcut"

Pass Criteria:
- [ ] All buttons announced with role
- [ ] Button purpose is clear from label
- [ ] Keyboard shortcuts are announced
- [ ] Button states (pressed/expanded) are announced if applicable
```

**5. Live Region Announcements**

```
Test Steps:
1. Perform action using keyboard shortcut (e.g., press 'B')
2. Listen for NVDA announcement

Expected Behavior:
- Action confirmation announced automatically
- Example: "Opening build menu"

Pass Criteria:
- [ ] Actions are announced via aria-live region
- [ ] Announcements are polite (don't interrupt)
- [ ] Announcements are clear and concise
- [ ] Multiple rapid actions don't queue excessively
```

**6. Panel Navigation**

```
Test Steps:
1. Navigate to each dashboard panel
2. Verify panel structure is announced

Expected Announcements:
- Panel heading with name
- Panel content description
- Interactive elements within panel

Pass Criteria:
- [ ] Panel purpose is clear from announcement
- [ ] All interactive elements are reachable
- [ ] Collapsed panels announce state
- [ ] Expanding panel announces new content
```

### JAWS Testing Procedures

JAWS testing follows similar procedures to NVDA with these key differences:

**JAWS-Specific Commands:**

- `Insert+F5` - List of forms
- `Insert+F6` - List of headings
- `Insert+F7` - List of links
- `Insert+Ctrl+;` - List of buttons

**Test Focus:**

1. Verify all interactive elements appear in respective lists
2. Test virtual buffer navigation
3. Verify forms mode activates properly for inputs
4. Test table navigation if tables present

---

## Focus Indicator Verification

### WCAG 2.1 AA Requirements

- **Minimum contrast ratio:** 3:1 against adjacent colors
- **Visible focus indicator** on all interactive elements
- **Persistent focus** - doesn't disappear during interaction

### Test Procedures

#### 1. Visual Focus Indicators

**Test Steps:**

1. Navigate with keyboard through all interactive elements
2. Take screenshots of each focused element
3. Use color picker to verify contrast

**Elements to Test:**

- Quick Actions buttons
- Panel collapse/expand buttons
- Links within panels
- Form inputs (if present)
- Select dropdowns
- Custom controls

**Pass Criteria:**

- [ ] All interactive elements have visible focus indicator
- [ ] Focus indicator has 3:1 contrast with background
- [ ] Focus indicator has 3:1 contrast with unfocused state
- [ ] Focus style is consistent across similar elements

#### 2. Focus Indicator Measurement

**Tools:**

- Chrome DevTools Color Picker
- WebAIM Contrast Checker (https://webaim.org/resources/contrastchecker/)
- WCAG Color Contrast Analyzer

**Measurement Process:**

```
For each interactive element:

1. Focus the element using keyboard
2. Open Chrome DevTools (F12)
3. Inspect focused element
4. Use color picker to get:
   - Background color of element
   - Color of focus ring/outline
   - Adjacent background color

5. Enter colors into contrast checker
6. Verify ratio is ≥ 3:1

Document Results:
Element: [Name]
Background: [Hex color]
Focus Indicator: [Hex color]
Contrast Ratio: [X:1]
Pass/Fail: [✓/✗]
```

#### 3. Focus Order Testing

**Test Steps:**

1. Tab through all elements
2. Map actual focus order
3. Compare to visual layout

**Pass Criteria:**

- [ ] Focus order matches visual layout
- [ ] Focus order is logical (left-to-right, top-to-bottom)
- [ ] No unexpected focus jumps
- [ ] Modal/dropdown focus is trapped appropriately

---

## Color Contrast Testing

### WCAG 2.1 AA Requirements

- **Normal text:** 4.5:1 contrast ratio
- **Large text (18pt+ or 14pt+ bold):** 3:1 contrast ratio
- **UI components:** 3:1 contrast ratio

### Test Tools

- Chrome DevTools Accessibility Panel
- axe DevTools Extension
- WAVE Browser Extension
- WebAIM Contrast Checker

### Test Procedures

#### 1. Automated Scanning

**Using axe DevTools:**

```
1. Install axe DevTools extension
2. Open Settlement Dashboard
3. Open DevTools > axe DevTools tab
4. Click "Scan ALL of my page"
5. Review "Contrast" issues
6. Fix any failures
```

**Using WAVE:**

```
1. Install WAVE extension
2. Navigate to Settlement Dashboard
3. Click WAVE icon
4. Review "Contrast Errors" section
5. Click each error for details
```

#### 2. Manual Testing

**Elements to Test:**

- Panel headings
- Body text within panels
- Button labels
- Icon-only buttons (must have 3:1)
- Placeholder text
- Error messages
- Success messages

**Test Procedure:**

```
For each text element:

1. Identify foreground color
2. Identify background color
3. Use WebAIM checker:
   - Enter foreground hex
   - Enter background hex
   - Note AA result for normal/large text

4. Document:
   Element: [Name]
   FG: [Hex] BG: [Hex]
   Ratio: [X:1]
   Required: [4.5:1 or 3:1]
   Result: [Pass/Fail]
```

---

## Touch Target Verification

### WCAG 2.1 AA Requirements

- **Minimum touch target size:** 44x44 CSS pixels
- **Adequate spacing** between targets

### Test Procedures

#### 1. Touch Target Size

**Elements to Measure:**

- Quick Actions buttons
- Panel collapse/expand buttons
- Links
- Form controls

**Measurement Process:**

```
Using Chrome DevTools:

1. Right-click element > Inspect
2. In Computed panel, check:
   - Width: [X]px
   - Height: [Y]px
   - Padding: included in above

3. Verify: width ≥ 44px AND height ≥ 44px

Document:
Element: [Name]
Width: [X]px
Height: [Y]px
Pass (≥44x44): [✓/✗]
```

#### 2. Touch Target Spacing

**Test Steps:**

1. Measure distance between adjacent interactive elements
2. Verify at least 8px spacing or elements ≥44x44px

**Pass Criteria:**

- [ ] All touch targets are ≥44x44px
- [ ] Adequate spacing prevents mis-taps
- [ ] Mobile view maintains target sizes

---

## Testing Checklist

### Pre-Release Verification

- [ ] All keyboard navigation tests pass
- [ ] NVDA testing complete - no critical issues
- [ ] JAWS testing complete (if available)
- [ ] All focus indicators meet 3:1 contrast
- [ ] All text meets 4.5:1 contrast (normal) or 3:1 (large)
- [ ] All touch targets meet 44x44px minimum
- [ ] Automated axe scan shows 0 critical issues
- [ ] WAVE scan shows 0 critical contrast errors
- [ ] Skip-to-content link functions properly
- [ ] All ARIA live regions announce correctly
- [ ] Keyboard shortcuts work as documented
- [ ] No keyboard traps exist
- [ ] Focus order is logical on all screen sizes

### Test on Multiple Viewports

- [ ] Desktop (1920x1080) - All tests pass
- [ ] Tablet (768x1024) - All tests pass
- [ ] Mobile (375x667) - All tests pass
- [ ] Mobile landscape (667x375) - All tests pass

---

## Issue Tracking

When accessibility issues are found, document them using this template:

```markdown
### Issue: [Brief Description]

**Severity:** [Critical / High / Medium / Low]

**WCAG Criterion:** [e.g., 1.4.3 Contrast (Minimum)]

**Location:** [Page/Component/Element]

**Description:**
[Detailed description of the issue]

**Steps to Reproduce:**

1. [Step 1]
2. [Step 2]
3. [etc]

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Proposed Fix:**
[How to fix the issue]

**Screenshot/Recording:**
[If applicable]
```

---

## Resources

### Testing Tools

- **NVDA:** https://www.nvaccess.org/
- **axe DevTools:** https://www.deque.com/axe/devtools/
- **WAVE:** https://wave.webaim.org/extension/
- **Contrast Checker:** https://webaim.org/resources/contrastchecker/
- **WCAG Guidelines:** https://www.w3.org/WAI/WCAG21/quickref/

### Learning Resources

- **WebAIM:** https://webaim.org/
- **A11y Project:** https://www.a11yproject.com/
- **MDN Accessibility:** https://developer.mozilla.org/en-US/docs/Web/Accessibility

---

## Automated Testing Integration

### Playwright Accessibility Tests

The project includes automated accessibility tests using `@axe-core/playwright`:

```typescript
// Example test in tests/e2e/accessibility.spec.ts
test('Settlement Dashboard meets WCAG 2.1 AA', async ({ page }) => {
	await page.goto('/settlement/123');
	const results = await new AxeBuilder({ page })
		.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
		.analyze();

	expect(results.violations).toEqual([]);
});
```

Run accessibility tests:

```bash
npm run test:a11y
```

---

## Notes

- This testing guide should be performed before each major release
- New components must be tested before merging
- Screen reader testing requires Windows environment
- Document all test results in the test log
- Update this guide as new features are added
