# Resource Generation System

**Location**: `src/lib/game/resource-generator.ts`

## Overview

The resource generation system creates realistic plot resources based on tile characteristics including elevation, precipitation, temperature, and biome properties. This system replaces the simple formula-based approach with a sophisticated model that considers real-world environmental factors.

## Resource Types

### Energy Resources

#### Solar (1-10 scale)
Represents solar energy potential for power generation.

**Factors:**
- ✅ **Elevation** (+): Higher elevation = thinner atmosphere = more solar radiation
  - +0.5 per 10 elevation units (max +2 bonus)
- ✅ **Temperature** (+): Warmer climates typically have more sun hours
  - Optimal: 15-30°C (+1 bonus)
  - Hot: >30°C (+0.5 bonus)
  - Cold: <0°C (-0.5 penalty)
- ❌ **Precipitation** (-): Rain means clouds which block sunlight
  - -1.5 penalty at 300mm+ precipitation
- 🎲 **Randomness**: ±20% variance
- 🌊 **Ocean**: 30% of base modifier (minimal solar on water)

**Example Values:**
- Mountain peak (elevation 35, low precip): 8-10
- Coastal plain (elevation 3, moderate precip): 4-6
- Rainy forest (elevation 10, high precip): 2-4

#### Wind (1-10 scale)
Represents wind energy potential for power generation.

**Factors:**
- ✅ **Elevation** (+): Higher = more wind exposure
  - Mountains (>25): +2.5
  - Hills (15-25): +1.5
  - Elevated (5-15): +0.5
  - Coastal (0-5): +1.0 (sea breeze)
- ✅ **Temperature Extremes** (+): Pressure differentials create wind
  - Each degree away from 15°C adds +0.05
- ✅ **Precipitation** (+): Storm systems bring wind
  - Heavy rain (>300mm): +1
  - Moderate rain (>200mm): +0.5
- 🎲 **Randomness**: ±20% variance
- 🌊 **Ocean**: +3 bonus (very windy)

**Example Values:**
- Mountain peak: 8-10
- Ocean tile: 7-9
- Sheltered valley: 2-4

### Natural Resources

#### Food (1-10 scale)
Agricultural productivity for growing crops and raising livestock.

**Optimal Conditions:**
- Temperature: 10-25°C
- Precipitation: 200-350mm
- Elevation: 0-10 (river valleys)
- Solar: High (7+)

**Factors:**
- ✅ **Temperature**: Optimal range +2, too hot/cold -1
- ✅ **Precipitation**: Optimal range +2, drought -1.5
- ✅ **Elevation**: Lowlands +1.5, mountains -1
- ✅ **Solar**: Good sun +1, poor sun -0.5
- 🎲 **Randomness**: ±15% variance
- 🌊 **Ocean**: 40% of base modifier (fishing only)

**Example Values:**
- Fertile valley (optimal conditions): 8-10
- Mountain farmland: 2-4
- Desert: 1-2
- Ocean fishing grounds: 1-3

#### Water (1-10 scale)
Water availability for consumption, irrigation, and industry.

**Factors:**
- ✅ **Precipitation** (+): Primary factor
  - Very wet (>300mm): +3
  - Wet (200-300mm): +2
  - Moderate (100-200mm): +1
  - Desert (<50mm): -2
- ✅ **Elevation** (+): Low elevations collect water
  - Lowlands (0-5): +1.5
  - Moderate (5-15): +0.5
  - Mountains (>25): -0.5
- ❌ **Temperature** (-): Heat causes evaporation
  - Hot (>30°C): -1
  - Cold (<0°C): -0.5 (frozen)
- 🎲 **Randomness**: ±10% variance
- 🌊 **Ocean**: Always 10 (requires desalination)

**Example Values:**
- Rainforest lowland: 9-10
- Temperate plain: 5-7
- Desert: 1-2
- Mountain spring: 4-6

#### Wood (0-10 scale)
Timber and wood resources from forests.

**Optimal Conditions:**
- Precipitation: 150-250mm+ (forests need water)
- Temperature: 5-30°C (tree growing range)
- Elevation: 0-20 (below tree line)

**Factors:**
- ✅ **Precipitation** (+): Essential for tree growth
  - Rainforest (>250mm): +3
  - Forest (>150mm): +2
  - Sparse (>100mm): +1
  - Desert (<50mm): -2
- ✅ **Temperature**: Optimal range +1.5, extremes negative
- ✅ **Elevation**: Low/mid elevations +1, high mountains -1.5
- 🎲 **Randomness**: ±15% variance
- 🌊 **Ocean**: 0 (no trees)

**Example Values:**
- Dense rainforest: 8-10
- Temperate forest: 5-7
- Sparse woodland: 2-4
- Tundra/Desert: 0-1

#### Stone (1-10 scale)
Building stone and quarry materials.

**Factors:**
- ✅ **Elevation** (+): Primary factor - higher = more exposed rock
  - High mountains (>30): +4
  - Mountains (20-30): +3
  - Hills (10-20): +2
  - Elevated (5-10): +1
- ❌ **Precipitation** (-): Heavy vegetation covers stone
  - Desert (<100mm): +1.5 (exposed)
  - Rainforest (>300mm): -0.5 (covered)
- 🎲 **Randomness**: ±15% variance
- 🌊 **Ocean**: 30% of base modifier (minimal accessible)

**Example Values:**
- Rocky mountain: 8-10
- Hilly terrain: 4-6
- Lowland plain: 2-3
- Desert outcrop: 5-7

#### Ore (0-10 scale)
Mineral deposits and ore for metal production.

**Factors:**
- ✅ **Elevation** (+): Mountains expose ore-bearing rock
  - High mountains (>25): +3.5
  - Mountains (15-25): +2.5
  - Hills (10-15): +1.5
  - Lowlands (<5): -0.5
- ✅ **Precipitation** (-/+): Dry areas expose deposits
  - Desert (<100mm): +1 (exposed)
  - Rainforest (>300mm): -0.5 (covered)
- 🎲 **Randomness**: ±25% variance (deposits are scattered)
- 🎯 **Scarcity**: 30% chance of no ore if base is low
- 🌊 **Ocean**: 0 (no accessible ore)

**Example Values:**
- Mountain mining region: 6-10
- Hill deposits: 3-5
- Lowland scatter: 0-2
- Many plots: 0 (no deposits)

### Plot Count

The number of plots per tile is also generated dynamically based on:

**Base**: Random value between `plotsMin` and `plotsMax` from biome

**Modifiers:**
- **Lowlands** (<5 elevation): +20% plots (more buildable space)
- **Normal** (5-15 elevation): No modifier
- **Hills** (15-25 elevation): -20% plots (less buildable)
- **Mountains** (>25 elevation): -40% plots (very limited space)
- **Ocean**: 0 plots (no buildable land)

**Result**: At least 1 plot on any land tile

## Usage Example

```typescript
import { generatePlotResources, determinePlotsTotal } from '$lib/game/resource-generator';

// In world creation
for (const tile of tiles) {
    const biome = biomes.find(b => b.id === tile.biomeId);
    const plotsTotal = determinePlotsTotal(tile, biome);
    
    for (let i = 0; i < plotsTotal; i++) {
        const resources = generatePlotResources(tile, biome);
        plots.push({
            id: cuid(),
            tileId: tile.id,
            ...resources  // area, solar, wind, food, water, wood, stone, ore
        });
    }
}
```

## Comparison to Old System

### Old System (Simple Formulas)
```typescript
// Old solar calculation
const solar = Math.floor(
    biome.solarModifier + 
    ((tile.elevation + 1) * 2) + 
    ((tile.temperature + 1) * 2) - 
    ((tile.precipitation + 1) * 2)
)
```

**Problems:**
- Assumed normalized values (0-1 range) but elevation uses real values (-20 to 40+)
- Simple addition didn't reflect real-world interactions
- All resources calculated with similar basic formulas
- No randomness or natural variation
- Ocean tiles got weird negative values

### New System (Environmental Model)

```typescript
function generateSolar(tile: Tile, biome: Biome): number {
    let solar = biome.solarModifier;
    
    // Elevation bonus (thinner atmosphere)
    solar += Math.min(2, tile.elevation / 20);
    
    // Temperature factor (sun hours)
    if (temperature >= 15 && temperature <= 30) solar += 1;
    
    // Precipitation penalty (cloud cover)
    solar -= Math.min(1.5, tile.precipitation / 300);
    
    // Randomness ±20%
    solar += (Math.random() * solar * 0.4) - (solar * 0.2);
    
    return Math.max(1, Math.min(10, Math.round(solar)));
}
```

**Benefits:**
- ✅ Works with real elevation values (not normalized)
- ✅ Models actual environmental factors
- ✅ Each resource has unique logic
- ✅ Natural randomness creates variety
- ✅ Proper handling of ocean tiles
- ✅ Realistic ranges (1-10 scale)
- ✅ Clamped values prevent extremes

## Future Enhancements

Potential improvements to consider:

1. **Seasonal Variations**: Resources could vary by season
2. **Resource Depletion**: Mining/harvesting could reduce availability
3. **Technology Multipliers**: Advanced tech could improve yields
4. **Climate Change**: Long-term shifts in temperature/precipitation
5. **Adjacency Bonuses**: Neighboring tiles could affect each other
6. **Rare Resources**: Special rare ores/materials in specific locations
7. **Quality Tiers**: Not just quantity but quality of resources

## Testing

To test the resource generation:

1. Create a new world with various elevation/climate settings
2. Check plot resources in tile details pages
3. Verify ocean tiles have minimal/zero land resources
4. Confirm mountains have high stone/ore, low food/water
5. Verify coastal areas have good water/wind
6. Check that forests have high wood values

Look for:
- ✅ Realistic value distributions
- ✅ Appropriate correlations (high elevation = high stone)
- ✅ Ocean tiles handled correctly
- ✅ Values within 1-10 range (or 0-10 for wood/ore)
- ✅ Natural variation between plots on same tile

---

**Last Updated**: November 3, 2025  
**Status**: Active - New system implemented  
**Migration**: Replaces old formula-based system in `+page.server.ts`
