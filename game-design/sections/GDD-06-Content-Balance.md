# 6. Content & Balance

> **Navigation**: [[<- Previous: Technical Architecture|GDD-05-Technical-Architecture]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Next: User Experience ->|GDD-07-User-Experience]]  
> **Part of**: [[Complete Game Design Document|GDD-Monolith]]  
> **Last Updated**: November 13, 2025

---

## Resource Balance Table

| Resource | Base Rate | Common Uses         | Storage Priority | Abundance        |
| -------- | --------- | ------------------- | ---------------- | ---------------- |
| Food     | 2.0/tick  | Population, Trading | High             | High (grassland) |
| Water    | 1.5/tick  | Population, Farming | High             | Medium           |
| Wood     | 1.0/tick  | Construction, Fuel  | Medium           | High (forest)    |
| Stone    | 0.8/tick  | Buildings, Walls    | Medium           | Medium           |
| Ore      | 0.5/tick  | Tools, Weapons      | Low              | Low (mountains)  |

---

### Disaster Balance

#### Disaster Frequency Rates

**By World Template** (Regional Disasters):
| Template | Check Frequency | Probability per Hour | Expected Disasters per Region |
|----------|-----------------|---------------------|-------------------------------|
| **Rare Mode** | Every hour | 0.5% (0.005) | 1 every 7-14 days |
| **Normal Mode** | Every hour | 1.5% (0.015) | 1 every 3-7 days |
| **Frequent Mode** | Every hour | 4.0% (0.04) | 1 every 1-3 days |

**Note**: Probabilities are per region, not per world. Larger worlds with more regions will see more total disasters, but any individual settlement's region maintains the same frequency.

**World-Scale Disasters** (Pre-Scheduled):

- **First World Event**: 100 hours after world creation
- **Subsequent Events**: Every 30-60 days (randomized)
- **Late Game Frequency**: Every 15-30 days (after 500+ hours world time)

#### Disaster Severity Scale

| Severity         | Range  | Casualties (Unsheltered) | Structure Damage   | Happiness Impact | Description                                 |
| ---------------- | ------ | ------------------------ | ------------------ | ---------------- | ------------------------------------------- |
| **Minor**        | 0-25   | 0-5% population          | 5-15% health loss  | -10 happiness    | Small inconvenience, minimal lasting impact |
| **Moderate**     | 26-50  | 5-15% population         | 15-35% health loss | -20 happiness    | Significant damage, requires repair effort  |
| **Major**        | 51-75  | 15-30% population        | 35-60% health loss | -30 happiness    | Heavy damage, substantial casualties        |
| **Catastrophic** | 76-100 | 30-60% population        | 60-90% health loss | -50 happiness    | Devastating impact, long recovery period    |

**Severity Formula** (for random disasters):

```
Base Severity = 20 + (rand(0, 60)) // Random 20-80 range

World Template Modifier:
- Mild:          Base × 0.7  (14-56 severity)
- Normal:        Base × 1.0  (20-80 severity)
- Catastrophic:  Base × 1.3  (26-104, capped at 100)

Biome Vulnerability Modifier:
- Resistant biome:  Severity × 0.8
- Neutral biome:    Severity × 1.0
- Vulnerable biome: Severity × 1.2

Final Severity = min(100, Base × Template × Biome)
```

#### Structure Damage Calculation

**Base Damage Formula**:

```
Net Damage = (Disaster Severity - Settlement Preparedness) ± 20% variance

Where Preparedness = sum of:
- Shelter capacity coverage:     +0 to +30 (10% coverage = +3)
- Warning systems active:        +5 to +15 (basic to advanced)
- Disaster-specific defenses:    +10 to +30 (relevant structures)
- Fortress specialization:       +30 (if specialized)
- Resilience score:              +0 to +20 (5 resilience = +1)

Variance = ±20% random (prevents perfect prediction)

Example:
Severity 60 earthquake, Preparedness 30
Net = (60 - 30) ± 20% = 30 ± 6 = 24-36% damage
```

**Structure Health Impact**:

```
Health Loss = Net Damage × (1 - Structure Resistance)

Structure-Specific Resistances:
- SEISMIC_FOUNDATION:    -60% earthquake damage
- FIRE_RESISTANT_WOOD:   -70% fire damage
- FORTRESS:              -30% all damage
- STORM_BARRIER:         -60% flood/tsunami damage
- ADVANCED_GREENHOUSE:   -40% drought damage
- DEEP_MINING_COMPLEX:   +40% earthquake vulnerability (negative resistance)
```

**Casualty Calculation**:

```
Base Casualties = (Unsheltered Population) × (Severity / 100) × Disaster Multiplier

Disaster Type Multipliers:
- Earthquake:      1.0 (standard)
- Flood:           0.8 (warning time helps)
- Wildfire:        0.9 (visible approach)
- Plague:          1.2 (spreads over time)
- Tsunami:         1.5 (devastating to coastal)
- Drought:         0.6 (slow-acting, allows response)

Casualties Saved by Hospital:
Final Casualties = Base × (1 - Hospital Save Rate)

Hospital Save Rates:
- No hospital:              0% saved
- Hospital (no supplies):   0% saved
- Hospital Level 1:         50% saved (if herbs/water/food available)
- Hospital Level 3:         65% saved
- Hospital Level 5:         75% saved
```

#### Repair Cost Multipliers

**By Disaster Type** (Cost per 10% health restored):
| Disaster Type | Cost Multiplier | Reasoning |
|---------------|-----------------|-----------|
| **Fire** | 0.15 (15%) | Localized damage, easy to repair |
| **Storm** | 0.20 (20%) | Water damage, roof repairs |
| **Drought** | 0.20 (20%) | Infrastructure stress, cracking |
| **Earthquake** | 0.25 (25%) | Foundation cracks, structural |
| **Flood** | 0.30 (30%) | Water + mud + structural damage |
| **Tornado** | 0.35 (35%) | Scattered debris, widespread damage |
| **Tsunami** | 0.40 (40%) | Water + debris + foundation damage |
| **Catastrophic** | 0.50 (50%) | Extreme damage, may be cheaper to rebuild |

**Repair Cost Formula**:

```
Repair Cost = Original Structure Cost × Disaster Multiplier × (Health to Restore / 10)

Example:
Hospital: { wood: 500, stone: 300, ore: 100 }
Earthquake damage: 30% health lost
Cost = { wood: 500, stone: 300, ore: 100 } × 0.25 × 3
     = { wood: 375, stone: 225, ore: 75 }
     = 75% of original cost to repair 30% damage
```

**Emergency Repair Discount**:

```
Available: 48 hours after disaster impact ends
Discount: 50% off repair costs
Rationale: Encourage rapid recovery, simulate emergency response efficiency

Example (same hospital):
Normal repair: { wood: 375, stone: 225, ore: 75 }
Emergency: { wood: 188, stone: 113, ore: 38 }
```

**Passive Repair** (Automatic, if Workshop exists):

```
Rate: 1% health per hour
Cost: FREE
Limitation: Only works on structures above 20% health
Rationale: Slow recovery without player intervention
```

---

### Construction Time Balance

#### Complete Construction Time Table

**Tier 1: Basic Structures** (0-5 minutes)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| TENT | 0 | Instant | { wood: 10 } | 0 |
| FARM | 180 | 3 minutes | { wood: 20, stone: 10 } | 2 |
| LUMBER_MILL | 180 | 3 minutes | { wood: 20, stone: 10 } | 2 |
| QUARRY | 180 | 3 minutes | { wood: 20, stone: 10 } | 3 |
| MINE | 240 | 4 minutes | { wood: 30, stone: 20 } | 3 |
| STORAGE | 300 | 5 minutes | { wood: 40, stone: 20 } | 0 |

**Tier 2: Intermediate Structures** (5-30 minutes)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| HOUSE | 600 | 10 minutes | { wood: 50, stone: 20 } | 0 |
| WORKSHOP | 900 | 15 minutes | { wood: 60, stone: 60, ore: 30 } | 2 |
| MARKETPLACE | 1800 | 30 minutes | { wood: 120, stone: 80 } | 0 |
| NPC_EMBASSY | 1200 | 20 minutes | { wood: 600, stone: 400, ore: 200 } | 0 |
| TRADE_CARAVAN_STATION | 1200 | 20 minutes | { wood: 400, stone: 300, ore: 100 } | 0 |

**Tier 3: Advanced Structures** (30min - 4 hours)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| TOWN_HALL | 3600 | 1 hour | { wood: 200, stone: 150, ore: 50 } | 0 |
| RESEARCH_LAB | 5400 | 1.5 hours | { wood: 500, stone: 400, ore: 200 } | 5 |
| HOSPITAL | 7200 | 2 hours | { wood: 500, stone: 300, ore: 100 } | 3 |
| LIBRARY | 3600 | 1 hour | { wood: 400, stone: 300 } | 0 |
| RELIEF_CENTER | 4800 | 1.3 hours | { wood: 400, stone: 250 } | 0 |
| DISASTER_COMMAND_CENTER | 14400 | 4 hours | { wood: 800, stone: 600, ore: 300 } | 0 |

**Tier 4: Disaster Defense** (2-8 hours)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| EMERGENCY_SHELTER | 7200 | 2 hours | { wood: 300, stone: 200 } | 0 |
| WATCHTOWER | 10800 | 3 hours | { wood: 200, stone: 150 } | 2 |
| SEISMOLOGY_STATION | 21600 | 6 hours | { wood: 600, stone: 500, ore: 300 } | 3 |
| METEOROLOGY_CENTER | 21600 | 6 hours | { wood: 600, stone: 500, ore: 300 } | 3 |
| NPC_GUEST_QUARTERS | 7200 | 2 hours | { wood: 300, stone: 200 } | 0 |

**Tier 5: Guild & Specialization** (12 hours - 30 days)
| Structure | Time (seconds) | Time (display) | Cost | Population Required |
|-----------|----------------|----------------|------|---------------------|
| GUILD_HEADQUARTERS | 86400 | 24 hours | { wood: 1000, stone: 800, ore: 300 } | 0 |
| GUILD_OUTPOST | 7200 | 2 hours | { wood: 200, stone: 150 } | 0 |
| GUILD_WORKSHOP | 43200 | 12 hours | { wood: 600, stone: 500, ore: 200 } | 0 |
| GUILD_MONUMENT | 2592000 | 30 days | { wood: 5000, stone: 5000, ore: 2000 } | 0 |
| ALLIANCE_PAVILION | 28800 | 8 hours | { wood: 800, stone: 600, ore: 200 } | 0 |
| ADVANCED_GREENHOUSE | 43200 | 12 hours | { wood: 1200, stone: 800, ore: 300 } | 0 |
| DEEP_MINING_COMPLEX | 57600 | 16 hours | { wood: 1500, stone: 1000, ore: 500 } | 0 |
| FORTRESS | 86400 | 24 hours | { wood: 800, stone: 2000, ore: 800 } | 0 |
| GRAND_MARKET | 43200 | 12 hours | { wood: 1000, stone: 800, ore: 600 } | 0 |
| ADVANCED_ACADEMY | 57600 | 16 hours | { wood: 1500, stone: 1200, ore: 800 } | 0 |

#### Construction Speed Modifiers

**Workshop Bonus**:

```
Speed Increase: +10% faster construction (0.9x time)
Applies to: All structures
Stacks: Yes (multiple workshops stack, max +30% at 3+ workshops)

Example:
House normally 600 seconds (10 min)
With 1 Workshop: 540 seconds (9 min)
With 3 Workshops: 420 seconds (7 min)
```

**Guild Workshop Bonus** (For guild projects only):

```
Speed Increase: +20% faster construction (0.8x time)
Applies to: Guild-specific structures (Guild Workshop, Monument, etc.)
Stacks with: Regular workshop bonus

Example:
Guild Monument normally 2,592,000 seconds (30 days)
With Guild Workshop: 2,073,600 seconds (24 days)
```

**Emergency Construction** (During disaster warning/aftermath):

```
Available: 24 hours before disaster + 72 hours after
Speed: 2x faster (0.5x time)
Cost: 2.5x resource cost
Applies to: Disaster response structures only
  - Emergency Shelter
  - Hospital
  - Relief Center
  - Housing (post-disaster only)

Example:
Emergency Shelter normally 7200 seconds (2 hours), cost { wood: 300, stone: 200 }
Emergency mode: 3600 seconds (1 hour), cost { wood: 750, stone: 500 }
```

#### Construction Queue Rules

```
Max Simultaneous: 3 structures building at once
Max Queue Size: 10 structures waiting
Queue Management:
  - Can reorder queue anytime (drag and drop)
  - Can cancel queued items (100% refund if not started)
  - Cannot cancel in-progress (50% refund if cancelled)
  - Emergency constructions jump queue (become active immediately)

Per-Settlement Queues:
  - Each settlement has independent queue
  - Cannot share workers between settlements
  - Population must be available at build start
```

#### Upgrade Time & Costs

**Upgrade Time Formula**:

```
Upgrade Time = Base Construction Time × 0.5

Example:
House base time: 600 seconds (10 min)
Upgrade time: 300 seconds (5 min) per level
```

**Upgrade Cost Formula**:

```
Level N Cost = Base Cost × (1.5 ^ (N - 1))

Example: House
Level 1: { wood: 50, stone: 20 }           (base cost)
Level 2: { wood: 75, stone: 30 }           (1.5x)
Level 3: { wood: 113, stone: 45 }          (2.25x)
Level 4: { wood: 169, stone: 68 }          (3.38x)
Level 5: { wood: 254, stone: 102 }         (5.06x)
```

---

### Resource Consumption Balance

#### Population Consumption (Per Capita Per Tick)

**Base Rates** (60 ticks/second):

```
Food:  0.005 units per person per tick  = 18 units/hour
Water: 0.010 units per person per tick  = 36 units/hour

Daily Consumption (24 hours):
Food:  432 units per person per day
Water: 864 units per person per day

Settlement of 100 population:
Food:  43,200 units/day  = 1800 units/hour
Water: 86,400 units/day  = 3600 units/hour
```

#### Structure Maintenance (Passive Upkeep)

**Resource Extractors & Basic Buildings** (Per tick):

```
Wood maintenance:  0.001 units per structure per tick  = 3.6 units/hour
Stone maintenance: 0.0005 units per structure per tick = 1.8 units/hour
Ore maintenance:   0.00025 units per structure per tick = 0.9 units/hour

Maintenance Cost Examples:
Farm (Tier 1):     ~6 units wood+stone per day
Workshop (Tier 2): ~10 units wood+stone+ore per day
Town Hall (Tier 3): ~15 units wood+stone+ore per day
```

**Note**: Extractors produce far more than they consume in maintenance (net positive)

#### Guild & Social Structure Upkeep (Passive)

**Per Hour Consumption**:
| Structure | Food | Water | Wood | Stone | Ore | Notes |
|-----------|------|-------|------|-------|-----|-------|
| **Guild HQ** | 10 | - | 5 | - | - | Main guild base |
| **Guild Outpost** | 5 | - | 2 | - | - | Member outposts |
| **Guild Workshop** | 15 | - | 10 | - | 5 | Active crafting |
| **Guild Monument** | - | - | 20 | 10 | - | Prestige structure |
| **Alliance Pavilion** | 10 | - | 5 | - | - | Coordination hub |
| **NPC Embassy** | 5 | 5 | - | - | - | Diplomatic relations |

**Design Note**: Guild structures have meaningful but manageable upkeep. A guild with HQ + 5 outposts + workshop costs ~75 food, ~42 wood, ~5 ore per hour total across all members.

#### Specialization Structure Upkeep (Passive)

**Per Hour Consumption**:
| Specialization | Food | Water | Wood | Stone | Ore | Benefit | Drawback |
|----------------|------|-------|------|-------|-----|---------|----------|
| **Agricultural** (Greenhouse) | 20 | 30 | 10 | - | - | +50% food/herb production | -30% ore, -20% stone |
| **Mining** (Deep Mining) | 30 | 40 | - | - | 10 | +60% ore, +40% stone | -20% food, +30% water consume |
| **Defensive** (Fortress) | 40 | - | - | 20 | 10 | +30% disaster resistance | -15% all production |
| **Trade** (Grand Market) | 25 | - | 15 | - | - | +25% trade discount | -20% resource production |
| **Research** (Academy) | 35 | - | 20 | - | 15 | +50% research speed | -25% resource production |

**Specialization Philosophy**: High commitment (can't easily switch), significant bonuses, notable drawbacks, meaningful upkeep costs

#### Active Consumption (Disaster Response Structures)

**During Activation** (Per Hour):
| Structure | When Active | Food | Water | Wood | Ore | Effect |
|-----------|-------------|------|-------|------|-----|--------|
| **Emergency Shelter** | Sheltering population | 5 | 10 | - | - | Per hour, protects 50 people |
| **Watchtower** | Monitoring enabled | 10 | - | - | - | Advance warning when toggled on |
| **Meteorology Center** | Weather monitoring | 15 | - | - | 5 | Weather disaster warnings |
| **Seismology Station** | Seismic monitoring | 15 | - | - | 5 | Earthquake warnings |
| **Disaster Command** | Coordinating response | 20 | - | 10 | 5 | Command center during disasters |

**Hospital Treatment** (Per Casualty):

```
Resources consumed per person treated:
Herbs: 2 units
Water: 5 units
Food:  3 units

Treatment Duration: 24 hours post-disaster

Example:
50 casualties, Hospital Level 3 (saves 65%)
Treated: 33 people (65% of 50)
Total cost: { herbs: 66, water: 165, food: 99 }
If resources insufficient: Hospital effectiveness reduced proportionally
```

**Relief Center Distribution** (Post-Disaster):

```
Active: 48 hours after disaster impact ends
Distribution per hour:
Food:  50 units
Water: 100 units

Effect: +20 happiness (stabilizes post-disaster morale)
Total 48hr cost: { food: 2400, water: 4800 }
```

**NPC Guest Quarters Hosting** (Per NPC Per Day):

```
Food:  20 units
Water: 20 units
Duration: 7-14 days per NPC visit
Capacity: 3 NPCs simultaneously (base)

Cost for 3 NPCs over 10 days:
Food:  600 units
Water: 600 units

Benefit: Production/research bonuses, relationship gains
```

#### Research Structure Consumption (Active)

**During Active Research** (Per Hour):
| Structure | Food | Wood | Ore | Effect |
|-----------|------|------|-----|--------|
| **Research Lab** | 10 | 5 | 2 | Required for research, base speed |
| **Library** | 5 | 3 | - | +20% research speed when active |
| **Advanced Academy** | 35 | 20 | 15 | +50% research speed (specialization) |

**Total Research Costs**:

```
Example: Researching "Advanced Shelter Tech" (10 hour research)
With Research Lab + Library:
Food:  150 units (10 + 5 per hour × 10 hours)
Wood:  80 units (5 + 3 per hour × 10 hours)
Ore:   20 units (2 per hour × 10 hours)

Player Choice: Can pause research to save resources
```

#### Emergency & Disaster Costs

**Rush Construction** (Emergency Mode):

```
Resource Cost: 2.5x normal construction cost
Speed: 2x faster (0.5x time)
Available: 24hr before + 72hr after disaster

Example: Emergency Shelter
Normal: { wood: 300, stone: 200 } in 2 hours
Emergency: { wood: 750, stone: 500 } in 1 hour
```

**Structure Repair** (See Disaster Balance section for formulas):

```
Cost varies by:
- Disaster type (15%-50% of original cost per 10% health)
- Health to restore
- Emergency discount window (50% off first 48 hours)
```

**Resource Redistribution** (Between Own Settlements):

```
Cost: 10% of transferred amount (transport loss)
Time: Based on distance (1 hour per 100 tiles)

Example:
Transfer 1000 food from Settlement A to Settlement B (200 tiles apart)
Cost: 100 food lost in transit (10%)
Time: 2 hours
Arrives: 900 food
```

**Emergency Aid to Allies**:

```
Cost: Resources sent (no additional cost)
Benefit: +10 reputation, +20 relationship with recipient
Requirement: Alliance Pavilion at sender

Example:
Send 500 food, 1000 water to ally during disaster
Cost: Exactly { food: 500, water: 1000 } from your storage
Benefit: Ally receives full amount, your reputation increases
```

### Population Balance

**Growth Curve**:

```
Population 0-50:   Fast growth (4% per hour at 100 happiness)
Population 50-200: Medium growth (2% per hour)
Population 200+:   Slow growth (1% per hour)
```

**Immigration Rates**:

```
Happiness > 90: 30% chance per 10min check
Happiness > 80: 20% chance
Happiness > 75: 10% chance
Happiness < 75: 0% chance
```

**Emigration Rates**:

```
Happiness < 20: 30% chance per 10min check
Happiness < 30: 20% chance
Happiness < 35: 10% chance
Happiness > 35: 0% chance
```

---

### Structure Health & Repair System

#### Health Thresholds & Performance Effects

**Structure Health States**:

```typescript
interface HealthEffects {
	pristine: {
		range: '95-100%';
		effectiveness: 1.0; // 100% performance
		label: 'Pristine';
		visual: 'No damage indicators';
	};
	excellent: {
		range: '80-94%';
		effectiveness: 0.95; // 95% performance
		label: 'Excellent Condition';
		visual: 'Minor wear visible';
	};
	good: {
		range: '60-79%';
		effectiveness: 0.85; // 85% performance
		label: 'Good Condition';
		visual: 'Some damage, functional';
	};
	damaged: {
		range: '40-59%';
		effectiveness: 0.6; // 60% performance
		label: 'Damaged';
		visual: 'Visible cracks, smoke';
	};
	poor: {
		range: '20-39%';
		effectiveness: 0.25; // 25% performance
		label: 'Poor Condition';
		visual: 'Heavy damage, unstable';
	};
	critical: {
		range: '1-19%';
		effectiveness: 0.1; // 10% performance
		label: 'Critical';
		visual: 'Near collapse, debris';
	};
	destroyed: {
		range: '0%';
		effectiveness: 0.0; // Non-functional
		label: 'Destroyed';
		visual: 'Rubble only';
	};
}
```

**Performance Impact Examples**:

```
Farm at 100% health: Produces 100 food/hour
Farm at 85% health:  Produces 85 food/hour  (excellent condition)
Farm at 60% health:  Produces 51 food/hour  (good condition)
Farm at 40% health:  Produces 24 food/hour  (damaged)
Farm at 20% health:  Produces 5 food/hour   (poor condition)
Farm at 10% health:  Produces 1 food/hour   (critical)
Farm at 0% health:   Produces 0 food/hour   (destroyed)

Hospital at 50% health: Saves only 30% of casualties (instead of 50%)
Shelter at 30% health:  Capacity reduced to 15 people (instead of 50)
Watchtower at 40% health: Warning time reduced to 24 min (instead of 1 hour)
```

**Repair Priority Recommendations**:

```
1. Critical structures (0-19% health): Repair immediately or demolish
2. Poor condition (20-39% health): Repair soon to avoid further degradation
3. Damaged (40-59% health): Plan repair when resources available
4. Good/Excellent (60-94% health): Can wait, passive repair sufficient
5. Pristine (95-100% health): No action needed
```

#### Structure Damage Display

**Visual Indicators**:

```
Health Range | Color | Icon | Animation
-------------|-------|------|------------
95-100%      | Green | ✓    | None
80-94%       | Green | ⚠    | None
60-79%       | Yellow| ⚠    | None
40-59%       | Orange| ⚠    | Slight smoke
20-39%       | Red   | ⚠    | Smoke, cracks
1-19%        | Red   | ⚠⚠   | Heavy smoke, debris
0%           | Gray  | ✗    | Rubble pile
```

**Tooltip Information** (On Hover):

```
┌───────────────────────────────────────┐
│ Farm #1                               │
├───────────────────────────────────────┤
│ Health: 73% (Good Condition)          │
│ Effectiveness: 85% (-15% production)  │
│                                       │
│ Damage Source: Earthquake (2 days ago)│
│                                       │
│ Repair Cost:                          │
│   Wood: 150                           │
│   Stone: 90                           │
│                                       │
│ Repair Time: Instant (with Workshop)  │
│                                       │
│ [Repair Now] [Passive Repair: 27hrs] │
└───────────────────────────────────────┘
```

---

### World Template Modifiers

#### Template Types & Settings

**1. SURVIVAL MODE** (Hardcore Realism):

```
Magic Level: NONE
Difficulty: HARDCORE

Resource Settings:
- Abundance: SCARCE
- Depletion Enabled: Yes
- Depletion Rate: 1.5x faster
- Production Multiplier: 0.7x
- Consumption Multiplier: 1.3x

Disaster Settings:
- Frequency: FREQUENT (4% per hour)
- Severity Multiplier: 1.2x
- Warning Time: -25% (harder to prepare)

Special Features:
- Special Resources: Disabled
- NPC Settlements: Limited (fewer available)

Population:
- Growth Rate: 0.8x slower
- Emigration: 1.5x more likely
- Happiness: -10 base penalty

Target Audience: Hardcore strategy fans, simulation enthusiasts
```

**2. STANDARD MODE** (Balanced Experience) - **DEFAULT**:

```
Magic Level: LOW
Difficulty: NORMAL

Resource Settings:
- Abundance: NORMAL
- Depletion Enabled: Yes
- Depletion Rate: 1.0x (0.1% per hour extraction)
- Production Multiplier: 1.0x
- Consumption Multiplier: 1.0x

Disaster Settings:
- Frequency: NORMAL (1.5% per hour)
- Severity Multiplier: 1.0x
- Warning Time: Standard (2-4 hours base)

Special Features:
- Special Resources: Enabled
- NPC Settlements: Normal density

Population:
- Growth Rate: 1.0x
- Emigration: Standard rates
- Happiness: No modifiers

Target Audience: Most players, recommended for first playthrough
```

**3. RELAXED MODE** (Casual Building):

```
Magic Level: LOW
Difficulty: CASUAL

Resource Settings:
- Abundance: ABUNDANT
- Depletion Enabled: No (infinite resources)
- Depletion Rate: N/A
- Production Multiplier: 1.5x
- Consumption Multiplier: 0.7x

Disaster Settings:
- Frequency: RARE (0.5% per hour)
- Severity Multiplier: 0.7x (milder disasters)
- Warning Time: +50% (more time to prepare)

Special Features:
- Special Resources: Enabled
- NPC Settlements: High density

Population:
- Growth Rate: 1.3x faster
- Emigration: 0.5x less likely
- Happiness: +10 base bonus

Target Audience: Casual players, builders, social/cooperative focus
```

**4. FANTASY MODE** (High Magic):

```
Magic Level: HIGH
Difficulty: NORMAL

Resource Settings:
- Abundance: NORMAL
- Depletion Enabled: Yes (with regeneration)
- Depletion Rate: 0.5x slower
- Regeneration Rate: 2.0x (resources slowly regenerate)
- Production Multiplier: 1.2x
- Consumption Multiplier: 0.9x

Disaster Settings:
- Frequency: NORMAL (1.5% per hour)
- Severity Multiplier: 1.0x
- Warning Time: Standard
- Types: Includes magical disasters (mana storms, etc.)

Special Features:
- Special Resources: Enhanced (magical variants)
- NPC Settlements: Includes mystical settlements
- Unique Mechanics: Enchantments, magical structures

Population:
- Growth Rate: 1.1x
- Emigration: Standard rates
- Happiness: Magical bonuses available

Target Audience: Fantasy fans, creative gameplay
```

**5. APOCALYPSE MODE** (Extreme Challenge):

```
Magic Level: LOW
Difficulty: EXTREME

Resource Settings:
- Abundance: EXTREME_SCARCITY
- Depletion Enabled: Yes
- Depletion Rate: 2.0x faster
- Production Multiplier: 0.5x
- Consumption Multiplier: 1.5x

Disaster Settings:
- Frequency: CONSTANT (8% per hour + guaranteed weekly disasters)
- Severity Multiplier: 1.5x
- Warning Time: -50% (very short warnings)
- World-Scale Disasters: More frequent (every 7-14 days)

Special Features:
- Special Resources: Very rare
- NPC Settlements: Desperate, need constant aid
- Solo Play: Disabled (guilds/alliances required)

Population:
- Growth Rate: 0.5x slower
- Emigration: 2.0x more likely
- Happiness: -20 base penalty
- Morale: Constant stress

Requirements:
- Minimum 10 players per world
- Mandatory guild membership
- Requires Discord/voice coordination

Target Audience: Elite players, guilds seeking ultimate challenge
```

#### Custom Template Builder

**Player-Configurable Settings**:

```
Base Template: Choose from 5 presets
Then customize:

Resources:
- Abundance: Slider (0.5x to 2.0x)
- Depletion: On/Off + Rate slider
- Production: Slider (0.5x to 1.5x)
- Consumption: Slider (0.7x to 1.5x)

Disasters:
- Frequency: Slider (0.2% to 8% per hour)
- Severity: Slider (0.5x to 2.0x)
- Warning Time: Slider (-50% to +100%)

Features:
- Special Resources: On/Off
- NPC Density: Low/Normal/High
- Magic Level: None/Low/High

Population:
- Growth Rate: Slider (0.5x to 1.5x)
- Happiness Modifier: Slider (-20 to +20)

Restrictions:
- Some combinations locked (e.g., can't have extreme disasters + infinite resources)
- Achievements disabled on custom templates
```

---

### Late Game Balance Goals

#### Three-Pillar Optimization Framework

The late game requires mastery of three distinct but interconnected systems:

**Pillar 1: RESERVES** (Quantitative Stockpiling)

```
Goal: Maintain sufficient resource reserves to survive extended disasters

Metrics:
- Food Reserves: X days of population consumption
- Water Reserves: X days of population consumption
- Construction Materials: Enough to rebuild Y critical structures
- Medical Supplies: Herbs/water/food for Z casualties

Progression:
Early Game (0-50 hours):  1-2 days reserves (survival buffer)
Mid Game (50-200 hours):  3-5 days reserves (comfortable safety)
Late Game (200-500 hours): 7-10 days reserves (disaster preparation)
End Game (500+ hours):     14+ days reserves (apocalypse ready)

Calculation:
Reserve Days = Total Storage / Daily Consumption Rate

Example Settlement (100 population):
Daily consumption: 1800 food/hour × 24 = 43,200 food/day
Storage capacity: 300,000 food (with warehouses)
Reserve days: 300,000 / 43,200 = 6.9 days ✓ Late game ready

Challenges:
- Storage capacity limits (need many warehouses)
- Waste if production exceeds consumption
- Opportunity cost (resources not invested in growth)
```

**Pillar 2: DIVERSIFICATION** (Disaster Coverage)

```
Goal: Have defenses for all disaster types in your biome

Metrics:
- Disaster Types Covered: % of possible disasters you can survive
- Defensive Structure Count: # of disaster-specific defenses built
- Shelter Capacity: % of population that can be protected
- Warning Coverage: % of disasters you receive advance warning for

Progression:
Early Game:   1-2 disaster types covered (basic shelters only)
Mid Game:     3-4 disaster types covered (shelters + some warnings)
Late Game:    5-6 disaster types covered (comprehensive defense)
End Game:     All disaster types covered (fortress-level preparation)

Example Settlement in Coastal Biome:
Vulnerable to: Tsunami, Hurricane, Flood, Earthquake (4 types)

Coverage Checklist:
☑ Emergency Shelters (3) - Protects 150 population
☑ Watchtower (1) - 1 hour advance warning (all types)
☑ Storm Barrier - 60% reduction to tsunami/hurricane/flood damage
☑ Seismic Foundation - 60% reduction to earthquake damage
☑ Hospital (Level 3) - Saves 65% of casualties
☑ Relief Center - Post-disaster recovery
☑ Meteorology Center - 3 hour advance warning (weather disasters)
☑ Seismology Station - 2 hour advance warning (seismic disasters)

Result: 100% disaster type coverage ✓ End game ready

Challenges:
- High construction costs (expensive defensive structures)
- Long build times (6+ hours for advanced defenses)
- Cannot cover ALL disasters in ALL biomes (must prioritize)
```

**Pillar 3: EFFICIENCY** (Resource Optimization)

```
Goal: Maximize output per resource invested, minimize waste

Metrics:
- Production per Capita: Resources produced per population
- Waste Percentage: % of production lost to capacity limits
- Structure Utilization: % of structures at optimal performance
- Consumption Efficiency: Population sustained per resource unit

Progression:
Early Game:   50-60% efficiency (learning, experimenting)
Mid Game:     65-75% efficiency (optimized basic production)
Late Game:    80-90% efficiency (advanced optimization)
End Game:     95%+ efficiency (perfect balance achieved)

Calculation:
Efficiency Score = (Actual Production / Theoretical Max) × (1 - Waste%)

Example Settlement:
Theoretical max food production: 1000 food/hour (all farms optimal)
Actual production: 920 food/hour (8% structure damage)
Waste: 2% (occasionally hit storage cap)
Efficiency = (920 / 1000) × (1 - 0.02) = 0.92 × 0.98 = 90.16% ✓ Late game

Optimization Strategies:
- Upgrade structures to max level (reduce per-unit cost)
- Specialize settlements (focus on specific resources)
- Maintain structure health above 80% (minimal performance loss)
- Balance production with consumption (minimize waste)
- Use multiple settlements to distribute production
- Implement just-in-time resource transfers

Challenges:
- Requires careful planning and monitoring
- Disasters disrupt optimization (damage structures)
- Trade-offs between efficiency and resilience
```

#### End-Game Progression Milestones

**Milestone 1: Regional Dominance** (200+ hours)

```
Requirements:
- 3+ settlements in different biomes
- Total population: 500+
- Average 5-day reserves across all settlements
- 75%+ disaster coverage in home biome
- 80%+ efficiency rating

Unlocks:
- Eligible for guild leadership
- Can host world-scale disaster coordination
- Access to tier 3 guild structures
```

**Milestone 2: Disaster Master** (500+ hours)

```
Requirements:
- Survived 25+ disasters with <10% casualties each
- 10-day reserves maintained for 30 consecutive days
- 90%+ disaster coverage (all types in your biomes)
- 85%+ efficiency rating
- Assisted 10+ allies during disasters

Unlocks:
- "Disaster Master" cosmetic title
- Access to advanced defensive structures
- Reduced disaster impact (-10% severity permanently)
- Can mentor new players (official status)
```

**Milestone 3: Three-Pillar Mastery** (1000+ hours)

```
Requirements:
- 14+ day reserves across all settlements
- 100% disaster coverage (all possible threats defended)
- 95%+ efficiency rating maintained for 60 days
- Participated in 5+ world-scale disaster responses
- Led 3+ successful cooperative projects

Unlocks:
- "Resilience Legend" cosmetic title
- Monument construction ability (prestige structures)
- Permanent +20% disaster warning time
- Access to end-game cooperative content
```

#### End-Game Cooperative Challenges

**World Wonder Projects** (Requires guild coordination):

```
Project: Construct massive cooperative structures
Requirements:
- Guild with 25+ members
- Combined resource contribution: 50,000+ per resource type
- 60-day construction period (real-time)
- All members must maintain 90%+ efficiency during construction

Examples:
- Great Observatory: +50% disaster warning time for entire world
- Fortress of Ages: -20% disaster severity for region
- Academy of Knowledge: +30% research speed for all guild members
- Monument of Resilience: Cosmetic prestige, world-famous landmark

Rewards: Permanent world-wide benefits, legendary cosmetic titles
```

**Apocalypse Survival Events** (World-scale mandatory):

```
Trigger: After 1000+ hours world time
Frequency: Once every 60-90 days
Duration: 12-24 hours real-time

Event: Catastrophic world-wide disaster
Requirements:
- ALL players must contribute to defense
- World-wide resource pool: 100,000+ per resource
- Simultaneous coordination across time zones
- 80%+ of active players must participate

Success: World survives, all participants get legendary rewards
Failure: Permanent world-wide debuff (-30% production for 60 days)

Design Goal: Ultimate test of server-wide cooperation
```

#### Balance Philosophy Summary

```
Early Game (0-50 hours):
Focus: Learning mechanics, survival, experimentation
Challenge: Resource scarcity, learning disaster mechanics
Goal: Establish stable first settlement

Mid Game (50-200 hours):
Focus: Expansion, optimization, cooperation
Challenge: Managing multiple settlements, disaster diversity
Goal: Build reserves, diversify defenses

Late Game (200-500 hours):
Focus: Mastery, efficiency, mentorship
Challenge: Balancing three pillars simultaneously
Goal: Achieve 95%+ efficiency while maintaining resilience

End Game (500+ hours):
Focus: Cooperative challenges, world-scale events
Challenge: Perfect optimization under extreme pressure
Goal: Server-wide coordination, legendary achievements

Design Principle:
"Players should never feel they've 'beaten' the game, but always
have meaningful progression toward greater resilience and efficiency.
Cooperation becomes increasingly valuable, culminating in mandatory
world-scale events that require the entire server to succeed."
```

---

## See Also

- **[[Core Game Systems|GDD-03-Core-Game-Systems]]** - Detailed mechanics for resources, structures, population
- **[[Technical Architecture|GDD-05-Technical-Architecture]]** - Implementation details for game systems
- **[[User Experience|GDD-07-User-Experience]]** - How balance values are displayed to players
- **[[GDD Implementation Tracker|GDD-Implementation-Tracker]]** - Current status of balance systems

---

**Navigation**: [[<- Previous: Technical Architecture|GDD-05-Technical-Architecture]] | [[Table of Contents|GDD-Table-of-Contents]] | [[Next: User Experience ->|GDD-07-User-Experience]]
