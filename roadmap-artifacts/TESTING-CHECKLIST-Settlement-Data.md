# Settlement Data & Socket.IO - Testing Checklist

> **Status**: Ready for Testing  
> **Date**: December 4, 2025  
> **Estimated Time**: 30 minutes

---

## 🚀 Quick Start

### Step 1: Restart Backend Server ⚠️ **REQUIRED**

```powershell
# Navigate to server directory
cd server

# Stop current server (Ctrl+C if running)
# Restart server
npm run dev
```

**Why?** Database schema changes (added population relation) require server restart.

**Verify**: Check server logs for "Server running on port 3001" (or your configured port).

---

## ✅ Manual Testing Checklist

### Test 1: Socket.IO Auto-Connection

**Steps**:

1. Open browser to http://localhost:5173/game
2. Open DevTools Console (F12 → Console tab)
3. Navigate to any settlement page

**Expected Logs** (in order):

```
[GAME LAYOUT] Auto-connecting Socket.IO with session token
[GAME LAYOUT] Socket.IO auto-connect triggered
```

**Expected UI**:

- [ ] Socket status indicator shows "Connected" (green)
- [ ] NOT showing "Connect" button

**If Failed**: Check that sessionToken exists in PageData (verify authentication).

---

### Test 2: Resources Store Initialization

**Steps**:

1. Stay on settlement page
2. Check DevTools Console for initialization logs

**Expected Logs**:

```
[SETTLEMENT PAGE] Initializing stores from server data...
[SETTLEMENT PAGE] Settlement data: {storage: {...}, population: {...}}
[ResourcesStore] Initializing from server data for settlement: abc123
[ResourcesStore] Storage data: {food: 50, water: 45, ...}
[ResourcesStore] Initialized resources for settlement: abc123
[ResourcesStore] Current resources map size: 1
```

**Expected UI**:

- [ ] Food shows real value (e.g., 50 / 1000) NOT ~~0 / 1000~~
- [ ] Water shows real value (e.g., 45 / 1000)
- [ ] Wood, Stone, Ore show real values

**If Failed**:

- Check that settlement.storage exists in API response
- Verify backend query includes `storage: true`

---

### Test 3: Population Store Initialization

**Steps**:

1. Stay on settlement page
2. Check DevTools Console

**Expected Logs**:

```
[PopulationStore] Initializing from server data for settlement: abc123
[PopulationStore] Initialized population for settlement: abc123
[PopulationStore] Current settlements map size: 1
```

**Expected UI**:

- [ ] Population shows real value (e.g., 10 / 100) NOT ~~0 / 0~~
- [ ] Happiness shows real value (e.g., 50%)
- [ ] Happiness description shows (e.g., "Content")

**If Failed**:

- Check that settlement.population exists in API response
- Verify backend query includes `population: true`
- Check backend schema has population relation

---

### Test 4: Real-Time Socket.IO Updates

**Steps**:

1. Keep settlement page open
2. Watch resource values in UI
3. Wait 5-10 seconds
4. Check Console for Socket.IO events

**Expected Logs** (every 1-2 seconds):

```
[Socket.IO] Received resource-update event
[Socket.IO] Received resource-tick event
```

**Expected UI**:

- [ ] Food value increments automatically (50 → 51 → 52)
- [ ] Water value increments automatically
- [ ] Values update WITHOUT page refresh

**If Failed**:

- Check Socket.IO connection status (must be "Connected")
- Verify backend game loop is running
- Check browser DevTools → Network → WS tab for WebSocket connection

---

### Test 5: Multi-Settlement State Management

**Steps**:

1. Navigate to first settlement
2. Note resource values (e.g., Food: 50)
3. Navigate to different settlement
4. Note resource values (e.g., Food: 120)
5. Return to first settlement

**Expected Behavior**:

- [ ] Each settlement shows different values
- [ ] Values are NOT mixed between settlements
- [ ] Console shows: `Current resources map size: 2`
- [ ] Returning to settlement shows same values (not reset)

**If Failed**:

- Check that store uses Map keyed by settlementId
- Verify initializeFromServerData uses correct settlementId

---

## 🧪 E2E Test Validation

### Run Resources Tests

```powershell
cd client
npm run test:e2e -- resources.spec.ts
```

**Expected**:

- [ ] ✅ All resource tests pass
- [ ] No failures related to "resources showing 0"

### Run Full E2E Suite

```powershell
npm run test:e2e
```

**Expected**:

- [ ] ✅ Disaster tests pass (now that Socket.IO connects)
- [ ] ✅ Settlement tests pass (now that data loads)
- [ ] No NEW failures introduced

**If Tests Fail**:

1. Check test-results folder for screenshots
2. Check Playwright trace for detailed error
3. Document failures in GitHub issue

---

## 🐛 Common Issues & Fixes

### Issue 1: "No storage data available"

**Symptom**: Console shows warning: `[SETTLEMENT PAGE] No storage data available`

**Cause**: Backend API not returning storage

**Fix**:

- Verify `storage: true` in settlements.ts query
- Check database has SettlementStorage record for settlement

### Issue 2: "No population data available"

**Symptom**: Console shows warning: `[SETTLEMENT PAGE] No population data available`

**Cause**: Backend API not returning population OR schema relation missing

**Fix**:

- Verify `population: true` in settlements.ts query
- Verify schema.ts has population relation in settlementsRelations
- Restart backend server (schema changes require restart)

### Issue 3: Socket.IO "Connect" button still visible

**Symptom**: Manual connect button appears instead of "Connected" indicator

**Cause**: Socket.IO not auto-connecting

**Fix**:

- Check that game/+layout.svelte has socketStore.connect() in onMount
- Verify data.sessionToken exists (authentication required)
- Check browser console for connection errors

### Issue 4: Resources show zeros

**Symptom**: Resources display 0 / 1000 despite logs showing initialization

**Cause**: Component not reading from store correctly

**Fix**:

- Verify component calls resourcesStore.getResources(settlementId)
- Check that settlementId matches store key
- Verify component re-renders when store updates (Svelte reactivity)

### Issue 5: Real-time updates not working

**Symptom**: Values don't increment automatically

**Cause**: Socket.IO events not received OR listeners not attached

**Fix**:

- Check Socket.IO connection status
- Verify resourcesStore.initializeListeners() called
- Check backend game loop is emitting events
- Check DevTools → Network → WS for WebSocket messages

---

## ✅ Success Criteria

**ALL of these must be true**:

- [x] Backend server restarted successfully
- [ ] Socket.IO shows "Connected" status
- [ ] Resources show real values (not 0)
- [ ] Population shows real values (not 0)
- [ ] Real-time updates working (values increment)
- [ ] Multiple settlements work correctly
- [ ] E2E tests pass (or failures documented)
- [ ] No console errors

---

## 📋 Next Steps After Testing

### If All Tests Pass ✅

1. **Update Implementation Tracker**:
   - Mark #1 (Settlement Data Loading) as ✅ Complete
   - Mark #3 (Socket.IO Real-time Updates) as ✅ Complete

2. **Clean Up Code**:
   - Review console.log statements (keep or remove)
   - Remove any TODO comments
   - Run linting: `npm run lint`

3. **Create PR**:
   - Title: "Fix: Settlement Data Loading & Socket.IO Integration"
   - Reference: IMPLEMENTATION-Settlement-Data-Socket-COMPLETE.md
   - Include testing results

4. **Continue with Artifacts**:
   - Return to ARTIFACT-02 (E2E Test Coverage)
   - Now that data loading works, E2E tests should be viable

### If Tests Fail ❌

1. **Document Failures**:
   - Which test failed
   - Expected vs. actual behavior
   - Console errors (if any)
   - Screenshots/videos if available

2. **Debug**:
   - Use diagnostic logs to trace issue
   - Check browser DevTools → Network tab
   - Verify database has correct data

3. **Ask for Help**:
   - Share test results
   - Share console logs
   - Share network activity

---

**Testing Started**: **\*\***\_**\*\***  
**Testing Completed**: **\*\***\_**\*\***  
**Result**: ✅ Pass / ❌ Fail  
**Notes**: **\*\*\*\***\*\*\*\***\*\*\*\***\_\_\_**\*\*\*\***\*\*\*\***\*\*\*\***
