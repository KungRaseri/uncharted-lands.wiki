# Issue Template

> **Purpose**: Track bugs, feature requests, and improvements  
> **Instructions**: Copy this template for each new issue

---

## Issue: Resource Panel net/hr showing +0/hr

**Type**: 🐛 Bug  
**Priority**: 🔥 High  
**Status**: ✅ Resolved  
**Reported By**: KungRaseri  
**Date**: 2025-12-16  
**Resolved**: 2025-12-19

---

## Description

The resource panel values for net/hr are still showing +0/hr. Both the production and consumption rates are displaying as +-0/hr instead of the actual calculated values.

---

## For Bug Reports

### Steps to Reproduce

1. Go to a settlement page
2. See the resources panel
3. Notice net/hr values are +0/hr

### Expected Behavior

The value should be the difference of Production/hr and Consumption/hr. The production and consumption rates should display actual calculated values based on extractors, population, and structures.

### Actual Behavior

Both the production and consumption are just +-0/hr, showing no resource flow is happening.

### Environment

- **OS**: Windows 11
- **Browser**: Firefox
- **Client Version**: [Current]
- **Server Version**: [Current]

### Error Messages / Logs

```text
Nothing pertaining to this bug
```

---

## Technical Details

### Affected Components

- [x] Client (Frontend)
- [x] Server (Backend)
- [ ] Database
- [x] Socket.IO (Real-time)
- [x] Game Loop
- [ ] Other: ___________

### Related Files

- `client/src/lib/components/game/panels/ResourcePanel.svelte`
- `client/src/lib/stores/game/resources.svelte.ts`
- `client/src/lib/utils/resource-production.ts`
- `server/src/game/resource-calculator.ts`
- `server/src/utils/resource-production.ts`
- `server/src/data/resources.ts`

### GDD Reference

- Section: 3.1 Resource System
- Page: GDD-03-Core-Systems.md
- Relevant sections: Production System, Consumption System

---

## Notes

### Related Issues

- May be related to building-upgrade.md (UI reactivity issues)

### Additional Comments

Possible causes:

- Might be related to the production/consumption calculation in the game loop
- Could be a Socket.IO event not firing
- Possibly a store initialization issue

---

## Resolution

**Fixed By**: GitHub Copilot  
**Date**: 2025-12-19  
**See**: [FIXES-APPLIED-DEC19.md](./FIXES-APPLIED-DEC19.md)

### Solution Summary

**Root Cause**: Client-side conversion logic used hardcoded `RESOURCE_INTERVAL_SEC` value that didn't match server configuration.

**Fix Applied**:
1. **Server**: Convert interval-based rates to per-hour before emitting `resource-update` event
2. **Client**: Remove conversion logic, directly display rates from server
3. **Architecture**: Server owns timing configuration, client doesn't need to know

**Files Modified**:
- `server/src/events/handlers.ts` (lines 302-327)
- `client/src/lib/stores/game/resources.svelte.ts` (lines 97-116, removed import line 13)

**Result**: Resource rates now display correctly on page load (+14,834/hr instead of +0/hr)

---

**Created**: 2025-12-16  
**Last Updated**: 2025-12-19  
**Resolved**: 2025-12-19
