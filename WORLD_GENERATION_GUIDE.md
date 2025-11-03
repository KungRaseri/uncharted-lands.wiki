# World Generation Guide

## Overview

The world generation system uses **Open Simplex Noise** functions to create realistic terrain, precipitation, and temperature maps. Open Simplex Noise is an improved alternative to Perlin noise with better performance and fewer visual artifacts. This document explains how the user-friendly sliders control the underlying technical parameters.

---

## Simple Controls → Technical Parameters

### 1. Terrain Roughness (0-100)

**What it controls:** How complex and detailed the terrain appears.

**User Experience:**
- **0-25 (Smooth)**: Gentle, rolling landscapes with minimal variation
- **25-50 (Rolling)**: Moderate terrain with some hills and valleys
- **50-75 (Hilly)**: More complex terrain with frequent elevation changes
- **75-100 (Rugged)**: Highly detailed, chaotic terrain with many small features

**Technical Parameters:**
- **Octaves**: `4 + (roughness / 100) × 12` → Range: 4-16
  - *What it does*: Number of noise layers combined together
  - *Effect*: More octaves = more fine details and complexity
  - *Example*: At 0%, octaves=4 (smooth, broad features); at 100%, octaves=16 (many small details)

- **Frequency**: `0.01 + (roughness / 100) × 0.09` → Range: 0.01-0.10
  - *What it does*: How quickly the noise values change across space
  - *Effect*: Higher frequency = features repeat more often (smaller features)
  - *Example*: At 0%, frequency=0.01 (large, sprawling features); at 100%, frequency=0.10 (tight, compact features)

**Why these parameters:**
- Octaves add layers of detail at different scales
- Frequency controls the base size of terrain features
- Together they create the "texture" of the terrain

---

### 2. Mountain Height (0-100)

**What it controls:** The vertical scale of terrain features (how tall mountains are).

**User Experience:**
- **0-25 (Flat)**: Mostly flat plains with minimal elevation change
- **25-50 (Low Hills)**: Gentle hills and shallow valleys
- **50-75 (High Hills)**: Significant elevation differences, prominent hills
- **75-100 (Extreme Peaks)**: Dramatic mountains and deep valleys

**Technical Parameters:**
- **Amplitude**: `0.5 + (height / 100) × 4.5` → Range: 0.5-5.0
  - *What it does*: Multiplier for the height of each noise octave
  - *Effect*: Higher amplitude = taller features (mountains, deeper oceans)
  - *Example*: At 0%, amplitude=0.5 (subtle elevation changes); at 100%, amplitude=5.0 (extreme elevation changes)

**Why this parameter:**
- Amplitude is the "vertical scale" of the noise function
- It directly controls how high the peaks and how deep the valleys are
- Independent of roughness, so you can have smooth tall mountains or rough flat terrain

**Visual Analogy:**
- Imagine the terrain as a rubber sheet
- Roughness = how wrinkled the sheet is
- Height = how much you pull the sheet up and down

---

### 3. Land vs Water (0-100)

**What it controls:** The sea level, determining how much land vs ocean appears.

**User Experience:**
- **0-25 (Ocean World)**: Mostly water with small islands
- **25-50 (Archipelago)**: Balanced mix with many islands
- **50-75 (Continents)**: Large landmasses with some oceans
- **75-100 (Mostly Land)**: Primarily land with small seas and lakes

**Technical Parameters:**
- **Scale**: `0.5 + (waterLevel / 100) × 1.5` → Range: 0.5-2.0
  - *What it does*: Shifts the elevation values up or down
  - *Effect*: Higher scale = elevations shifted upward (more land above sea level)
  - *Example*: At 0%, scale=0.5 (most terrain below 0/sea level); at 100%, scale=2.0 (most terrain above 0/sea level)

**Sea Level Explanation:**
- Perlin noise generates values typically between -1 and 1
- Tiles with elevation < 0 = Ocean
- Tiles with elevation ≥ 0 = Land
- The scale parameter shifts this entire range up or down

**Math Example:**
```
Original noise value: -0.3
With scale=0.5: -0.3 × 0.5 = -0.15 (still ocean)
With scale=2.0: -0.3 × 2.0 = -0.6 (still ocean, but deeper)

Original noise value: 0.3
With scale=0.5: 0.3 × 0.5 = 0.15 (low land/beach)
With scale=2.0: 0.3 × 2.0 = 0.6 (higher land/hills)
```

**Why this parameter:**
- Provides a simple way to control land/water ratio
- Works with any roughness or height setting
- Doesn't change the shape of terrain, just where "sea level" sits

---

### 4. Climate Variation (0-100)

**What it controls:** How diverse and complex temperature and precipitation patterns are.

**User Experience:**
- **0-25 (Uniform)**: Similar weather everywhere, few biome types
- **25-50 (Moderate)**: Some variation, reasonable biome diversity
- **50-75 (Diverse)**: Significant climate differences across regions
- **75-100 (Extreme)**: Highly varied climates, maximum biome diversity

**Technical Parameters (for both Precipitation and Temperature):**
- **Octaves**: `4 + (variation / 100) × 12` → Range: 4-16
  - *Effect*: More octaves = more localized climate pockets
  
- **Frequency**: `0.01 + (variation / 100) × 0.09` → Range: 0.01-0.10
  - *Effect*: Higher frequency = climate zones change more rapidly
  
- **Amplitude**: `0.5 + (variation / 100) × 4.5` → Range: 0.5-5.0
  - *Effect*: Higher amplitude = more extreme temperature/precipitation values

- **Scale**: 1.0 (constant)
  - *Why*: We want the full range of climates, not shifted values

- **Persistence**: 0.5 (constant)
  - *Why*: Balanced blend between large and small climate features

**Why these parameters:**
- Octaves create micro-climates and local weather patterns
- Frequency controls how quickly climate zones transition
- Amplitude determines the range from extreme cold to extreme hot, or dry to wet
- Together they create realistic biome distribution

**Real-World Analogy:**
- **Low variation**: Like a temperate climate zone (similar weather for hundreds of miles)
- **High variation**: Like a mountainous region (desert on one side, rainforest on the other)

---

## Understanding Open Simplex Noise Components

### Octaves (Detail Layers)
Think of octaves like a painting with multiple layers:
- **1st octave**: Broad brush strokes (continents, large features)
- **2nd octave**: Medium details (mountain ranges, large hills)
- **3rd octave**: Fine details (individual peaks, small valleys)
- **4th+ octaves**: Micro details (boulders, texture)

Each octave is at a different scale, and they're all added together to create the final result.

### Frequency (Feature Size)
- **Low frequency (0.01)**: Features are spread far apart, change slowly
- **High frequency (0.10)**: Features are close together, change rapidly
- Like zooming in/out on a map: higher frequency = more zoomed in view

### Amplitude (Feature Height)
- **Low amplitude (0.5)**: Subtle variations, gentle slopes
- **High amplitude (5.0)**: Dramatic variations, steep cliffs
- Like the volume knob: higher amplitude = "louder" terrain features

### Persistence (Octave Blending)
- Fixed at **0.5** for balanced results
- Controls how much each successive octave contributes
- 0.5 means each octave is half as influential as the previous one
- Creates natural-looking fractal patterns

### Scale (Elevation Shift)
- **Elevation**: Used to shift sea level (more land vs more water)
- **Precipitation/Temperature**: Fixed at 1.0 to maintain full range
- Doesn't change the shape, just shifts the entire range up or down

---

## Advanced Mode: Full Control

When you toggle to **Advanced Settings**, you gain direct access to all parameters for:

### Elevation Settings
- **Seed**: Random seed for reproducible terrain
- **Scale**: Direct control over land/water ratio
- **Octaves**: Exact number of detail layers (1-16)
- **Amplitude**: Precise height multiplier (0.1-5.0)
- **Frequency**: Exact feature size control (0.01-1.0)
- **Persistence**: Octave blending ratio (0.01-1.0)

### Precipitation Settings
- Same parameters, controls rainfall patterns
- Determines wet vs dry regions
- Affects biome distribution (forests, deserts, etc.)

### Temperature Settings
- Same parameters, controls temperature patterns
- Determines hot vs cold regions
- Combined with precipitation to determine biomes

---

## Biome Determination

The final biome of each tile is determined by combining all three maps:

1. **Elevation** determines if it's land or water
2. **Precipitation** (normalized 0-450mm) determines moisture
3. **Temperature** (normalized -10°C to 32°C) determines heat

The system then looks up biomes based on these ranges:
- **Hot + Dry** = Desert
- **Hot + Wet** = Tropical Rainforest
- **Cold + Dry** = Tundra
- **Cold + Wet** = Taiga
- **Moderate + Moderate** = Temperate Forest
- And many more combinations...

---

## Tips for World Generation

### For Realistic Earth-Like Worlds
- **Terrain Roughness**: 40-60 (Rolling to Hilly)
- **Mountain Height**: 40-60 (Low to High Hills)
- **Land vs Water**: 50-60 (Continents)
- **Climate Variation**: 40-60 (Moderate to Diverse)

### For Dramatic Fantasy Worlds
- **Terrain Roughness**: 70-90 (Rugged)
- **Mountain Height**: 80-100 (Extreme Peaks)
- **Land vs Water**: Any (depends on your preference)
- **Climate Variation**: 70-90 (Extreme)

### For Archipelago/Island Worlds
- **Terrain Roughness**: 50-70 (Hilly)
- **Mountain Height**: 30-50 (Low Hills)
- **Land vs Water**: 20-40 (Ocean World to Archipelago)
- **Climate Variation**: 50-70 (Diverse)

### For Flat Plains Worlds
- **Terrain Roughness**: 10-30 (Smooth)
- **Mountain Height**: 10-30 (Flat)
- **Land vs Water**: 60-80 (Mostly Land)
- **Climate Variation**: 30-50 (Moderate)

---

## Technical Reference: Parameter Formulas

```javascript
// Simple to Advanced Parameter Mapping

// Terrain Roughness (0-100)
elevationOptions.octaves = Math.floor(4 + (terrainRoughness / 100) * 12);
elevationOptions.frequency = 0.01 + (terrainRoughness / 100) * 0.09;

// Mountain Height (0-100)
elevationOptions.amplitude = 0.5 + (mountainHeight / 100) * 4.5;

// Land vs Water (0-100)
elevationOptions.scale = 0.5 + (waterLevel / 100) * 1.5;

// Climate Variation (0-100) - Applied to both precipitation and temperature
precipitationOptions.octaves = Math.floor(4 + (climateVariation / 100) * 12);
precipitationOptions.frequency = 0.01 + (climateVariation / 100) * 0.09;
precipitationOptions.amplitude = 0.5 + (climateVariation / 100) * 4.5;

temperatureOptions.octaves = Math.floor(4 + (climateVariation / 100) * 12);
temperatureOptions.frequency = 0.01 + (climateVariation / 100) * 0.09;
temperatureOptions.amplitude = 0.5 + (climateVariation / 100) * 4.5;

// Constants (not exposed in simple mode)
elevationOptions.persistence = 0.5;
precipitationOptions.persistence = 0.5;
precipitationOptions.scale = 1.0;
temperatureOptions.persistence = 0.5;
temperatureOptions.scale = 1.0;
```

---

## Troubleshooting

### "Not enough land"
- Increase **Land vs Water** slider
- This raises the scale parameter, lifting more terrain above sea level

### "Too flat/boring"
- Increase **Terrain Roughness** for more detail
- Increase **Mountain Height** for more dramatic elevation

### "All the same biome everywhere"
- Increase **Climate Variation** slider
- This creates more diverse temperature and precipitation patterns

### "World looks too chaotic"
- Decrease **Terrain Roughness** for smoother terrain
- Decrease **Climate Variation** for more uniform climates

### "Generate Preview" button disabled
- Make sure you've entered a **World Name**
- The button requires a world name to be enabled

---

## Further Reading

### Open Simplex Noise (What We Use)
- **Library**: `open-simplex-noise` v2.5.0
- **Implementation**: Creates 2D noise using `makeNoise2D(seed)`
- Improved successor to Perlin and Simplex noise
- Better performance and no patent issues
- Fewer directional artifacts than Perlin noise
- Same principles: gradient-based coherent noise

### Fractal/Octave Noise
- **Library**: `fractal-noise` v2.1.0  
- **Function**: `makeRectangle()` builds height maps
- Multiple octaves create "fractal" patterns
- Each octave adds detail at a different scale
- Similar to coastline fractals: looks similar at any zoom level
- Creates self-similar patterns found in nature

### Noise Comparison
- **Perlin Noise** (1983): Original gradient noise algorithm by Ken Perlin
- **Simplex Noise** (2001): Ken Perlin's improvement, but patented
- **Open Simplex Noise** (2014): Kurt Spencer's patent-free alternative
  - Similar quality to Simplex
  - Better performance than Perlin
  - No patent restrictions
  - **This is what Uncharted Lands uses**

### Technical Implementation
```typescript
// From world-generator.ts
import { makeNoise2D } from 'open-simplex-noise';
import { makeRectangle, type Options } from 'fractal-noise';

// Create noise function with seed
const noiseFn = makeNoise2D(mapOptions.seed);

// Generate height map with fractal octaves
const map = makeRectangle(width, height, noiseFn, {
    amplitude,    // Height multiplier
    persistence,  // Octave blending
    frequency,    // Feature size
    octaves,      // Detail layers
    scale        // Value shift
});
```

---

## Version History

- **v1.0** (2025-11-03): Initial documentation
  - Simple slider controls with advanced mode toggle
  - Four main sliders: Terrain Roughness, Mountain Height, Land vs Water, Climate Variation
  - Automatic parameter calculation from simple controls
