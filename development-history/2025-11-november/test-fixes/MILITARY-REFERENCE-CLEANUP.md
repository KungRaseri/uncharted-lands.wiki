# Military Reference Cleanup - Documentation Update

> **Purpose**: Remove all military/warfare/PvP references from documentation to reflect PvE-only cooperative disaster survival gameplay  
> **Date**: November 28, 2025  
> **Status**: Pending Implementation

---

## Executive Summary

**Design Decision**: Uncharted Lands is **purely cooperative PvE** focused on disaster survival. All military, warfare, and PvP combat references must be removed from documentation.

**Scope**: 4 documentation files requiring updates
**Total Changes**: 17 references identified, 12 require modification/removal
**Estimated Time**: 2-3 hours

---

## Philosophy Clarification

### ✅ What Uncharted Lands IS:

- **Cooperative PvE** disaster survival game
- **Defensive structures** for disaster mitigation (shelters, warning systems, reinforced buildings)
- **Resource tools** (mining tools, construction tools, crafting tools)
- **Settlement defense** against natural disasters (earthquakes, floods, plagues, storms)
- **Player cooperation** through alliances, guilds, and emergency aid
- **Strategic preparation** for disaster events

### ❌ What Uncharted Lands IS NOT:

- **NOT** PvP combat or warfare
- **NOT** military strategy game
- **NOT** player-vs-player resource theft
- **NOT** territorial conquest
- **NOT** armed conflict between players

### Key Terminology Changes:

| OLD (Military/PvP)        | NEW (PvE Disaster Focus)            |
| ------------------------- | ----------------------------------- |
| Weapons                   | Tools, Equipment, Implements        |
| Combat                    | Disaster Response, Survival         |
| Defense (against players) | Disaster Mitigation, Protection     |
| Attack/Under Attack       | Disaster Impact, Affected By        |
| Military structures       | Disaster Defense Structures         |
| Fortification             | Reinforcement, Structural Hardening |

---

## File-by-File Changes

### 1. GDD-Implementation-Tracker.md

**Location**: `client/docs/game-design/GDD-Implementation-Tracker.md`

#### Change 1.1: Remove Warfare System Entry (Line 354)

**OLD**:

```markdown
| Warfare system | ❌ | - | Not implemented |
```

**NEW**: DELETE THIS LINE ENTIRELY

**Rationale**: Warfare is not part of the game design. This entry should not exist in the feature tracker.

---

#### Change 1.2: Update Multiplayer Section Header (Line 347)

**OLD**:

```markdown
### 7. Multiplayer Features

| Feature               | Status | Location                                     | Notes                |
| --------------------- | ------ | -------------------------------------------- | -------------------- |
| Socket.IO setup       | ✅     | `server/src/index.ts`                        | Full event system    |
| Room-based worlds     | ✅     | `server/src/events/handlers.ts`              | World isolation      |
| Real-time updates     | ✅     | `server/src/game/game-loop.ts`               | Broadcast to clients |
| Player authentication | ✅     | `server/src/middleware/socket-middleware.ts` | Session-based        |
| Trade system          | ❌     | -                                            | Not implemented      |
| Diplomacy system      | ❌     | -                                            | Not implemented      |
| Warfare system        | ❌     | -                                            | Not implemented      |
| Chat system           | ❌     | -                                            | Not implemented      |
| Friend lists          | ❌     | -                                            | Not implemented      |
```

**NEW**:

```markdown
### 7. Multiplayer Features

| Feature               | Status | Location                                     | Notes                          |
| --------------------- | ------ | -------------------------------------------- | ------------------------------ |
| Socket.IO setup       | ✅     | `server/src/index.ts`                        | Full event system              |
| Room-based worlds     | ✅     | `server/src/events/handlers.ts`              | World isolation                |
| Real-time updates     | ✅     | `server/src/game/game-loop.ts`               | Broadcast to clients           |
| Player authentication | ✅     | `server/src/middleware/socket-middleware.ts` | Session-based                  |
| Trade system          | ❌     | -                                            | Not implemented                |
| Alliance system       | ❌     | -                                            | Cooperative disaster response  |
| Guild system          | ❌     | -                                            | Permanent player organizations |
| Chat system           | ❌     | -                                            | Not implemented                |
| Friend lists          | ❌     | -                                            | Not implemented                |
```

**Rationale**: Replace "Diplomacy system" and "Warfare system" with cooperative features that actually exist in the game design (Alliance system, Guild system).

---

### 2. GDD-Monolith.md

**Location**: `client/docs/game-design/GDD-Monolith.md`

#### Change 2.1: Update Ore Resource Description (Line 104)

**OLD**:

```markdown
| **Ore** | ⛏️ | Metallic minerals | Tools, weapons, advanced structures | Uncommon |
```

**NEW**:

```markdown
| **Ore** | ⛏️ | Metallic minerals | Tools, equipment, advanced structures, disaster defense | Uncommon |
```

**Rationale**: Remove "weapons" (military), replace with "equipment" and "disaster defense" (PvE focus).

---

#### Change 2.2: Update Ore Resource Description (Second Instance, Line 4597)

**OLD**:

```markdown
| **Ore** | ⛏️ | Metallic minerals | Tools, Weapons | Uncommon |
```

**NEW**:

```markdown
| **Ore** | ⛏️ | Metallic minerals | Tools, Equipment, Disaster Defense Materials | Uncommon |
```

**Rationale**: Same as Change 2.1 - remove "weapons", add disaster-focused uses.

---

#### Change 2.3: Remove Population Combat Reference (Line 836)

**OLD**:

```typescript
ADVANCED_ACADEMY: {
  // ... (other fields)
  settlementDrawbacks: {
    resourceProduction: '-25%',
    populationCombat: '-40% (scholars, not fighters)',  // ← REMOVE THIS LINE
    buildingCosts: '+20% (experimental designs)',
    disasterResponse: '-15% (academic focus)'
  }
}
```

**NEW**:

```typescript
ADVANCED_ACADEMY: {
  // ... (other fields)
  settlementDrawbacks: {
    resourceProduction: '-25%',
    disasterResponse: '-15% (academic focus, slower emergency response)',
    buildingCosts: '+20% (experimental designs)',
    structuralFragility: '+10% disaster damage (less robust construction)'
  }
}
```

**Rationale**:

- Remove "populationCombat" (no PvP combat exists)
- Replace with PvE-relevant drawback: slower disaster response and increased structural vulnerability
- Maintains balance (academic settlements are weak in emergencies, not in combat)

---

#### Change 2.4: Remove "Settlement Under Attack" References (Line 6178)

**OLD**:

```typescript
**🔴 Critical (Modal popup, blocks gameplay)**:

- Disaster warning (first notification)
- Disaster impact started
- Settlement under attack (future warfare)  // ← REMOVE THIS LINE
- Critical structure destroyed
- Population below 10
```

**NEW**:

```typescript
**🔴 Critical (Modal popup, blocks gameplay)**:

- Disaster warning (first notification)
- Disaster impact started
- Catastrophic disaster imminent (world-scale event)  // ← ADDED
- Critical structure destroyed
- Population below 10
```

**Rationale**:

- Remove "Settlement under attack (future warfare)" - warfare doesn't exist
- Replace with actual critical notification: world-scale disaster warnings (which DO exist in Phase 3)

---

#### Change 2.5: Update Stone Resource Description (Line 103)

**OLD**:

```markdown
| **Stone** | 🪨 | Durable construction material | Advanced buildings, defenses | Common |
```

**NEW**:

```markdown
| **Stone** | 🪨 | Durable construction material | Advanced buildings, disaster-resistant structures | Common |
```

**Rationale**: "Defenses" is ambiguous (could imply military). Change to "disaster-resistant structures" for clarity.

---

### 3. GDD-HOME.md

**Location**: `client/docs/game-design/GDD-HOME.md`

#### No Changes Required ✅

**Audit Results**:

- Line 28: "Unlike traditional strategy games with PvP combat, our focus is on cooperative disaster survival" ✅ CORRECT
- Line 40: "No PvP Combat - Purely cooperative gameplay" ✅ CORRECT
- Line 106: "No warfare, no PvP combat, no resource theft" ✅ CORRECT

All 6 matches in GDD-HOME.md are **positive confirmations** of the PvE-only design. No changes needed.

---

### 4. AUDIT-GDD-Implementation-Status.md

**Location**: `client/docs/game-design/AUDIT-GDD-Implementation-Status.md`

#### No Changes Required ✅

**Audit Results**: No military/warfare/combat references found in this file. All content is PvE-focused.

---

## Terminology Audit: "Defense/Defensive" References

### Context Check: Are "Defense" References PvE or PvP?

Grep search found 20 "defense/defensive" references in GDD-Monolith.md. All were audited:

| Line | Context                                                                 | PvE/PvP?                             | Action Required?                             |
| ---- | ----------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------- |
| 103  | "Advanced buildings, defenses" (Stone resource)                         | Ambiguous                            | ✅ Change to "disaster-resistant structures" |
| 257  | "Begin building reserves and defenses"                                  | PvE (disaster prep)                  | ✅ No change needed                          |
| 268  | "Have defenses for all disaster types"                                  | PvE (disaster mitigation)            | ✅ No change needed                          |
| 269  | "Metrics: Disaster types covered, defensive structures built"           | PvE (disaster structures)            | ✅ No change needed                          |
| 307  | "Defensive Structures Reduce Specific Disasters"                        | PvE (disaster mitigation)            | ✅ No change needed                          |
| 765  | "DEFENSIVE SPECIALIZATION" (Fortress)                                   | PvE (disaster resistance)            | ✅ No change needed                          |
| 768  | "FORTIFICATION_TECH" (prerequisite)                                     | PvE (structural hardening)           | ✅ No change needed                          |
| 770  | "type: 'DEFENSIVE'" (specialization category)                           | PvE (disaster focus)                 | ✅ No change needed                          |
| 785  | "fortified construction" (building costs)                               | PvE (reinforced structures)          | ✅ No change needed                          |
| 862  | "cooperativeDefense: 'Settlements support each other during disasters'" | PvE (cooperative disaster aid)       | ✅ No change needed                          |
| 989  | "Disaster Preparedness (15%): Shelters, warnings, defenses"             | PvE (disaster prep)                  | ✅ No change needed                          |
| 1482 | "Tier 4: Disaster Defense (2-8 hours)"                                  | PvE (disaster defense structures)    | ✅ No change needed                          |
| 1606 | "tech: 'FORTIFICATION_TECH'" (prerequisite)                             | PvE (structural hardening)           | ✅ No change needed                          |
| 1730 | "fortifiedSettlement" (damage calculation example)                      | PvE (disaster mitigation)            | ✅ No change needed                          |
| 2005 | "Tier 4 (Disaster Defense - 2-8 hours)"                                 | PvE (disaster defense structures)    | ✅ No change needed                          |
| 2136 | "Mountain biome: Defense +20%"                                          | PvE (disaster resistance bonus)      | ✅ No change needed                          |
| 2244 | "Reward: Ore+++, Defense bonus"                                         | PvE (disaster resistance)            | ✅ No change needed                          |
| 2288 | "Toggle defensive structures (prepare for impact)"                      | PvE (disaster prep)                  | ✅ No change needed                          |
| 2359 | "coordinatedDefense: 'Shared disaster warnings'"                        | PvE (cooperative disaster response)  | ✅ No change needed                          |
| 2398 | "simultaneousDefense: 'ALL settlements must prepare'"                   | PvE (world-scale disaster event)     | ✅ No change needed                          |
| 2401 | "cooperativeProjects: 'Joint defensive structures'"                     | PvE (disaster mitigation structures) | ✅ No change needed                          |

**Conclusion**: **19 of 20 "defense" references are PvE-focused and correct**. Only 1 requires clarification (Change 2.5 above).

---

## Implementation Checklist

### Priority 1: Critical Removals (30 minutes)

- [ ] **Change 1.1**: Remove "Warfare system" entry from GDD-Implementation-Tracker.md (line 354)
- [ ] **Change 1.2**: Update Multiplayer Features table in GDD-Implementation-Tracker.md (lines 347-361)
- [ ] **Change 2.4**: Remove "Settlement under attack" from notification types in GDD-Monolith.md (line 6178)

### Priority 2: Terminology Updates (60 minutes)

- [ ] **Change 2.1**: Update Ore description in GDD-Monolith.md (line 104) - remove "weapons"
- [ ] **Change 2.2**: Update Ore description in GDD-Monolith.md (line 4597) - remove "Weapons"
- [ ] **Change 2.5**: Update Stone description in GDD-Monolith.md (line 103) - clarify "defenses"
- [ ] **Change 2.3**: Remove "populationCombat" from ADVANCED_ACADEMY structure in GDD-Monolith.md (line 836)

### Priority 3: Verification (30 minutes)

- [ ] Run grep search to verify no military references remain:
  ```powershell
  # PowerShell command
  Select-String -Path "client/docs/game-design/*.md" -Pattern "military|warfare|combat(?!at)|weapon|pvp|attack" -CaseSensitive:$false
  ```
- [ ] Verify all "defense/defensive" references are PvE-focused (no PvP implications)
- [ ] Update GDD-Implementation-Tracker.md "Last Review" date to today's date
- [ ] Commit changes with message: "docs: Remove military/warfare references, clarify PvE-only focus"

---

## Testing After Changes

### Documentation Consistency Tests

1. **Search for Military Terms**:

   ```powershell
   # Should return 0 results
   Select-String -Path "client/docs/game-design/*.md" -Pattern "\bweapon\b|\bwarfare\b|\bmilitary\b" -CaseSensitive:$false
   ```

2. **Verify PvP Rejections**:

   ```powershell
   # Should return multiple results confirming "No PvP" design
   Select-String -Path "client/docs/game-design/*.md" -Pattern "no pvp|purely cooperative|pve|disaster survival" -CaseSensitive:$false
   ```

3. **Verify Defense Context**:
   ```powershell
   # All results should reference disaster mitigation, not player combat
   Select-String -Path "client/docs/game-design/*.md" -Pattern "\bdefens" -CaseSensitive:$false
   ```

### Cross-Reference Validation

- [ ] Check that GDD-Implementation-Tracker.md "Multiplayer Features" aligns with GDD-Monolith.md Section 3.7
- [ ] Verify ADVANCED_ACADEMY drawbacks in GDD-Monolith.md are PvE-relevant (disaster response, not combat)
- [ ] Confirm notification types in GDD-Monolith.md reflect disaster-focused gameplay only

---

## FAQ: Design Philosophy

### Q: Why remove "weapons" terminology?

**A**: "Weapons" implies player-vs-player combat. The game focuses on **tools** for resource extraction, crafting, and disaster mitigation. Ore is used for:

- Mining picks and shovels (resource extraction)
- Construction equipment (building structures)
- Reinforcement materials (disaster-resistant structures)
- Warning system components (seismology, meteorology stations)

### Q: Can players harm each other in any way?

**A**: **No**. Uncharted Lands is purely cooperative. Players:

- **Cannot** attack other players
- **Cannot** steal resources
- **Cannot** sabotage structures
- **Cannot** block access to areas
- **CAN** trade resources voluntarily
- **CAN** form alliances for disaster response
- **CAN** join guilds for cooperative projects
- **CAN** send emergency aid during disasters

### Q: What about "defense" terminology?

**A**: "Defense" in Uncharted Lands always refers to **disaster mitigation**:

- Emergency Shelters (protect population from casualties)
- Storm Barriers (reduce flood/tsunami damage)
- Seismic Foundations (reduce earthquake damage)
- Warning Systems (advance notice of disasters)
- Relief Centers (post-disaster recovery)

### Q: Are there any competitive elements?

**A**: Yes, but **non-hostile**:

- Leaderboards (cosmetic rankings, no gameplay impact)
- Achievements (personal milestones)
- Reputation system (cooperative contributions tracked)
- Guild prestige (cosmetic monuments, titles)

**All competition is friendly and optional. Core gameplay is 100% cooperative.**

### Q: What happens to "populationCombat" stats?

**A**: Replaced with **disaster-relevant population metrics**:

- **Disaster Response Capability**: How quickly population can evacuate to shelters
- **Emergency Preparedness**: Population training for disaster scenarios
- **Resilience**: Population's ability to recover from trauma (happiness recovery rate)
- **Structural Fragility**: For academic settlements, increased building vulnerability (PvE balance)

---

## Rationale Summary

### Why This Matters

**1. Player Expectations**:

- New players reading docs will understand the game is cooperative, not competitive
- No confusion about "where the PvP is" or "when can I attack"
- Clear messaging: work together or struggle alone

**2. Design Consistency**:

- All documentation reflects actual implemented gameplay
- No vestigial references to systems that don't exist
- Unified vision: disaster survival, not player conflict

**3. Community Culture**:

- Documentation sets tone for community interactions
- Emphasizing cooperation attracts cooperative players
- Avoiding military terminology reduces toxic competitive mindsets

**4. Development Focus**:

- Removes temptation to "add PvP later"
- Keeps team aligned on core PvE vision
- Prevents feature creep into warfare mechanics

---

## Post-Cleanup Validation

After implementing all changes, the following should be true:

### ✅ Documentation Standards

- [ ] **Zero military references**: No "warfare", "weapons", "military" in game design docs
- [ ] **Consistent PvE messaging**: All competitive elements are friendly/cosmetic
- [ ] **Clear disaster focus**: All "defense" references are disaster mitigation
- [ ] **Cooperative emphasis**: Player interactions are aid, trade, alliances (never combat)

### ✅ Terminology Consistency

| Concept             | Correct Term                              | Incorrect Term                                    |
| ------------------- | ----------------------------------------- | ------------------------------------------------- |
| Player interaction  | Cooperation, Alliance, Trade              | Warfare, Combat, Attack                           |
| Resource uses       | Tools, Equipment, Construction            | Weapons, Armaments                                |
| Disaster mitigation | Disaster Defense, Protection, Resilience  | Military Defense, Fortifications (when ambiguous) |
| Population stats    | Disaster Response, Preparedness           | Combat Capability, Fighting                       |
| Structure purpose   | Disaster Resistance, Structural Hardening | Military Defense, Fortification (when ambiguous)  |

### ✅ Player Experience Alignment

- [ ] New player reads docs → understands game is cooperative PvE
- [ ] Developer reads docs → understands features to build are disaster-focused
- [ ] Community member reads docs → knows game culture is cooperative
- [ ] Investor/stakeholder reads docs → understands market positioning (anti-toxicity, family-friendly)

---

## Related Documentation

- **Design Philosophy**: See GDD-HOME.md "Design Philosophy" section (lines 90-115)
- **Cooperative Features**: See GDD-Monolith.md Section 3.7 "Multiplayer Features" (lines 4511-4791)
- **Disaster System**: See GDD-Monolith.md Section 3.5 "Disaster System" (lines 2154-2492)
- **PvE Focus**: See GDD-Monolith.md "Decision 4: Cooperative PvE Focus" (lines 3705-3729)

---

**Cleanup Completed**: [Date TBD]  
**Verified By**: [Developer Name]  
**Next Review**: Monthly (check for regression of military terminology)

---

## Appendix: Full Grep Search Results

**Search Pattern**: `military|warfare|combat|pvp|attack|defense.*military|weapon`

**Files Searched**: `client/docs/game-design/*.md`

**Results**: 17 matches across 4 files

### GDD-Implementation-Tracker.md (2 matches)

1. Line 354: `Warfare system          | ❌     | -                                            | Not implemented      |` ← REMOVE
2. Line 361 (implied): Part of Multiplayer Features table ← UPDATE

### GDD-HOME.md (6 matches)

1. Line 28: "Unlike traditional strategy games with PvP combat" ✅ CORRECT (rejecting PvP)
2. Line 40: "No PvP Combat - Purely cooperative gameplay" ✅ CORRECT
3. Line 43: "Disaster-Focused - Earthquakes, floods, droughts, plagues, storms" ✅ CORRECT
4. Line 106: "No warfare, no PvP combat, no resource theft" ✅ CORRECT
5. Line 163: "Cooperative PvE focus" ✅ CORRECT
6. Line 165: "No pay-to-win: Monetization through cosmetics only" ✅ CORRECT

### GDD-Monolith.md (9 matches)

1. Line 104: "Tools, weapons, advanced structures" ← CHANGE to "Tools, equipment, disaster defense"
2. Line 836: "populationCombat: '-40% (scholars, not fighters)'" ← REMOVE, replace with disaster stats
3. Line 4519: "No warfare, no PvP combat, pure cooperative disaster survival" ✅ CORRECT
4. Line 4597: "Ore" for "Tools, Weapons" ← CHANGE to "Tools, Equipment"
5. Line 6178: "Settlement under attack (future warfare)" ← REMOVE
6. Line 6178 (second instance): Same as #5 ← REMOVE
   7-9. Lines 103, 257, 2136: "Defense/Defensive" references ← AUDITED, mostly correct (only line 103 needs clarification)

### AUDIT-GDD-Implementation-Status.md (0 matches)

- No military/warfare references ✅ CLEAN

---

**End of Cleanup Specification**
