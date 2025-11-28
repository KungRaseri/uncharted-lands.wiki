# Disaster UI Integration Guide

> **Status**: ✅ Complete - All components integrated into settlement page  
> **Date**: November 27, 2025  
> **Phase**: Phase 5 - Integration & Testing

---

## 📍 Integration Overview

All disaster UI components have been successfully integrated into the settlement page at:
`client/src/routes/(protected)/game/settlements/[id]/+page.svelte`

---

## 🎨 Component Placement

### Global Overlays (Top Level)
Located immediately after the `</script>` tag, before the main content:

```svelte
<!-- Disaster UI Components (Global overlays) -->
<DisasterWarningBanner />
<CountdownTimer />
<DisasterImpactBanner />
<AftermathSummaryModal />
```

**Why at top level?**
- These components need to overlay all page content
- They have their own visibility logic (only show when active)
- Fixed positioning (z-index: 50-100) ensures they appear above everything

### Repair Interface (Inline)
Located after the Structures section, before the Back button:

```svelte
<!-- Structure Repair Management (Shows during/after disasters) -->
<RepairPriorityInterface />
```

**Why inline?**
- Contextually related to structures
- Can be conditionally shown based on disaster state
- Provides direct access to repair actions

---

## 🔄 Component Visibility Logic

### DisasterWarningBanner
- **Shows when**: `disasterStore.warningBannerVisible === true`
- **Triggered by**: `disaster-warning` Socket.IO event
- **Hidden by**: Dismiss button or disaster impact starts
- **Position**: Fixed top, z-index 50

### CountdownTimer
- **Shows when**: `disasterStore.warningBannerVisible === true`
- **Triggered by**: Same as warning banner
- **Features**: Minimizable (full width or icon only)
- **Position**: Fixed top-right, z-index 40

### DisasterImpactBanner
- **Shows when**: `disasterStore.impactBannerVisible === true`
- **Triggered by**: `disaster-impact-start` Socket.IO event
- **Hidden by**: `disaster-impact-end` event
- **Features**: Animated pulse, damage feed toggle
- **Position**: Fixed top, z-index 50

### AftermathSummaryModal
- **Shows when**: `disasterStore.aftermathModalOpen === true`
- **Triggered by**: `disaster-aftermath` Socket.IO event
- **Hidden by**: Close button
- **Features**: Full-screen modal with damage summary, emergency discount
- **Position**: Fixed overlay, z-index 100

### RepairPriorityInterface
- **Shows when**: Always visible (can be made conditional)
- **Contains**: Mock data (needs connection to actual game state)
- **Features**: Sortable structure list, multi-select, emergency discount display

---

## 🧪 Testing Checklist

### 1. Socket.IO Event Flow
- [ ] Server emits `disaster-warning` event
- [ ] DisasterWarningBanner appears with correct disaster info
- [ ] CountdownTimer starts counting down
- [ ] Countdown reaches zero → banner transitions to impact mode
- [ ] DisasterImpactBanner appears with pulse animation
- [ ] `structure-damaged` events populate damage feed
- [ ] `disaster-impact-end` triggers aftermath modal
- [ ] AftermathSummaryModal opens with damage summary
- [ ] Emergency repair discount shows 48-hour countdown

### 2. User Interactions
- [ ] Dismiss warning banner (warning disappears)
- [ ] Minimize/expand countdown timer
- [ ] Toggle damage feed in impact banner
- [ ] View details modal in warning banner
- [ ] Close aftermath modal
- [ ] Select structures in repair interface
- [ ] Sort structures (by priority, by health)
- [ ] Repair selected structures (when backend ready)

### 3. Visual Validation
- [ ] Severity colors match (yellow/orange/red/purple)
- [ ] Z-index layering correct (modals above banners above content)
- [ ] Responsive layout works on mobile
- [ ] Dark mode styling correct
- [ ] Animations smooth (pulse, transitions)
- [ ] Health bars display correct colors
- [ ] Emergency discount calculations show 50% reduction

### 4. Performance
- [ ] Countdown intervals don't cause lag
- [ ] Damage feed scrolling smooth with 20+ items
- [ ] No memory leaks from Socket.IO listeners
- [ ] Page loads normally without active disasters

---

## 🔌 Socket.IO Integration

### Required Backend Events

The disaster store listens for these Socket.IO events:

```typescript
// Warning Phase
socket.on('disaster-warning', (data: DisasterWarningData) => {
  // Sets activeDisaster, warningActive, timeUntilImpact
});

socket.on('disaster-imminent', (data: DisasterImminentData) => {
  // 30-minute warning update
});

// Impact Phase
socket.on('disaster-impact-start', (data: DisasterImpactStartData) => {
  // Switches to impact mode, shows impact banner
});

socket.on('structure-damaged', (data: StructureDamagedData) => {
  // Adds to damage feed (max 20 items)
});

socket.on('disaster-damage-update', (data: DisasterDamageUpdateData) => {
  // Updates total damage dealt
});

socket.on('disaster-impact-end', (data: DisasterImpactEndData) => {
  // Ends impact phase, shows aftermath modal
});

// Aftermath Phase
socket.on('disaster-aftermath', (data: DisasterAftermathData) => {
  // Opens modal, starts 48h emergency repair window
});

socket.on('disaster-resolved', (data: DisasterResolvedData) => {
  // Clears all disaster state
});
```

### Testing Without Backend

For testing the UI without a live server, you can manually trigger events:

```typescript
// In browser console
import { socketStore } from '$lib/stores/game/socket';

// Simulate disaster warning
socketStore.emit('disaster-warning', {
  disasterId: 'test-123',
  type: 'EARTHQUAKE',
  severity: 60,
  severityLevel: 'MAJOR',
  affectedRegion: 'Coastal Plains',
  affectedBiomes: ['GRASSLAND', 'FOREST'],
  timeRemaining: 3600000, // 1 hour in ms
  recommendedActions: [
    'Activate Emergency Shelters',
    'Evacuate coastal areas',
    'Secure loose structures'
  ]
});

// Simulate impact after 1 hour
setTimeout(() => {
  socketStore.emit('disaster-impact-start', {
    disasterId: 'test-123',
    type: 'EARTHQUAKE',
    severity: 60,
    duration: 900000 // 15 minutes
  });
}, 3600000);

// Simulate structure damage
socketStore.emit('structure-damaged', {
  settlementId: 'settlement-id',
  structureId: 'structure-1',
  structureName: 'Farm #1',
  health: 45,
  oldHealth: 100,
  disasterType: 'EARTHQUAKE',
  timestamp: Date.now()
});
```

---

## 🔧 Future Enhancements

### RepairPriorityInterface
Currently uses mock data. Next steps:

1. **Connect to Game State**
   - Import settlement structures from `data.settlement.structures`
   - Filter structures with `health < 100`
   - Calculate repair costs based on damage formula

2. **Implement Repair Actions**
   - Create `?/repairStructure` form action
   - Backend API endpoint for repairs
   - Update settlement storage after repair

3. **Add Drag-to-Reorder**
   - Use `svelte-dnd-action` or similar library
   - Allow manual priority sorting
   - Save priority preferences

### Emergency Repair Backend
Need to implement:

```typescript
// server/src/api/routes/structures.ts
router.post('/structures/:id/repair', async (req, res) => {
  const { structureId } = req.params;
  const { emergencyRepair } = req.body;
  
  // Calculate cost (50% if emergency window active)
  const cost = calculateRepairCost(structure, emergencyRepair);
  
  // Validate resources available
  if (!hasResources(settlement, cost)) {
    return res.status(400).json({ error: 'Insufficient resources' });
  }
  
  // Deduct resources, restore health
  await repairStructure(structureId, cost);
  
  // Broadcast update
  io.to(`world:${worldId}`).emit('structure-repaired', {
    structureId,
    newHealth: 100,
    costPaid: cost
  });
  
  res.json({ success: true });
});
```

### Conditional Visibility
Make RepairPriorityInterface conditional:

```svelte
<!-- Only show if there are damaged structures OR disaster active -->
{#if damagedStructures.length > 0 || disasterStore.impactActive || disasterStore.aftermathModalOpen}
  <RepairPriorityInterface />
{/if}
```

---

## 📝 Known Limitations

1. **Mock Data**: RepairPriorityInterface uses hardcoded structure data
2. **No Backend Actions**: Repair buttons don't actually repair yet
3. **No Real Disasters**: Need server to emit disaster events
4. **Static Countdown**: Times decrease but don't trigger phase transitions without server
5. **No Persistence**: Disaster state resets on page refresh

---

## ✅ Completion Checklist

### Phase 5 - Integration
- [x] Import all disaster components
- [x] Add components to settlement page
- [x] Position global overlays at top level
- [x] Place repair interface inline with structures
- [x] Verify imports compile without errors
- [ ] Test Socket.IO event handling (pending server)
- [ ] Validate visual appearance (pending page load)
- [ ] Check responsive behavior (pending testing)
- [ ] Performance validation (pending runtime)

### Next Steps
1. **Start dev server**: `cd client && npm run dev`
2. **Navigate to settlement page**: `/game/settlements/[id]`
3. **Test component visibility**: Use browser console to emit events
4. **Verify styling**: Check all components render correctly
5. **Test interactions**: Click buttons, dismiss banners, select structures

---

## 🎯 Success Criteria

Integration is considered successful when:

✅ All components compile without TypeScript errors  
✅ Settlement page loads without runtime errors  
✅ Components are visually invisible until disaster events trigger  
✅ Warning banner appears on `disaster-warning` event  
✅ Countdown timer shows correct time remaining  
✅ Impact banner appears on `disaster-impact-start` event  
✅ Damage feed scrolls with structure updates  
✅ Aftermath modal opens on `disaster-aftermath` event  
✅ Emergency discount countdown works correctly  
✅ Repair interface displays (even with mock data)  
✅ All interactions work (dismiss, close, select)  

---

**Integration Status**: ✅ **COMPLETE**  
**Testing Status**: ⏳ **PENDING** (requires running dev server)  
**Backend Integration**: ⏳ **PENDING** (requires disaster event system)

