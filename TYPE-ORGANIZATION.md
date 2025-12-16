# Type Organization Strategy

> **Last Updated**: December 16, 2025  
> **Status**: ✅ **IMPLEMENTED** - Centralized type system established

---

## 📋 Overview

This document defines the **single source of truth** for TypeScript types across the Uncharted Lands client codebase.

**Problem Solved**: Duplicate type definitions across stores, API clients, and components led to:
- Inconsistencies between similar types
- Difficult maintenance (update in multiple places)
- Import confusion ("which Structure type should I import?")
- Type drift (types diverging over time)

**Solution**: Centralized type organization in `client/src/lib/types/` directory.

---

## 🏗️ Architecture Principles

### **Principle 1: Single Source of Truth**
Each type should be defined in **exactly one place** and re-exported/imported elsewhere.

### **Principle 2: Domain-Driven Organization**
Types are grouped by **domain** (game entities, not technical layers):
- `structures.ts` - Structure-related types
- `resources.ts` - Resource-related types
- `game.ts` - Core game domain types
- `socket-events.ts` - Real-time event payloads
- `disaster.ts` - Disaster-specific types

### **Principle 3: Re-export for Backward Compatibility**
When consolidating types:
```typescript
// OLD LOCATION: Keep file, but re-export from central location
export type { Structure } from '$lib/types/structures';

// NEW LOCATION: Define type once
export interface Structure { ... }
```

### **Principle 4: Layer Separation**
Types are organized by **purpose**, not technical layer:
- **Domain Types**: Core game entities (World, Settlement, Structure)
- **API Types**: Request/response formats (`StructureMetadata`)
- **Event Types**: Socket.IO event payloads (`structure:built`)
- **State Types**: Store-specific state shapes (usually internal to stores)

---

## 📁 Directory Structure

```
client/src/lib/types/
├── game.ts              ✅ Core domain types (World, Tile, Settlement, Biome, etc.)
├── structures.ts        ✅ Structure types (definitions, instances, metadata)
├── resources.ts         📋 Planned - Resource types (currently in game.ts)
├── socket-events.ts     ✅ Socket.IO event payloads
├── api.ts               ✅ API request/response types
├── disaster.ts          ✅ Disaster-specific types
└── game-config.ts       ✅ Configuration types
```

---

## 📚 Type Categories

### **1. structures.ts** ✅ **IMPLEMENTED**

**Purpose**: All structure-related types in one place.

**Categories**:

**A. Structure Definitions** (from game rules):
```typescript
// Re-exported from $lib/game/structures.ts
export type {
  StructureCategory,      // 'BUILDING' | 'EXTRACTOR' | etc.
  StructureDefinition,    // Game rule definition
  ExtractorType,          // 'FARM' | 'MINE' | etc.
  BuildingType,           // 'HOUSE' | 'WAREHOUSE' | etc.
  StructureType           // Union of ExtractorType | BuildingType
} from '$lib/game/structures';
```

**B. Runtime Structure Instances** (from database):
```typescript
export interface Structure {
  id: string;
  settlementId: string;
  structureId: string;     // Reference to StructureDefinition.id
  name: string;
  displayName: string;
  category: string;
  level: number;
  health: number;
  tileId?: string | null;
  slotPosition?: number | null;
  createdAt: string;
  updatedAt: string;
}
```

**C. API Response Types**:
```typescript
export interface StructureMetadata {
  id: string;
  name: string;
  displayName: string;
  category: string;
  costs: { wood: number; stone: number; ore: number };
  prerequisites?: { structureId: string; minimumLevel?: number }[];
  modifiers?: StructureModifier[];
}

export interface StructureModifier {
  type: string;  // LINEAR, EXPONENTIAL, DIMINISHING
  name: string;
  description: string;
  value: number;
}
```

**Usage**:
```typescript
// ✅ DO: Import from central types
import type { Structure, StructureMetadata } from '$lib/types/structures';

// ❌ DON'T: Define structure types in stores/components
export interface Structure { ... }  // ❌ Duplication!
```

---

### **2. game.ts** ✅ **EXISTING**

**Purpose**: Core game domain types (worlds, tiles, settlements, biomes).

**Contains**:
- `World`, `WorldBase`, `WorldWithRegions`, `WorldWithServer`
- `Tile`, `TileBase`, `TileWithBiome`, `TileWithRelations`
- `Settlement`, `SettlementWithStorage`
- `Region`, `RegionBase`, `RegionWithTiles`
- `Biome`, `BiomeDefinition`
- `PlayerProfile`, `Account`, `GameServer`
- Enums: `TileType`, `Role`, `ServerStatus`

**Usage**:
```typescript
import type { Settlement, Tile, World } from '$lib/types/game';
```

---

### **3. socket-events.ts** ✅ **EXISTING**

**Purpose**: Socket.IO event payload types.

**Pattern**:
```typescript
// Event name: 'disaster:warning'
export interface DisasterWarningData {
  disasterId: string;
  type: string;
  severity: number;
  affectedRegion?: string;
  timeRemaining: number;
  recommendedActions?: string[];
}

// Event name: 'structure:built'
export interface StructureBuiltData {
  settlementId: string;
  structure: Structure;  // Import from structures.ts
  category: string;
  structureName: string;
  resourcesDeducted?: { wood: number; stone: number; ore: number };
}
```

**Usage**:
```typescript
import type { DisasterWarningData } from '$lib/types/socket-events';

socket.on('disaster:warning', (data: DisasterWarningData) => {
  // TypeScript enforces data shape
});
```

---

### **4. resources.ts** 📋 **PLANNED**

**Purpose**: Resource-related types (currently scattered in game.ts and utils).

**Should Include**:
```typescript
export interface Resources {
  food: number;
  water: number;
  wood: number;
  stone: number;
  ore: number;
}

export type ResourceType = keyof Resources;

export interface ResourceProduction {
  type: ResourceType;
  rate: number;
  source: string;
  efficiency: number;
}

export interface ResourceConsumption {
  type: ResourceType;
  rate: number;
  consumer: string;
}

export interface ResourceStorage {
  current: Resources;
  capacity: Resources;
  waste: Resources;
}
```

**Migration Plan**:
1. Extract resource types from `game.ts`
2. Update imports across codebase
3. Consolidate scattered resource types from utils

---

### **5. api.ts** ✅ **EXISTING**

**Purpose**: Generic API request/response types.

**Contains**:
```typescript
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

---

### **6. disaster.ts** ✅ **EXISTING**

**Purpose**: Disaster-specific types (events, history, resilience).

**Contains**:
- Disaster event types
- Disaster history records
- Resilience scoring
- Preparedness metrics

---

## 🔧 Migration Guide

### **Step 1: Identify Duplicate Types**

**Search for duplicates**:
```powershell
# Find all exported interfaces/types
cd client
grep -r "^export interface" src/lib/**/*.ts
grep -r "^export type" src/lib/**/*.ts
```

**Common duplicates**:
- `Structure` (was in stores AND api files)
- `Resources` (scattered across utils)
- Event payload types (inline in socket listeners)

### **Step 2: Choose Central Location**

**Decision Matrix**:
| Type Category | Location |
|---------------|----------|
| Core game entities | `game.ts` |
| Structure-related | `structures.ts` |
| Resource-related | `resources.ts` |
| Socket.IO events | `socket-events.ts` |
| API responses | Type-specific file (e.g., `structures.ts`) |
| Component-specific state | Keep in component (don't centralize) |

### **Step 3: Move Type Definition**

**Before** (stores/game/structures.svelte.ts):
```typescript
export interface Structure {
  id: string;
  settlementId: string;
  // ... 10 more fields
}
```

**After** (types/structures.ts):
```typescript
export interface Structure {
  id: string;
  settlementId: string;
  // ... 10 more fields (SINGLE SOURCE OF TRUTH)
}
```

### **Step 4: Update Imports**

**Before**:
```typescript
import type { Structure } from '../stores/game/structures.svelte';
```

**After**:
```typescript
import type { Structure } from '$lib/types/structures';
```

### **Step 5: Re-export for Backward Compatibility**

**In old location** (stores/game/structures.svelte.ts):
```typescript
// Re-export to avoid breaking existing imports
export type { Structure } from '$lib/types/structures';
```

**Why?** Prevents need to update 50+ import statements immediately.

---

## ✅ Best Practices

### **DO:**

1. **Import from `$lib/types/*` for domain types**:
   ```typescript
   import type { Structure, StructureMetadata } from '$lib/types/structures';
   ```

2. **Re-export when consolidating**:
   ```typescript
   export type { Structure } from '$lib/types/structures';
   ```

3. **Keep component-specific state types in components**:
   ```typescript
   // ✅ OK - Only used in this component
   interface ComponentState {
     isOpen: boolean;
     selectedTab: string;
   }
   ```

4. **Group related types in same file**:
   ```typescript
   // structures.ts - ALL structure types
   export interface Structure { ... }
   export interface StructureMetadata { ... }
   export interface StructureModifier { ... }
   ```

5. **Use JSDoc comments to explain type purpose**:
   ```typescript
   /**
    * Structure instance from SettlementStructure database table.
    * Represents an actual built structure in a settlement.
    */
   export interface Structure { ... }
   ```

### **DON'T:**

1. **Don't duplicate types across files**:
   ```typescript
   // ❌ DON'T: Define Structure in multiple places
   // stores/structures.svelte.ts
   export interface Structure { ... }
   
   // api/structures.ts
   export interface Structure { ... }  // ❌ Duplicate!
   ```

2. **Don't define domain types in utilities**:
   ```typescript
   // utils/structure-utils.ts
   export interface Structure { ... }  // ❌ Wrong location!
   ```

3. **Don't inline complex types in Socket.IO listeners**:
   ```typescript
   // ❌ DON'T
   socket.on('structure:built', (data: { 
     settlementId: string; 
     structure: { id: string; name: string; ... } 
   }) => { ... });
   
   // ✅ DO
   import type { StructureBuiltData } from '$lib/types/socket-events';
   socket.on('structure:built', (data: StructureBuiltData) => { ... });
   ```

4. **Don't mix domain logic with type definitions**:
   ```typescript
   // types/structures.ts
   export interface Structure { ... }  // ✅ OK
   
   export function buildStructure() { ... }  // ❌ Wrong file!
   ```

---

## 🔍 Type Lookup Reference

**Quick reference for "where should I import X from?"**

| Type | Import From | Notes |
|------|-------------|-------|
| `Structure` | `$lib/types/structures` | Runtime structure instance |
| `StructureMetadata` | `$lib/types/structures` | API response type |
| `StructureDefinition` | `$lib/types/structures` | Re-exported from game rules |
| `Settlement` | `$lib/types/game` | Core domain type |
| `Tile` | `$lib/types/game` | Core domain type |
| `World` | `$lib/types/game` | Core domain type |
| `Resources` | `$lib/types/game` | **TODO: Move to resources.ts** |
| `DisasterWarningData` | `$lib/types/socket-events` | Socket.IO event payload |
| `ApiResponse<T>` | `$lib/types/api` | Generic API response |

---

## 📊 Migration Checklist

**Status: ✅ STRUCTURES COMPLETE**

- [x] ✅ Create `types/structures.ts` with all structure types
- [x] ✅ Move `Structure` interface from stores to central types
- [x] ✅ Move `StructureMetadata` from api to central types
- [x] ✅ Update `stores/game/structures.svelte.ts` to import from types
- [x] ✅ Update `api/structures.ts` to import from types
- [x] ✅ Add re-exports for backward compatibility
- [ ] 📋 Create `types/resources.ts` and consolidate resource types
- [ ] 📋 Audit all `*.svelte.ts` stores for duplicate types
- [ ] 📋 Audit all utils files for duplicate domain types
- [ ] 📋 Update component imports to use central types
- [ ] 📋 Document all centralized types in this file

---

## 🚀 Next Steps

1. **Create `resources.ts`** - Extract resource types from game.ts and utils
2. **Audit stores** - Check all `*.svelte.ts` files for duplicate types
3. **Audit utils** - Move domain types to central location
4. **Update imports** - Gradually update components to import from `$lib/types/*`
5. **Add tests** - Ensure type changes don't break anything

---

## 📚 Related Documentation

- **GDD Architecture**: `client/docs/game-design/GDD-05-Technical-Architecture.md`
- **Database Schema**: `server/src/db/README.md`
- **Testing Guide**: `client/docs/Testing-Guide.md`

---

**Last Updated**: December 16, 2025  
**Maintained By**: Development Team  
**Next Review**: After resources.ts creation
