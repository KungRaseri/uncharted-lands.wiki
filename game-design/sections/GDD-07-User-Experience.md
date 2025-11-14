# 7. User Experience

> **Navigation**: [[<- Previous: Content & Balance|GDD-06-Content-Balance]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Next: Future Roadmap ->|GDD-08-Future-Roadmap]]  
> **Part of**: [[Complete Game Design Document|Game-Design-Document]]  
> **Last Updated**: November 13, 2025

---

## Onboarding Flow

**New Player Tutorial** (Future Implementation):
```
1. Welcome screen with game overview
2. Account creation
3. World selection explanation
4. First settlement placement (guided)
5. Build first structure (guided)
6. Understand resource production
7. Check population needs
8. Set first trade (when implemented)
```

### UI/UX Principles

1. **Information Hierarchy**: Most critical info at top
2. **Real-time Feedback**: Visual indicators for all actions
3. **Progressive Disclosure**: Hide complexity until needed
4. **Responsive Design**: Works on desktop and mobile
5. **Accessibility**: WCAG 2.1 AA compliance

### Screen Layouts

**Settlement Dashboard**:
```
┌─────────────────────────────────────────────────────┐
│ Settlement Name              [⚙️ Settings]          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  📊 Resources                 👥 Population         │
│  ├─ Food: 1,234 / 5,000      ├─ Current: 150       │
│  ├─ Water: 890 / 5,000       ├─ Capacity: 200      │
│  ├─ Wood: 2,100 / 5,000      ├─ Happiness: 75% 😊  │
│  ├─ Stone: 450 / 5,000       └─ Growth: +2.1%/hr   │
│  └─ Ore: 89 / 5,000                                │
│                                                     │
│  🏗️ Structures (12)          ⚡ Production          │
│  ├─ Houses: 5                ├─ Food: +50/min      │
│  ├─ Farms: 3                 ├─ Water: +30/min     │
│  └─ Warehouses: 2            └─ Wood: +20/min      │
│                                                     │
│  [➕ Build Structure]  [🗺️ View Map]  [💱 Trade]    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

### Disaster UI/UX Flows

#### Disaster Warning Display

**Warning Banner** (Appears at top of screen):
```
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ EARTHQUAKE WARNING - SEVERITY: MAJOR (60)                │
│ Impact in: 1h 23m 45s                                       │
│ Affected Region: Coastal Plains                             │
│                                                              │
│ [View Details] [Prepare Defenses] [Request Aid] [Dismiss]   │
└─────────────────────────────────────────────────────────────┘
```

**Warning Details Modal**:
```
┌─────────────────────────────────────────────────────────────┐
│ Earthquake Warning                                     [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Severity: 60 (Major)                                       │
│  Type: Earthquake                                           │
│  Time Until Impact: 1h 23m 45s                              │
│  Affected Settlements: Settlement A, Settlement B           │
│                                                             │
│  ⚠️ Preparedness Assessment:                                │
│  ├─ Shelter Capacity: 45% (68/150 population)              │
│  ├─ Warning Systems: ✓ Watchtower Active                   │
│  ├─ Defenses: ✓ Seismic Foundation (60% reduction)         │
│  └─ Estimated Damage: 15-25% (with current prep)           │
│                                                             │
│  💡 Recommended Actions:                                    │
│  ☐ Activate Emergency Shelters (Cost: 5 food, 10 water/hr) │
│  ☐ Build Additional Shelter (Emergency: 1hr, 750W 500S)    │
│  ☐ Request Aid from Allies (2 available)                   │
│  ☐ Redistribute Resources to safe settlements               │
│                                                             │
│  [Activate All Shelters] [Emergency Build] [Request Aid]    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Countdown Timer Widget** (Persistent, minimizable):
```
┌─────────────────────────────┐
│ ⚠️ EARTHQUAKE IN 1:23:45    │
│ Severity: 60 (Major)        │
│ [Details] [Minimize]        │
└─────────────────────────────┘
```

#### Disaster Impact UI

**Impact Phase Banner**:
```
┌─────────────────────────────────────────────────────────────┐
│ 🔴 EARTHQUAKE IN PROGRESS - DO NOT PANIC                    │
│ Duration: 15 minutes remaining                               │
│ Current Damage: 18 structures affected                       │
│ Casualties: 12 (Hospital treating)                           │
│                                                              │
│ [View Real-Time Updates] [Send Emergency Aid to Allies]      │
└─────────────────────────────────────────────────────────────┘
```

**Real-Time Damage Feed** (Scrolling log):
```
┌─────────────────────────────────────────────────────────────┐
│ Disaster Impact Feed                                   [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 14:23:15 - Farm #2 damaged (73% → 54% health)              │
│ 14:23:10 - Hospital treating 8 casualties...               │
│ 14:23:05 - Emergency Shelter #1 full (50/50 protected)     │
│ 14:23:00 - Watchtower damaged (85% → 62% health)           │
│ 14:22:55 - Warehouse #3 damaged (90% → 71% health)         │
│ 14:22:50 - Relief Center distributing supplies...          │
│ 14:22:45 - Ally "PlayerB" sent 500 food, 1000 water        │
│                                                             │
│ [Pause Auto-Scroll] [Export Log]                           │
└─────────────────────────────────────────────────────────────┘
```

**Structure Damage Visualization** (On settlement map):
```
Farm #1:     🟢 ████████████████████ 100% (Pristine)
Farm #2:     🟡 ████████████░░░░░░░░ 54% (Damaged)
Hospital:    🟢 ████████████████░░░░ 82% (Excellent)
Shelter #1:  🟠 ████████░░░░░░░░░░░░ 41% (Damaged)
Watchtower:  🟡 ████████████░░░░░░░░ 62% (Good)
Warehouse:   🟢 ██████████████░░░░░░ 71% (Good)

Legend: 🟢 Good | 🟡 Damaged | 🟠 Poor | 🔴 Critical | ⚫ Destroyed
```

#### Post-Disaster Recovery UI

**Aftermath Summary Modal**:
```
┌─────────────────────────────────────────────────────────────┐
│ Earthquake Aftermath Report                            [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Impact Duration: 15 minutes                                │
│  Severity: 60 (Major)                                       │
│                                                             │
│  📊 Damage Summary:                                         │
│  ├─ Population: 150 → 138 (12 casualties)                  │
│  │   └─ Hospital saved 8 casualties (65% save rate)        │
│  ├─ Structures Damaged: 18                                  │
│  │   ├─ Critical (0-19%): 0                                │
│  │   ├─ Poor (20-39%): 2                                   │
│  │   └─ Damaged (40-59%): 5                                │
│  └─ Resources Lost: 230 food, 150 water (damaged storage)  │
│                                                             │
│  💰 Repair Costs (Emergency Discount: 48hr):               │
│  Normal: 3,450 wood, 2,100 stone, 750 ore                  │
│  Emergency: 1,725 wood, 1,050 stone, 375 ore (50% off!)    │
│                                                             │
│  🎁 Aid Received:                                           │
│  ├─ Ally "PlayerB": 500 food, 1000 water                   │
│  └─ NPC "Farming Village": 250 food                        │
│                                                             │
│  📈 Resilience Gained: +5 (Total: 35)                      │
│  🏆 Achievement Progress: "Disaster Survivor" 8/25          │
│                                                             │
│  [Repair All (Emergency)] [Request More Aid] [Close]        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Repair Priority Interface**:
```
┌─────────────────────────────────────────────────────────────┐
│ Structure Repair Manager                               [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Sort by: [Priority ▼] | Filter: [All ▼] | Emergency: 47h   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 🔴 CRITICAL - Repair Immediately                    │   │
│ ├─────────────────────────────────────────────────────┤   │
│ │ (No structures in critical state)                   │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 🟠 POOR - Repair Soon                               │   │
│ ├─────────────────────────────────────────────────────┤   │
│ │ ☐ Farm #2 (32% health) - 60% production loss        │   │
│ │   Cost: 150W, 90S | Emergency: 75W, 45S             │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ │                                                     │   │
│ │ ☐ Emergency Shelter #1 (28% health) - Capacity: 14  │   │
│ │   Cost: 225W, 150S | Emergency: 113W, 75S           │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 🟡 DAMAGED - Plan Repairs                           │   │
│ ├─────────────────────────────────────────────────────┤   │
│ │ ☐ Watchtower (62% health) - Warning: 37min          │   │
│ │   Cost: 190W, 143S | Emergency: 95W, 72S            │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ │                                                     │   │
│ │ ☐ Warehouse #3 (71% health) - 85% effectiveness     │   │
│ │   Cost: 116W, 58S | Emergency: 58W, 29S             │   │
│ │   [Repair] [Emergency Repair]                       │   │
│ │                                                     │   │
│ │ ... (3 more damaged structures)                     │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ☑ Auto-select critical and poor structures                 │
│ Selected: 2 structures                                      │
│ Total Cost: 375W, 240S (Emergency: 188W, 120S)             │
│                                                             │
│ [Repair Selected] [Emergency Repair All] [Cancel]           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Construction Queue UI

**Construction Queue Panel** (In settlement view):
```
┌─────────────────────────────────────────────────────────────┐
│ 🏗️ Construction Queue                                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Active (3/3):                                               │
│ ├─ [▓▓▓▓▓▓▓▓░░░░░░░░] Hospital (65% - 42m remaining)        │
│ ├─ [▓▓▓▓▓▓▓▓▓▓▓▓░░░░] Farm #4 (78% - 8m remaining)          │
│ └─ [▓▓░░░░░░░░░░░░░░] Watchtower (12% - 2h 38m remaining)   │
│                                                             │
│ Queued (3/10):                                              │
│ 1. ☰ Emergency Shelter (2 hours, 300W 200S) [Reorder][✕]   │
│ 2. ☰ House #6 (10 minutes, 50W 20S) [Reorder][✕]           │
│ 3. ☰ Library (1 hour, 400W 300S) [Reorder][✕]              │
│                                                             │
│ [➕ Add to Queue] [Build Now (Emergency)]                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Emergency Construction Modal** (During disaster warning):
```
┌─────────────────────────────────────────────────────────────┐
│ Emergency Construction Available                       [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ⚠️ Disaster in 1h 23m - Build critical structures faster!  │
│                                                             │
│ Emergency Shelter:                                          │
│ Normal: 2 hours, Cost: 300 wood, 200 stone                  │
│ Emergency: 1 hour, Cost: 750 wood, 500 stone (2.5x)        │
│                                                             │
│ Benefits:                                                   │
│ ✓ 2x faster construction (jumps queue)                     │
│ ✓ Completes before disaster impact                         │
│ ✓ Protects 50 additional population                        │
│                                                             │
│ Cost Analysis:                                              │
│ Extra cost: 450 wood, 300 stone                             │
│ Value: Potentially saves 50 lives                           │
│                                                             │
│ Available Resources:                                        │
│ Wood: 2,100 / 5,000 ✓                                       │
│ Stone: 450 / 5,000 ✓                                        │
│                                                             │
│ [Emergency Build] [Normal Build] [Cancel]                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Cooperative Gameplay UI

#### Alliance & Aid System

**Alliance Panel**:
```
┌─────────────────────────────────────────────────────────────┐
│ 🤝 Alliances & Cooperation                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Active Alliances (3):                                       │
│ ├─ PlayerB (Allied) - Last active: 2h ago                  │
│ │  └─ [Send Aid] [View Settlements] [End Alliance]         │
│ ├─ PlayerC (Trusted) - Currently Online                    │
│ │  └─ [Send Aid] [View Settlements] [End Alliance]         │
│ └─ GuildName (Guild Alliance) - 15 members online          │
│    └─ [Guild Chat] [View Members] [Leave Guild]            │
│                                                             │
│ Recent Activity:                                            │
│ ├─ PlayerB sent you 500 food, 1000 water (2h ago)          │
│ ├─ You sent PlayerC 200 wood (5h ago)                      │
│ └─ GuildName completed "Fortress of Ages" project          │
│                                                             │
│ Alliance Pavilion Bonus:                                    │
│ ✓ 10% trade discount with allies                           │
│ ✓ Shared disaster warnings                                 │
│ ✓ Emergency resource transfers                             │
│                                                             │
│ [Form New Alliance] [View Requests (2)]                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Send Aid Modal**:
```
┌─────────────────────────────────────────────────────────────┐
│ Send Emergency Aid to PlayerB                          [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ PlayerB's Status:                                           │
│ 🔴 Under disaster: Earthquake (Impact phase)                │
│ Population: 120 (-18 casualties)                            │
│ Structures damaged: 22                                      │
│                                                             │
│ PlayerB's Needs (requested):                                │
│ 🌾 Food: 500 (for Relief Center)                           │
│ 💧 Water: 1000 (for Hospital + Relief)                     │
│ 🌿 Herbs: 20 (for Hospital treatment)                      │
│                                                             │
│ Your Available Resources:                                   │
│ 🌾 Food: 2,340 / 5,000                                     │
│ 💧 Water: 1,890 / 5,000                                    │
│ 🌿 Herbs: 45 / 100                                         │
│                                                             │
│ Send Amount:                                                │
│ Food:  [500 ▔▔▔▔▔▔▔▔▔▔] Max: 500                          │
│ Water: [1000 ▔▔▔▔▔▔▔▔▔▔] Max: 1000                         │
│ Herbs: [20 ▔▔▔▔▔▔▔▔▔▔] Max: 20                             │
│                                                             │
│ Impact:                                                     │
│ ✓ PlayerB receives resources immediately (no transport)    │
│ ✓ Your reputation +10                                       │
│ ✓ PlayerB relationship +20                                 │
│ ✓ Achievement progress: "Disaster Ally" +1                 │
│                                                             │
│ [Send Aid] [Send All Requested] [Cancel]                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Request Aid Interface**:
```
┌─────────────────────────────────────────────────────────────┐
│ Request Emergency Aid                                  [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Your Situation:                                             │
│ 🔴 Earthquake aftermath - 18 casualties, 22 structures     │
│    damaged                                                  │
│                                                             │
│ Request Resources From:                                     │
│ ☑ All Active Allies (3)                                    │
│ ☐ Guild Members (15 online)                                │
│ ☐ Friendly NPC Settlements (2)                             │
│                                                             │
│ Requested Resources:                                        │
│ Food:  [500 ▔▔▔▔▔▔▔▔▔▔]                                    │
│ Water: [1000 ▔▔▔▔▔▔▔▔▔▔]                                   │
│ Herbs: [20 ▔▔▔▔▔▔▔▔▔▔]                                     │
│                                                             │
│ Message (optional):                                         │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ Earthquake just hit, need resources for hospital      │ │
│ │ and relief center. Any help appreciated!              │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                             │
│ Note: Allies can see your situation and choose to help.    │
│ No penalties if they cannot assist.                        │
│                                                             │
│ [Send Request] [Cancel]                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Guild Interface

**Guild Overview Panel**:
```
┌─────────────────────────────────────────────────────────────┐
│ 🏰 [GUILD_EMBLEM] The Resilient                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Guild Info:                                                 │
│ ├─ Leader: PlayerA                                          │
│ ├─ Officers: PlayerB, PlayerC, PlayerD (3)                 │
│ ├─ Members: 42 / 50                                         │
│ ├─ Online: 15 members                                       │
│ └─ Reputation: 2,850 (Tier 3 - Elite)                      │
│                                                             │
│ Guild Structures:                                           │
│ ├─ Headquarters: Coastal Plains (Settlement A)             │
│ ├─ Outposts: 12 (distributed across world)                 │
│ ├─ Workshop: Active (bonus +20% project speed)             │
│ └─ Monument: In progress (24 days, 65% complete)           │
│                                                             │
│ Shared Storage (Contribution-Based Access):                 │
│ ├─ Food: 25,400 / 50,000                                   │
│ ├─ Water: 18,200 / 50,000                                  │
│ ├─ Wood: 32,100 / 50,000                                   │
│ ├─ Stone: 28,900 / 50,000                                  │
│ └─ Ore: 12,300 / 50,000                                    │
│                                                             │
│ Your Contribution: 3,450 resources (Withdraw limit: 5,175) │
│                                                             │
│ Active Projects (2):                                        │
│ ├─ Guild Monument [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65% (24 days left)  │
│ └─ Cooperative Research: Advanced Shelter Tech 80%         │
│                                                             │
│ [Guild Chat] [Contribute] [Withdraw] [View Projects]        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Cooperative Project Interface**:
```
┌─────────────────────────────────────────────────────────────┐
│ Guild Project: Monument of Resilience                  [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Project Type: Cosmetic Prestige Structure                   │
│ Location: Guild Headquarters (Settlement A)                 │
│ Duration: 60 days real-time                                 │
│ Started: 36 days ago                                        │
│                                                             │
│ Progress: [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65% (24 days remaining)      │
│                                                             │
│ Resource Requirements:                                      │
│ Food:  32,500 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65%            │
│ Water: 28,900 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░] 58%            │
│ Wood:  35,600 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░] 71%            │
│ Stone: 40,200 / 50,000 [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░] 80%            │
│ Ore:   18,750 / 50,000 [▓▓▓▓▓▓▓▓░░░░░░░░░░] 38%            │
│                                                             │
│ Top Contributors:                                           │
│ 1. PlayerA: 4,820 resources                                 │
│ 2. PlayerB: 4,150 resources                                 │
│ 3. PlayerC: 3,890 resources                                 │
│ ... You: 3,450 resources (Rank: 5/42)                      │
│                                                             │
│ Your Contribution:                                          │
│ Food:  [0 ▔▔▔▔▔▔▔▔▔▔] Available: 2,340                     │
│ Water: [0 ▔▔▔▔▔▔▔▔▔▔] Available: 1,890                     │
│ Wood:  [0 ▔▔▔▔▔▔▔▔▔▔] Available: 2,100                     │
│ Stone: [0 ▔▔▔▔▔▔▔▔▔▔] Available: 450                       │
│ Ore:   [0 ▔▔▔▔▔▔▔▔▔▔] Available: 89                        │
│                                                             │
│ Completion Rewards (All Guild Members):                     │
│ 🏆 Legendary cosmetic title: "Monument Builder"            │
│ 🎨 Prestige structure visible on world map                  │
│ ✨ +500 guild reputation                                    │
│                                                             │
│ [Contribute] [Contribute All Available] [Cancel]            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Notification System

**Notification Types & Priorities**:

**🔴 Critical (Modal popup, blocks gameplay)**:
- Disaster warning (first notification)
- Disaster impact started
- Settlement under attack (future warfare)
- Critical structure destroyed
- Population below 10

**🟠 High Priority (Banner + sound)**:
- Disaster aftermath report
- Emergency aid request from ally
- Construction complete (important buildings)
- Research complete
- Guild project milestone

**🟡 Medium Priority (Banner, dismissible)**:
- Resource storage at 80%
- Structure health below 40%
- Population happiness below 35%
- Immigration/emigration events
- NPC quest available

**🟢 Low Priority (Toast notification)**:
- Construction progress (25%, 50%, 75%)
- Resource milestones
- Achievement progress
- Guild member online/offline
- Chat messages

**Notification Center** (Persistent icon):
```
┌─────────────────────────────────────────────────────────────┐
│ 🔔 Notifications (8)                                   [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ 🔴 2m ago - Earthquake aftermath: 12 casualties             │
│ 🟠 15m ago - Hospital construction complete                 │
│ 🟡 1h ago - Farm #2 health critical (18%)                   │
│ 🟡 2h ago - PlayerB sent emergency aid                      │
│ 🟢 3h ago - Population reached 150                          │
│ 🟢 4h ago - Guild monument 65% complete                     │
│ 🟢 5h ago - NPC quest: "Harvest Festival"                   │
│ 🟢 6h ago - Achievement: "Disaster Survivor" 8/25           │
│                                                             │
│ [Mark All Read] [Clear All] [Settings]                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```
│                                                     │
│  📊 Resources                 👥 Population         │
│  ├─ Food: 1,234 / 5,000      ├─ Current: 150       │
│  ├─ Water: 890 / 5,000       ├─ Capacity: 200      │
│  ├─ Wood: 2,100 / 5,000      ├─ Happiness: 75% 😊  │
│  ├─ Stone: 450 / 5,000       └─ Growth: +2.1%/hr   │
│  └─ Ore: 89 / 5,000                                │
│                                                     │
│  🏗️ Structures (12)          ⚡ Production          │
│  ├─ Houses: 5                ├─ Food: +50/min      │
│  ├─ Farms: 3                 ├─ Water: +30/min     │
│  └─ Warehouses: 2            └─ Wood: +20/min      │
│                                                     │
│  [➕ Build Structure]  [🗺️ View Map]  [💱 Trade]    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Mobile & Responsive Design

**Compact Dashboard (Mobile View)**:

```
┌─────────────────────────┐
│ [☰] UNCHARTED LANDS [🔔]│
├─────────────────────────┤
│ 📦 Resources ▼          │
│  Food: 1,234 / 5,000    │
│  Water: 890 / 5,000     │
│  [View All ▼]           │
├─────────────────────────┤
│ 👥 Population ▼         │
│  Current: 150 / 200     │
│  Happiness: 75% 😊      │
├─────────────────────────┤
│ 🏗️ Structures (12) ▼    │
│  Houses: 5              │
│  Farms: 3               │
│  [View All ▼]           │
├─────────────────────────┤
│ ⚠️ EARTHQUAKE WARNING   │
│  Impact in: 1h 23m      │
│  [Details] [Prepare]    │
└─────────────────────────┘
```

**Touch Interactions**:
- **Tap**: Select structure, open details
- **Long Press**: Quick actions menu (repair, upgrade, demolish)
- **Swipe Left**: Delete notification, cancel queued construction
- **Swipe Right**: Mark notification as read, accept aid request
- **Pinch-to-Zoom**: World map navigation
- **Drag**: Reorder construction queue, move structures (if allowed)

**Responsive Breakpoints**:
```javascript
{
  mobile: "320px - 767px",      // Single column, collapsible sections
  tablet: "768px - 1023px",     // Two columns, reduced spacing
  desktop: "1024px - 1919px",   // Full layout, standard spacing
  ultrawide: "1920px+"          // Extended layout, side panels
}
```

### Accessibility Features

**WCAG 2.1 AA Compliance**:

**Keyboard Navigation**:
- `Tab` / `Shift+Tab`: Navigate between interactive elements
- `Enter` / `Space`: Activate buttons, toggle checkboxes
- `Escape`: Close modals, cancel actions
- `Arrow Keys`: Navigate lists, adjust sliders
- `Home` / `End`: Jump to first/last item in lists
- `Ctrl+Home`: Return to main dashboard

**Screen Reader Support**:

```html
<!-- Disaster Warning Example -->
<div role="alert" aria-live="assertive" aria-atomic="true">
  <h2>Earthquake Warning</h2>
  <p>Severity: Major (60 out of 100)</p>
  <p>Impact in: 1 hour, 23 minutes, 45 seconds</p>
  <p>Affected region: Coastal Plains</p>
  <p>Preparedness: 65 out of 100. Good preparedness level.</p>
</div>

<!-- Structure Health Example -->
<div role="status" aria-live="polite">
  <h3>Farm Number 2</h3>
  <progress value="54" max="100" aria-label="Structure health"></progress>
  <p>Health: 54 percent. Damaged. Production reduced by 60 percent.</p>
</div>
```

**Visual Accessibility**:
- **Color Contrast**: 4.5:1 for normal text, 3:1 for large text
- **Color Blind Modes**:
  - Deuteranopia (red-green)
  - Protanopia (red-green)
  - Tritanopia (blue-yellow)
  - Monochromacy (grayscale)
- **Adjustable Font Sizes**: 100%, 125%, 150%, 175%, 200%
- **Focus Indicators**: 3px solid high-contrast outline on focused elements
- **Alternative Text Labels**: Toggle to show text labels alongside icons

**Reduced Motion**:
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: opacity 0.2s ease !important;
  }
  
  /* Disable disaster shake effects */
  .earthquake-effect {
    animation: none;
  }
}
```

**Customizable UI**:
- **High Contrast Mode**: Black/white/yellow color schemes
- **Dyslexia-Friendly Font**: OpenDyslexic font option
- **Simplified UI**: Reduce visual complexity, hide decorative elements
- **Notification Sound Volume**: 0% (mute) to 100%
- **Screen Reader Verbosity**: Brief (essential only) vs. Detailed (full descriptions)

### Information Architecture

**Navigation Hierarchy**:

```
Main Dashboard (Primary)
├─ Settlement View
│  ├─ Resources Panel
│  ├─ Population Panel
│  ├─ Structures Panel
│  ├─ Production Panel
│  └─ Construction Queue Panel
│
World Map (Secondary)
├─ Settlement Locations
├─ Resource Tiles
├─ Disaster Overlays
├─ Ally Settlements
└─ NPC Settlements
│
Cooperative (Secondary)
├─ Alliances
├─ Guild
├─ Trade
└─ Aid Requests
│
Progression (Tertiary)
├─ Research Tree
├─ Achievements
├─ Reputation & Stats
└─ Leaderboards
│
System (Utility)
├─ Settings
├─ Notifications
├─ Help & Tutorial
└─ Account Management
```

**Context-Sensitive Help**:
- **Hover Tooltips**: Brief description + keyboard shortcut
- **[?] Icon**: Opens detailed help modal with examples

Example Tooltips:
- "**Emergency Shelter**: Protects 50 population during disasters. Costs 5 food, 10 water per hour when active. Press 'S' to toggle shelter activation."
- "**Construction Queue**: Build up to 3 structures simultaneously. Queue up to 10 structures in advance. Drag to reorder queue."

**Global Search** (`Ctrl+K`):
- **Structures**: "Find Hospital" → Shows all hospitals + build option
- **Resources**: "Food production" → Shows all farms + production stats
- **Players**: "@PlayerB" → Opens player profile + aid interface
- **Help**: "How to repair structures" → Opens relevant help article
- **Commands**: "/build farm" → Opens build menu at Farm

### Performance & Loading States

**Loading Indicators**:

```
┌─────────────────────────────────┐
│     🌍 LOADING WORLD...         │
│                                 │
│  ████████░░░░░░░░░░░░ 50%      │
│                                 │
│  Generating terrain...          │
│  250,000 / 500,000 tiles        │
│                                 │
│  [Cancel]  [Run in Background]  │
└─────────────────────────────────┘
```

```
┌─────────────────────────────────┐
│   SYNCING GAME STATE...         │
│                                 │
│  ✓ Settlements                  │
│  ✓ Resources                    │
│  ⏳ Structures                   │
│  ⏳ Population                   │
│  ⏳ Active disasters             │
│                                 │
│  Almost ready...                │
└─────────────────────────────────┘
```

**Progressive Enhancement**:
1. **0-2 seconds**: Show dashboard skeleton (empty panels with loading spinners)
2. **2-3 seconds**: Display resources & population (from cached data if available)
3. **3-4 seconds**: Render structure list with basic stats
4. **4-5 seconds**: Connect to Socket.IO, enable live updates
5. **5+ seconds**: Load disaster overlays, guild data, secondary features

**Offline Support**:

```
┌─────────────────────────────────────┐
│  ⚠️ CONNECTION LOST                 │
│                                     │
│  You're offline. Changes will sync  │
│  when reconnected.                  │
│                                     │
│  Limited features available:        │
│  ✓ View settlements (cached)        │
│  ✓ Plan construction queue          │
│  ✓ Review disaster history          │
│  ✗ Build structures (requires sync) │
│  ✗ Send aid to allies               │
│                                     │
│  [Retry Connection]                 │
└─────────────────────────────────────┘
```

### Error Handling & User Feedback

**Error Display**:

**Validation Error**:
```
┌───────────────────────────────┐
│  ❌ Cannot Build Hospital     │
│                               │
│  Insufficient resources:      │
│  • Wood: 120 / 500 ❌         │
│  • Stone: 200 / 200 ✓         │
│  • Ore: 0 / 50 ❌             │
│                               │
│  Missing: 380 Wood, 50 Ore    │
│                               │
│  [Cancel]  [Trade for Wood]   │
└───────────────────────────────┘
```

**Network Error (Recoverable)**:
```
┌───────────────────────────────────┐
│  ⚠️ Action Failed                 │
│                                   │
│  Could not send aid to PlayerB    │
│  due to network issue.            │
│                                   │
│  Resources not deducted.          │
│                                   │
│  [Retry]  [Cancel]                │
└───────────────────────────────────┘
```

**Server Error (Critical)**:
```
┌──────────────────────────────────────┐
│  🔴 SERVER ERROR                     │
│                                      │
│  The game server encountered an      │
│  unexpected error.                   │
│                                      │
│  Your progress is saved.             │
│  Please refresh the page.            │
│                                      │
│  Error ID: ERR-2025-11-13-1234       │
│                                      │
│  [Refresh Page]  [Contact Support]   │
└──────────────────────────────────────┘
```

**Success Feedback**:
```
Toast notification (bottom-right, auto-dismiss):
┌─────────────────────────────────┐
│ ✓ Hospital construction started!│
│   (2 hours)                     │
└─────────────────────────────────┘
```

### User Onboarding & Tutorials

**Interactive Tutorial**:

**Step 1: Welcome**
```
┌──────────────────────────────────────────┐
│        Welcome to Uncharted Lands!       │
│                                          │
│  A cooperative settlement-building game  │
│  focused on disaster survival and        │
│  collaboration.                          │
│                                          │
│  You'll learn:                           │
│  ✓ Resource management                   │
│  ✓ Building structures                   │
│  ✓ Population happiness                  │
│  ✓ Disaster preparation                  │
│  ✓ Helping allies                        │
│                                          │
│  [Start Tutorial]  [Skip]  [Learn More]  │
└──────────────────────────────────────────┘
```

**Step 2: Settlement Placement**
```
┌──────────────────────────────────────┐
│      Choose Your Starting Location   │
│                                      │
│  Click a highlighted tile to found   │
│  your first settlement.              │
│                                      │
│  💡 Tip: Look for tiles with high    │
│     Food and Water.                  │
│                                      │
│  [Show Resource Overlay]             │
└──────────────────────────────────────┘

[Map with good starter tiles highlighted in green]
```

**Step 3: First Structure**
```
┌──────────────────────────────────┐
│      Build Your First Farm       │
│                                  │
│  Farms produce food to sustain   │
│  your population.                │
│                                  │
│  Resources needed:               │
│  • 20 Wood ✓                     │
│  • 10 Stone ✓                    │
│                                  │
│  [Build Farm] ← Click here       │
└──────────────────────────────────┘
```

**Contextual Tips** (non-intrusive):
```
┌─────────────────────────────────────────┐
│ 💡 Tip of the Hour:                     │
│                                         │
│ "Build Emergency Shelters before        │
│  disasters strike! They protect your    │
│  population from casualties."           │
│                                         │
│ [Dismiss]  [More Tips]  [Never Show]    │
└─────────────────────────────────────────┘
```

---

## See Also

- **[[Core Game Systems|GDD-03-Core-Game-Systems]]** - Game mechanics that drive the UI
- **[[Content & Balance|GDD-06-Content-Balance]]** - Values and formulas displayed in the UI
- **[[Technical Architecture|GDD-05-Technical-Architecture]]** - Frontend implementation details
- **[[Future Roadmap|GDD-08-Future-Roadmap]]** - Planned UI/UX improvements

---

**Navigation**: [[<- Previous: Content & Balance|GDD-06-Content-Balance]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Next: Future Roadmap ->|GDD-08-Future-Roadmap]]
