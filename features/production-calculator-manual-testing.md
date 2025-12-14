# Production Calculator - Manual Testing Plan

> **Feature**: Production Rate Calculations (Finding 4)  
> **Test Phase**: Step 8 - Manual Testing  
> **Status**: ⏸️ Ready to Execute  
> **Created**: December 14, 2025

---

## Overview

**Purpose**: Validate that production calculations work correctly in the actual game UI after completing all automated tests.

**Automated Test Results**:
- ✅ Server unit tests: All passing
- ✅ Client unit tests: 12/12 passing (100%)
- ✅ Production formula validated
- ✅ Graceful degradation (50% fallback) confirmed

**What We're Testing**: Real-world user scenarios in the settlement management UI

---

## Prerequisites

### Start Development Environment

**Terminal 1 - Server**:
```powershell
cd server
npm run dev
# Expected: Server running on http://localhost:3001
```

**Terminal 2 - Client**:
```powershell
cd client
npm run dev
# Expected: Client running on http://localhost:5173
```

**Verify**:
- [ ] Server health endpoint responds: `http://localhost:3001/health`
- [ ] Client loads without errors
- [ ] Can authenticate and access game UI

---

## Test Scenarios

### Scenario 1: Basic Production Display

**Objective**: Verify production rates display correctly for a simple settlement

**Setup**:
1. Log in to game
2. Navigate to settlement management screen
3. Create new settlement OR select existing settlement with 1-2 extractors

**Test Steps**:
1. View resource panel production rates
2. Identify FARM structure (Level 1)
3. Check displayed production rate

**Expected Results**:
- [ ] Production rate displayed (e.g., "+60 food/min" or similar)
- [ ] Rate matches formula: `baseRate (10) × quality (tile-dependent) × level (1) × health (100%) × 60 ticks`
- [ ] UI shows breakdown/tooltip with calculation details
- [ ] No console errors

**Actual Results**:
```
Production Rate: ___________
Tooltip Details: ___________
Console Errors: ___________
Notes: ___________
```

---

### Scenario 2: Variable Tile Quality

**Objective**: Verify production scales with tile quality

**Setup**:
1. Find or create settlement with multiple FARM structures on different quality tiles
2. Note tile quality values (check map overlay or tile info)

**Test Steps**:
1. View production for FARM on high-quality tile (e.g., foodQuality: 80)
2. View production for FARM on low-quality tile (e.g., foodQuality: 30)
3. Compare displayed rates

**Expected Results**:
- [ ] High-quality tile shows higher production (e.g., 10 × 0.8 × 1 × 1 × 60 = 48/min)
- [ ] Low-quality tile shows lower production (e.g., 10 × 0.3 × 1 × 1 × 60 = 18/min)
- [ ] Tooltip shows quality percentage
- [ ] Calculations mathematically correct

**Actual Results**:
```
High Quality (80%):
  Expected: ___________
  Actual: ___________

Low Quality (30%):
  Expected: ___________
  Actual: ___________

Notes: ___________
```

---

### Scenario 3: Structure Levels

**Objective**: Verify production scales with structure level

**Setup**:
1. Find settlement with upgradeable FARM
2. Note current level and production rate

**Test Steps**:
1. Record production rate at Level 1
2. Upgrade structure to Level 2
3. Check new production rate
4. Compare values

**Expected Results**:
- [ ] Level 2 production = Level 1 production × 2
- [ ] Tooltip shows level multiplier
- [ ] UI updates immediately after upgrade
- [ ] No visual glitches

**Actual Results**:
```
Level 1 Production: ___________
Level 2 Production: ___________
Multiplier: ___________
Notes: ___________
```

---

### Scenario 4: Structure Health/Damage

**Objective**: Verify damaged structures produce less

**Setup**:
1. Find settlement with FARM structure
2. Note current health and production
3. Trigger disaster OR manually damage structure (if dev tools available)

**Test Steps**:
1. Record production at 100% health
2. Damage structure to 50% health
3. Check new production rate
4. Repair structure to 100%
5. Verify production returns to original

**Expected Results**:
- [ ] 50% health = 50% production
- [ ] Tooltip shows health penalty
- [ ] Visual indicator for damaged structure
- [ ] Production restores after repair

**Actual Results**:
```
100% Health Production: ___________
50% Health Production: ___________
Restored Production: ___________
Notes: ___________
```

---

### Scenario 5: Missing Tile Data (Fallback Behavior)

**Objective**: Verify graceful degradation when tile data unavailable

**Setup**:
1. Use browser dev tools to simulate API failure
2. OR find settlement with missing tile associations

**Test Steps**:
1. Open Network tab in dev tools
2. Block requests to tile data endpoint (if applicable)
3. Refresh settlement view
4. Check production display

**Expected Results**:
- [ ] Production still displays (doesn't crash)
- [ ] Uses 50% fallback quality
- [ ] Production = baseRate × 0.5 × level × health × 60
- [ ] Tooltip indicates "estimated" or "fallback" quality
- [ ] Warning message (optional): "Tile data unavailable, using estimates"

**Actual Results**:
```
Production Displayed: ___________
Fallback Quality Used: ___________
User Feedback: ___________
Console Errors: ___________
Notes: ___________
```

---

### Scenario 6: API Error Handling

**Objective**: Verify graceful degradation when API fails

**Setup**:
1. Use browser dev tools Network tab
2. Prepare to block/throttle API requests

**Test Steps**:
1. Block `/api/game-config/production-rates` endpoint
2. Navigate to settlement management
3. Observe production display behavior
4. Unblock endpoint
5. Refresh and verify normal behavior

**Expected Results**:
- [ ] UI doesn't crash when API fails
- [ ] Production calculations use fallback (50% quality)
- [ ] User sees some indication of degraded mode (optional)
- [ ] System recovers when API available again
- [ ] No data corruption or stuck states

**Actual Results**:
```
During API Failure:
  Production: ___________
  User Feedback: ___________
  Errors: ___________

After Recovery:
  Production: ___________
  Behavior: ___________
```

---

### Scenario 7: Multiple Resource Types

**Objective**: Verify calculations work for all 5 base resources

**Setup**:
1. Find/create settlement with diverse extractors:
   - FARM (food)
   - WELL/WATER_PUMP (water)
   - LUMBER_MILL (wood)
   - QUARRY (stone)
   - MINE (ore)

**Test Steps**:
1. View production panel
2. Check production rate for each resource type
3. Verify each uses correct baseRate

**Expected Results**:
- [ ] Food: baseRate 10 (from API)
- [ ] Water: baseRate 15 (from API)
- [ ] Wood: baseRate 8 (from API)
- [ ] Stone: baseRate 6 (from API)
- [ ] Ore: baseRate 4 (from API)
- [ ] Each multiplied correctly by quality/level/health
- [ ] Tooltip shows resource-specific calculations

**Actual Results**:
```
Food:  Expected: ___ Actual: ___
Water: Expected: ___ Actual: ___
Wood:  Expected: ___ Actual: ___
Stone: Expected: ___ Actual: ___
Ore:   Expected: ___ Actual: ___

Notes: ___________
```

---

### Scenario 8: Production Aggregation

**Objective**: Verify multiple extractors of same type aggregate correctly

**Setup**:
1. Create settlement with 3 FARM structures
2. Note individual production rates

**Test Steps**:
1. Check individual FARM production rates
2. Check total food production
3. Manually calculate expected total
4. Compare

**Expected Results**:
- [ ] Total = Sum of all individual FARM productions
- [ ] UI shows both individual and aggregated values
- [ ] Aggregation updates when structure added/removed
- [ ] No rounding errors or accumulation issues

**Actual Results**:
```
FARM 1: ___________
FARM 2: ___________
FARM 3: ___________
Total Expected: ___________
Total Actual: ___________
Notes: ___________
```

---

### Scenario 9: Real-Time Updates

**Objective**: Verify production rates update in real-time via Socket.IO

**Setup**:
1. Open settlement management
2. Keep production panel visible
3. Trigger changes (upgrade, damage, etc.)

**Test Steps**:
1. Upgrade structure
2. Observe production panel
3. Note update speed/smoothness

**Expected Results**:
- [ ] Production updates without page refresh
- [ ] Update happens within 1-2 seconds
- [ ] No flickering or visual glitches
- [ ] Socket.IO events visible in dev tools Network → WS

**Actual Results**:
```
Update Speed: ___________
Visual Quality: ___________
Socket Events: ___________
Notes: ___________
```

---

### Scenario 10: Edge Cases

**Objective**: Test unusual/edge case scenarios

**Test Cases**:
1. **No extractors**: Settlement with only buildings
2. **Only damaged extractors**: All structures <50% health
3. **Very high level**: Structure at max level (if applicable)
4. **Mixed conditions**: Some damaged, some high-level, various qualities

**Expected Results**:
- [ ] No extractors = 0 production (no crashes)
- [ ] All damaged = reduced but still calculated production
- [ ] Max level = highest multiplier applied
- [ ] Mixed conditions = each calculated independently

**Actual Results**:
```
No Extractors: ___________
All Damaged: ___________
Max Level: ___________
Mixed: ___________
```

---

## Known Issues to Watch For

Based on implementation analysis, watch for these potential issues:

1. **Caching Issues**:
   - Module-level cache may not invalidate when API rates change
   - If base rates update, may need page refresh

2. **TypeScript Type Mismatches**:
   - UI may show extra properties from database
   - Mock data vs. real data structure differences

3. **Rounding/Precision**:
   - Production calculations use decimals, UI may round
   - Check for accumulation of rounding errors

4. **Performance**:
   - Many extractors (20+) may slow calculations
   - Real-time updates may lag with large settlements

---

## Success Criteria

**Minimum Requirements** (Must Pass):
- [ ] All 10 scenarios complete without crashes
- [ ] Production formulas mathematically correct in UI
- [ ] Graceful degradation works (API errors, missing tiles)
- [ ] Real-time updates functional

**Nice to Have**:
- [ ] Performance acceptable (<100ms calculations)
- [ ] UI feedback clear and helpful
- [ ] No console warnings/errors
- [ ] Tooltips informative and accurate

---

## Issues Found

Use this section to document any bugs/issues discovered during testing:

### Issue 1: [Title]
- **Scenario**: ___________
- **Expected**: ___________
- **Actual**: ___________
- **Severity**: Critical / High / Medium / Low
- **Steps to Reproduce**: ___________
- **Screenshots/Logs**: ___________

### Issue 2: [Title]
(Repeat as needed)

---

## Test Results Summary

**Date Tested**: ___________  
**Tester**: ___________  
**Environment**:
- Server Version: ___________
- Client Version: ___________
- Browser: ___________

**Overall Result**: ✅ PASS / 🚧 PARTIAL / ❌ FAIL

**Scenarios Passed**: ___/10  
**Critical Issues**: ___  
**Minor Issues**: ___

**Recommendation**: 
- [ ] Ready for production
- [ ] Needs minor fixes
- [ ] Needs major fixes
- [ ] Requires redesign

**Next Steps**: ___________

---

## Notes

- Remember to test with different browsers (Chrome, Firefox, Edge)
- Test on different screen sizes if possible
- Check accessibility features (keyboard navigation, screen readers)
- Document any unexpected behavior, even if not critical

---

**Document Status**: ⏸️ Ready for Execution  
**Created**: December 14, 2025  
**Last Updated**: December 14, 2025
