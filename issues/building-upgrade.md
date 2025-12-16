# Issue Template

> **Purpose**: Track bugs, feature requests, and improvements  
> **Instructions**: Copy this template for each new issue

---

## Issue: Building Upgrade Not Triggering UI Reactivity

**Type**: 🐛 Bug  
**Priority**: 📅 Medium  
**Status**: 📋 Open  
**Reported By**: KungRaseri
**Date**: 2025-12-16

---

## Description

Upgrading a building isn't triggering the UI reactivity. The building level display and modifiers don't automatically update after an upgrade action is performed.

---

## For Bug Reports

### Steps to Reproduce

1. Navigate to a settlement with an upgradeable building
2. Click the upgrade button on a building (e.g., level 1/3)
3. Observe the building level indicator
4. Check the building modifiers display

### Expected Behavior

- Building level should automatically change from 1/3 to 2/3
- Building modifiers should reflect the new total values at the upgraded level
- UI should update reactively without requiring a page refresh

### Actual Behavior

- Building level doesn't update automatically after upgrade
- Modifiers remain showing old values
- UI requires manual refresh to show updated state

### Environment

- **OS**: [e.g., Windows 11]
- **Browser**: [e.g., Chrome 120]
- **Client Version**: [e.g., 1.0.0]
- **Server Version**: [e.g., 1.0.0]

### Error Messages / Logs

```text
[Paste any console errors or logs here if available]
```

### Screenshots

<!-- Add screenshots showing the issue if available -->

---

## Technical Details

### Affected Components

- [x] Client (Frontend)
- [ ] Server (Backend)
- [ ] Database
- [x] Socket.IO (Real-time)
- [ ] Game Loop
- [ ] Other: ___________

### Related Files

<!-- List relevant files or components -->

- `client/src/lib/components/game/StructurePanel.svelte` (likely)
- `client/src/lib/stores/game/structures.svelte.ts` (likely)
- `server/src/api/routes/structures.ts` (upgrade endpoint)
- `server/src/events/handlers.ts` (Socket.IO events)

### GDD Reference

- Section: 4.4 Building & Construction System
- Page: GDD-03-Core-Systems.md

---

## Notes

### Workaround

<!-- Temporary solution while issue is open -->

Refresh the page after upgrading to see updated values.

### Related Issues

<!-- Link to related issues -->

- May be related to Svelte 5 runes reactivity pattern
- Check if Socket.IO 'structure-upgraded' event is being emitted and received

### Additional Comments

<!-- Any other relevant information -->

Likely causes:

1. Socket.IO event 'structure-upgraded' not being emitted from server
2. Frontend store not listening for the event
3. Component not properly reactive to store changes (Svelte 5 runes)
4. State update not triggering re-render

---

**Created**: 2025-12-16  
**Last Updated**: 2025-12-16  
**Resolved**: [Date] (when complete)
