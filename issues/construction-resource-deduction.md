# Issue: Building/Extractor construction doesn't remove resources

**Type**: 🐛 Bug  
**Priority**: 🔥 High  
**Status**: 📋 Open  
**Reported By**: KungRaseri  
**Date**: 2025-12-16

---

## Description

When building structures (both buildings and extractors), the required resources are not deducted from the player's settlement storage. The structure is created successfully, but the resource costs are never removed, allowing players to build unlimited structures without consuming any resources.

This completely breaks the game's resource economy and progression system.

---

## Bug Report

### Steps to Reproduce

1. Go to a settlement with resources in storage (e.g., 1000 wood, 500 stone, 200 ore)
2. Note current resource amounts
3. Build a structure that requires resources (e.g., Workshop costs 60 wood, 60 stone, 30 ore)
4. Observe resources after construction completes

### Expected Behavior

After building the Workshop:

- Wood should decrease from 1000 → 940 (-60)
- Stone should decrease from 500 → 440 (-60)
- Ore should decrease from 200 → 170 (-30)
- Resources deducted immediately when construction starts
- UI should update to reflect new resource amounts

### Actual Behavior

After building the Workshop:

- Wood remains at 1000 (unchanged)
- Stone remains at 500 (unchanged)
- Ore remains at 200 (unchanged)
- Structure is created successfully
- Player can build infinite structures without resource cost

### Environment

- **OS**: Windows 11
- **Browser**: Firefox
- **Game Version**: Current development build
- **Settlement**: Any settlement with resources

### Error Messages/Logs

None - no errors in console, construction completes "successfully"

### Screenshots

N/A

---

## Technical Details

### Affected Components

- [x] Client (Frontend)
- [x] Server (Backend)
- [x] Socket.IO (Real-time)
- [x] Game Loop

### Related Files

**Client**:

- `client/src/lib/components/game/panels/BuildingsListPanel.svelte`
- `client/src/lib/components/resources/ExtractorBuildModal.svelte`
- `client/src/lib/components/game/panels/ExtractorsGridPanel.svelte`
- `client/src/lib/components/game/modals/ExtractorTypeSelector.svelte`
- `client/src/lib/stores/game/construction.svelte.ts`
- `client/src/lib/components/game/panels/ConstructionQueuePanel.svelte`

**Server**:

- `server/src/data/structure-costs.ts`
- `server/src/data/structures.ts`
- `server/src/api/routes/structures.ts`
- `server/src/game/construction-queue-processor.ts`

### GDD Reference

- **Section 3.1** - Resource System (Resource production, consumption, and storage mechanics)
- **Section 3.4** - Building & Construction System (Construction process, validation, resource costs)
- **Section 6.3** - Construction Time Balance (Construction costs and requirements table)
- **Section 6.4** - Resource Consumption Balance (How resources should be consumed during construction)

---

## Notes

### Workaround

None - players can build unlimited structures without resource cost, breaking game economy

### Related Issues

None currently

### Additional Comments

None

---

**Created**: 2025-12-16  
**Last Updated**: 2025-12-16  
**Resolved**: N/A
