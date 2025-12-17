# OpenAPI Code Generation vs Shared Package - Detailed Comparison

> **Created**: December 16, 2025  
> **Purpose**: Help decide between two architectural approaches for shared types  
> **Context**: Currently have 3 game-config.ts files with manual sync issues

---

## Executive Summary

Both approaches solve the **type synchronization problem**, but they work in fundamentally different ways:

- **OpenAPI Code Generation**: Server-first, API contract drives types
- **Shared Package**: Code-first, TypeScript package drives both client and server

**TL;DR**: If you want **API documentation + type safety**, choose OpenAPI. If you want **maximum type safety + shared logic**, choose Shared Package.

---

## What is OpenAPI Code Generation?

### The Concept

1. **You define your API** using OpenAPI/Swagger specification (a JSON/YAML file)
2. **Code generator reads the spec** and creates TypeScript types automatically
3. **Client imports generated types** that match your API exactly
4. **Bonus**: You get automatic API documentation (Swagger UI)

### How It Works in Practice

```
┌─────────────────────────────────────────────────────────────┐
│  Step 1: Define OpenAPI Spec (server/openapi.yaml)         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  /api/config/game:                                          │
│    get:                                                     │
│      responses:                                             │
│        200:                                                 │
│          content:                                           │
│            application/json:                                │
│              schema:                                        │
│                $ref: '#/components/schemas/GameConfig'      │
│                                                             │
│  components:                                                │
│    schemas:                                                 │
│      GameConfig:                                            │
│        type: object                                         │
│        properties:                                          │
│          productionRates:                                   │
│            type: array                                      │
│            items:                                           │
│              $ref: '#/components/schemas/ProductionRate'    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 2: Generate TypeScript Types                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  $ npx openapi-typescript openapi.yaml \                   │
│      -o client/src/lib/types/api-generated.ts              │
│                                                             │
│  Generated file contains:                                  │
│                                                             │
│  export interface components {                             │
│    schemas: {                                              │
│      GameConfig: {                                         │
│        productionRates: ProductionRate[];                  │
│        // ... automatically generated                      │
│      };                                                    │
│      ProductionRate: {                                     │
│        resourceType: "FOOD" | "WATER" | "WOOD" | ...;     │
│        extractorType: "FARM" | "WELL" | ...;              │
│        baseRate: number;                                   │
│      };                                                    │
│    };                                                      │
│  }                                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Step 3: Use Generated Types in Client                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  // client/src/lib/api/game-config.ts                      │
│  import type { components } from '../types/api-generated'; │
│                                                             │
│  type GameConfig = components['schemas']['GameConfig'];    │
│  type ProductionRate = components['schemas']['ProductionRate'];│
│                                                             │
│  export async function getGameConfig(): Promise<GameConfig> {│
│    const response = await fetch('/api/config/game');      │
│    return response.json(); // TypeScript knows the shape! │
│  }                                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### What You'd Actually Do

**1. Add OpenAPI to Your Server** (One-time setup)

```typescript
// server/src/api/openapi.ts
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Uncharted Lands API',
      version: '1.0.0',
      description: 'Game API for Uncharted Lands'
    },
    servers: [
      { url: 'http://localhost:3001', description: 'Development' },
      { url: 'https://api.uncharted-lands.com', description: 'Production' }
    ]
  },
  // This tells it to look for JSDoc comments in your route files
  apis: ['./src/api/routes/*.ts']
};

export const specs = swaggerJsdoc(options);
```

**2. Add JSDoc Comments to Your API Routes**

```typescript
// server/src/api/routes/config.ts

/**
 * @openapi
 * /api/config/game:
 *   get:
 *     summary: Get game configuration
 *     description: Returns complete game configuration including production rates
 *     tags:
 *       - Configuration
 *     responses:
 *       200:
 *         description: Game configuration
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GameConfig'
 *       500:
 *         description: Server error
 */
router.get('/game', async (req: Request, res: Response) => {
  // Your existing code...
});

/**
 * @openapi
 * components:
 *   schemas:
 *     GameConfig:
 *       type: object
 *       properties:
 *         productionRates:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProductionRate'
 *         baseStorageCapacity:
 *           type: integer
 *           example: 1000
 *     ProductionRate:
 *       type: object
 *       required:
 *         - resourceType
 *         - extractorType
 *         - baseRate
 *       properties:
 *         resourceType:
 *           type: string
 *           enum: [FOOD, WATER, WOOD, STONE, ORE, CLAY, HERBS, PELTS, GEMS, EXOTIC_WOOD]
 *         extractorType:
 *           type: string
 *           enum: [FARM, WELL, LUMBER_MILL, QUARRY, MINE, FISHING_DOCK, HUNTING_LODGE, HERB_GARDEN]
 *         baseRate:
 *           type: number
 *           format: float
 *           minimum: 0
 */
```

**3. Serve Swagger UI** (Automatic API docs)

```typescript
// server/src/index.ts
import { specs } from './api/openapi';

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Now you can visit http://localhost:3001/api-docs to see your API docs!
```

**4. Generate Client Types**

```powershell
# Add to client/package.json scripts:
"generate:types": "openapi-typescript http://localhost:3001/api-docs.json -o src/lib/types/api-generated.ts"

# Run whenever server API changes:
cd client
npm run generate:types
```

**5. Use Generated Types**

```typescript
// client/src/lib/api/game-config.ts
import type { components } from '../types/api-generated';

// No more manual type definitions!
type GameConfig = components['schemas']['GameConfig'];
type ProductionRate = components['schemas']['ProductionRate'];

export async function getGameConfig(): Promise<GameConfig> {
  const response = await fetch(`${API_URL}/config/game`);
  if (!response.ok) throw new Error('Failed to fetch config');
  
  // TypeScript knows this matches the API exactly!
  const data: GameConfig = await response.json();
  return data;
}
```

---

## Detailed Comparison

### 1. Setup & Initial Investment

#### OpenAPI Code Generation

**Time Investment**: ~2-3 hours initial setup

**What You Need to Do**:
1. Install packages: `swagger-jsdoc`, `swagger-ui-express`, `openapi-typescript` (10 min)
2. Create OpenAPI config file (20 min)
3. Add JSDoc comments to existing routes (~1-2 hours for all routes)
4. Setup Swagger UI endpoint (10 min)
5. Add type generation script to package.json (5 min)
6. Generate types and test (15 min)

**Files You'll Create/Modify**:
```
server/
├── src/
│   ├── api/
│   │   ├── openapi.ts          ← NEW: OpenAPI config
│   │   └── routes/
│   │       ├── config.ts       ← MODIFY: Add JSDoc comments
│   │       ├── settlements.ts  ← MODIFY: Add JSDoc comments
│   │       ├── structures.ts   ← MODIFY: Add JSDoc comments
│   │       └── ...             ← MODIFY: All routes need docs
│   └── index.ts                ← MODIFY: Add Swagger UI middleware
└── package.json                ← MODIFY: Add swagger dependencies

client/
├── src/lib/types/
│   ├── api-generated.ts        ← NEW: Auto-generated types
│   └── game-config.ts          ← DELETE: No longer needed
└── package.json                ← MODIFY: Add generation script
```

**Ongoing Effort**:
- Every new route: Add JSDoc comments (+5 min per route)
- After API changes: Regenerate types (`npm run generate:types`)
- Keep OpenAPI spec accurate

#### Shared Package

**Time Investment**: ~1 hour initial setup

**What You Need to Do**:
1. Create `shared/` directory with package.json (10 min)
2. Setup TypeScript config (5 min)
3. Move types from server to shared (15 min)
4. Update imports in client and server (20 min)
5. Test builds (10 min)

**Files You'll Create/Modify**:
```
uncharted-lands/
├── shared/                     ← NEW: Entire package
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── types/
│       │   └── game-config.ts  ← MOVED from server
│       └── constants/
│           └── resource-types.ts
├── client/
│   ├── package.json            ← MODIFY: Add shared dependency
│   └── src/lib/
│       ├── types/
│       │   └── game-config.ts  ← DELETE: Replaced by shared
│       └── api/
│           └── game-config.ts  ← MODIFY: Import from shared
└── server/
    ├── package.json            ← MODIFY: Add shared dependency
    └── src/
        └── config/
            └── game-config.ts  ← MODIFY: Import from shared
```

**Ongoing Effort**:
- Add new type: Edit shared package, rebuild
- Both client and server get update automatically
- No documentation maintenance needed (unless you want it)

---

### 2. Type Safety Comparison

#### OpenAPI Code Generation

**What You Get**:
✅ API request/response types guaranteed to match  
✅ Type safety at API boundary  
⚠️ Internal business logic types not covered  
⚠️ Only validates what's in the API spec  

**Example**:

```typescript
// ✅ SAFE: API calls are fully typed
const config = await getGameConfig(); // Type is GameConfig from spec
config.productionRates // TypeScript knows this exists

// ⚠️ NOT COVERED: Internal calculations
function calculateProduction(rate: ProductionRate, quality: number) {
  // If you need ProductionRate internally, you import from generated types
  // But internal-only types still need manual definition
}

// ❌ RISK: If server logic uses types not in API response
interface InternalCalculation {
  // This type is NOT in API spec, so NOT generated
  // You still need to define it manually somewhere
}
```

**Coverage**: ~60-70% of your types (only API-exposed types)

#### Shared Package

**What You Get**:
✅ All types shared between client and server  
✅ Business logic types included  
✅ Constants, enums, utility types all shared  
✅ Compile-time validation everywhere  

**Example**:

```typescript
// ✅ SAFE: Everything is typed
import { GameConfig, ProductionRate, RESOURCE_TYPES } from '@uncharted-lands/shared';

// API calls
const config = await getGameConfig(); // Type is GameConfig

// Internal calculations
function calculateProduction(rate: ProductionRate, quality: number) {
  // ProductionRate is the SAME type on server and client
  return rate.baseRate * quality;
}

// Constants
const validResources = RESOURCE_TYPES; // Same array on both sides

// Business logic
import { validateStructureCost } from '@uncharted-lands/shared/validators';
```

**Coverage**: 100% of shared types (anything used by both client and server)

---

### 3. Developer Experience

#### OpenAPI Code Generation

**Day-to-Day Workflow**:

```powershell
# 1. Make changes to server API
# Edit: server/src/api/routes/config.ts
# Add new field to GameConfig interface
# Update JSDoc comment in route

# 2. Regenerate client types
cd client
npm run generate:types

# 3. Use new types in client
# Import from api-generated.ts
```

**Pros**:
- 🎨 Beautiful API documentation (Swagger UI) - non-technical people can explore API
- 🔍 Easy to see what endpoints exist and their contracts
- 📝 JSDoc comments serve as both docs and spec
- 🌐 Can share API docs with external developers
- 🤖 Can generate client SDKs for other languages (Python, Java, etc.)

**Cons**:
- 🔄 Two-step process: change server, regenerate types
- 📚 Need to keep JSDoc comments in sync with code
- 🐌 Slower iteration (regeneration takes 5-10 seconds)
- 🧩 Generated code can be verbose/hard to read
- 🎯 Only covers API surface, not internal logic

**Example Generated Type** (verbose):

```typescript
// Generated by openapi-typescript
export interface components {
  schemas: {
    GameConfig: {
      productionRates?: components["schemas"]["ProductionRate"][];
      baseStorageCapacity?: number;
      // ... everything is under `components.schemas`
    };
  };
}

// You use it like:
type GameConfig = components["schemas"]["GameConfig"];
// Instead of just: GameConfig
```

#### Shared Package

**Day-to-Day Workflow**:

```powershell
# 1. Edit types in shared package
# Edit: shared/src/types/game-config.ts
# Add new field to GameConfig interface

# 2. Rebuild shared (if watch mode not running)
cd shared
npm run build

# 3. Both client and server automatically get new type
# No manual regeneration needed
```

**Pros**:
- ⚡ Fast iteration (edit once, both sides update)
- 🎯 Same types used everywhere (API, business logic, database)
- 📖 Clean, readable type definitions (you write them)
- 🔧 Can include validation logic, utilities, etc.
- 💡 IDE autocomplete works perfectly
- 🔄 Watch mode: automatic rebuilds during development

**Cons**:
- 📚 No automatic API documentation (need to add Swagger separately if wanted)
- 🏗️ Need to manage build process for shared package
- 🔀 Can accidentally break client by changing server types
- 📦 More packages to manage in monorepo

**Example Type** (clean):

```typescript
// Written by you, easy to read
export interface GameConfig {
  productionRates: ProductionRate[];
  baseStorageCapacity: number;
}

// You use it directly:
import type { GameConfig } from '@uncharted-lands/shared';
```

---

### 4. Maintenance & Evolution

#### OpenAPI Code Generation

**Adding a New Endpoint**:

```typescript
// Step 1: Create the route
/**
 * @openapi
 * /api/disasters/active:
 *   get:
 *     summary: Get active disasters
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Disaster'
 */
router.get('/active', async (req, res) => {
  // Implementation
});

/**
 * @openapi
 * components:
 *   schemas:
 *     Disaster:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         type:
 *           type: string
 *           enum: [EARTHQUAKE, FLOOD, DROUGHT]
 *         severity:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 */

// Step 2: Regenerate types
// $ npm run generate:types

// Step 3: Use in client
import type { components } from '../types/api-generated';
type Disaster = components['schemas']['Disaster'];
```

**Changing an Existing Type**:

```typescript
// Step 1: Update JSDoc comment
/**
 * @openapi
 * components:
 *   schemas:
 *     GameConfig:
 *       type: object
 *       properties:
 *         productionRates:
 *           type: array
 *         newField:           ← ADD THIS
 *           type: string      ← ADD THIS
 */

// Step 2: Update actual implementation
export const DEFAULT_GAME_CONFIG = {
  productionRates: [...],
  newField: 'value'  // Add here too
};

// Step 3: Regenerate types
// $ npm run generate:types

// Step 4: Client automatically gets new field
```

**Risk**: JSDoc comment and implementation can drift if not careful

#### Shared Package

**Adding a New Type**:

```typescript
// Step 1: Edit shared/src/types/disasters.ts
export interface Disaster {
  id: string;
  type: 'EARTHQUAKE' | 'FLOOD' | 'DROUGHT';
  severity: number; // 1-100
}

// Step 2: Export in shared/src/index.ts
export * from './types/disasters';

// Step 3: Rebuild shared
// $ npm run build (or automatic in watch mode)

// Step 4: Use anywhere
// Client:
import type { Disaster } from '@uncharted-lands/shared';

// Server:
import type { Disaster } from '@uncharted-lands/shared';
```

**Changing an Existing Type**:

```typescript
// Step 1: Edit shared/src/types/game-config.ts
export interface GameConfig {
  productionRates: ProductionRate[];
  newField: string;  // Add here
}

// Step 2: Rebuild
// $ npm run build

// Step 3: TypeScript compiler catches ALL usages
// Both client and server will show errors if they don't handle new field
```

**Benefit**: Compiler forces you to handle changes everywhere

---

### 5. Integration with Existing Code

#### OpenAPI Code Generation

**What Changes**:

```diff
# Client changes:
- client/src/lib/types/game-config.ts (DELETE - replaced by generated)
+ client/src/lib/types/api-generated.ts (GENERATED)

# Client imports change:
- import type { GameConfig } from '../types/game-config';
+ import type { components } from '../types/api-generated';
+ type GameConfig = components['schemas']['GameConfig'];

# Server changes:
+ server/src/api/openapi.ts (NEW - OpenAPI config)
  server/src/api/routes/*.ts (ADD JSDoc comments)
  server/src/index.ts (ADD Swagger UI middleware)
```

**Breaking Changes**: Low (client types are replaced, not removed)

#### Shared Package

**What Changes**:

```diff
# New package:
+ shared/package.json
+ shared/src/types/game-config.ts (MOVED from server)

# Client changes:
- client/src/lib/types/game-config.ts (DELETE)
  client/src/lib/api/game-config.ts (UPDATE imports)
+ client/package.json (ADD file:../shared dependency)

# Server changes:
  server/src/config/game-config.ts (UPDATE imports)
+ server/package.json (ADD file:../shared dependency)

# All imports change:
- import type { GameConfig } from '../config/game-config';
+ import type { GameConfig } from '@uncharted-lands/shared';
```

**Breaking Changes**: Low (imports change but types are identical)

---

### 6. Real-World Example: Adding Disaster System

Let's see how adding a new feature (disaster system) would work with each approach.

#### OpenAPI Code Generation Approach

**Step 1: Define Types in Server**

```typescript
// server/src/game/disasters.ts
export interface Disaster {
  id: string;
  type: DisasterType;
  severity: number;
  affectedRegion: string;
  status: DisasterStatus;
}

export type DisasterType = 
  | 'EARTHQUAKE' | 'FLOOD' | 'DROUGHT' 
  | 'WILDFIRE' | 'PLAGUE';

export type DisasterStatus = 
  | 'SCHEDULED' | 'WARNING' | 'IMPACT' 
  | 'AFTERMATH' | 'RESOLVED';
```

**Step 2: Create API Endpoint with JSDoc**

```typescript
// server/src/api/routes/disasters.ts
/**
 * @openapi
 * /api/disasters/active:
 *   get:
 *     summary: Get all active disasters
 *     tags:
 *       - Disasters
 *     responses:
 *       200:
 *         description: List of active disasters
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Disaster'
 * 
 * components:
 *   schemas:
 *     Disaster:
 *       type: object
 *       required:
 *         - id
 *         - type
 *         - severity
 *         - status
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         type:
 *           type: string
 *           enum: [EARTHQUAKE, FLOOD, DROUGHT, WILDFIRE, PLAGUE]
 *         severity:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         affectedRegion:
 *           type: string
 *         status:
 *           type: string
 *           enum: [SCHEDULED, WARNING, IMPACT, AFTERMATH, RESOLVED]
 */
router.get('/active', async (req, res) => {
  const disasters = await getActiveDisasters();
  res.json(disasters);
});
```

**Step 3: Regenerate Client Types**

```powershell
cd client
npm run generate:types
```

**Step 4: Use in Client**

```typescript
// client/src/lib/api/disasters.ts
import type { components } from '../types/api-generated';

type Disaster = components['schemas']['Disaster'];

export async function getActiveDisasters(): Promise<Disaster[]> {
  const response = await fetch(`${API_URL}/disasters/active`);
  return response.json();
}

// client/src/lib/components/disasters/DisasterList.svelte
<script lang="ts">
  import type { components } from '$lib/types/api-generated';
  
  type Disaster = components['schemas']['Disaster'];
  
  let disasters: Disaster[] = $state([]);
</script>
```

**Issues**:
- ❌ Server has `Disaster` interface + JSDoc definition (2 places to maintain)
- ❌ Internal server code can't use generated types (they're client-only)
- ❌ Business logic types (like helper functions) not shared
- ✅ API contract is documented and enforced

#### Shared Package Approach

**Step 1: Define Types in Shared**

```typescript
// shared/src/types/disasters.ts
export interface Disaster {
  id: string;
  type: DisasterType;
  severity: number; // 1-100
  affectedRegion: string;
  status: DisasterStatus;
}

export type DisasterType = 
  | 'EARTHQUAKE' | 'FLOOD' | 'DROUGHT' 
  | 'WILDFIRE' | 'PLAGUE';

export type DisasterStatus = 
  | 'SCHEDULED' | 'WARNING' | 'IMPACT' 
  | 'AFTERMATH' | 'RESOLVED';

// Can also include helper functions
export function isActiveDisaster(disaster: Disaster): boolean {
  return disaster.status !== 'RESOLVED';
}
```

**Step 2: Export from Shared**

```typescript
// shared/src/index.ts
export * from './types/disasters';
```

**Step 3: Use in Server**

```typescript
// server/src/api/routes/disasters.ts
import type { Disaster } from '@uncharted-lands/shared';
import { isActiveDisaster } from '@uncharted-lands/shared';

router.get('/active', async (req, res) => {
  const disasters = await getActiveDisasters();
  const active = disasters.filter(isActiveDisaster);
  res.json(active);
});
```

**Step 4: Use in Client**

```typescript
// client/src/lib/api/disasters.ts
import type { Disaster } from '@uncharted-lands/shared';

export async function getActiveDisasters(): Promise<Disaster[]> {
  const response = await fetch(`${API_URL}/disasters/active`);
  return response.json();
}

// client/src/lib/components/disasters/DisasterList.svelte
<script lang="ts">
  import type { Disaster } from '@uncharted-lands/shared';
  import { isActiveDisaster } from '@uncharted-lands/shared';
  
  let disasters: Disaster[] = $state([]);
  
  // Can use shared helper function!
  $effect(() => {
    const active = disasters.filter(isActiveDisaster);
    console.log(`${active.length} active disasters`);
  });
</script>
```

**Benefits**:
- ✅ Single `Disaster` type definition
- ✅ Both client and server use same type
- ✅ Helper functions can be shared
- ✅ Business logic consistency enforced
- ❌ No automatic API documentation (need to add separately)

---

## Decision Matrix

| Criteria | OpenAPI Generation | Shared Package |
|----------|-------------------|----------------|
| **Initial Setup Time** | 2-3 hours | 1 hour |
| **Ongoing Maintenance** | Medium (keep JSDoc in sync) | Low (just edit types) |
| **Type Safety Coverage** | API only (~60-70%) | Everything (~100%) |
| **API Documentation** | ⭐⭐⭐⭐⭐ Automatic | ⭐⭐ Manual (if wanted) |
| **Developer Experience** | ⭐⭐⭐⭐ Good | ⭐⭐⭐⭐⭐ Excellent |
| **Learning Curve** | Medium (OpenAPI spec) | Low (just TypeScript) |
| **Build Complexity** | Low (just generation) | Medium (rebuild shared) |
| **Iteration Speed** | Medium (regenerate) | Fast (watch mode) |
| **Breaking Changes Risk** | Low (generated fresh) | Medium (affects both sides) |
| **Business Logic Sharing** | ❌ No | ✅ Yes |
| **Multi-Language Support** | ✅ Yes (generate for any language) | ❌ No (TypeScript only) |
| **External API Consumption** | ✅ Excellent | ⭐⭐ Okay |
| **Team Size Scalability** | ⭐⭐⭐⭐⭐ Great for large teams | ⭐⭐⭐⭐ Good for small/medium |

---

## Recommendation Based on Your Situation

### Choose OpenAPI Generation If...

✅ You plan to expose API to external developers  
✅ You want automatic API documentation  
✅ You have multiple client implementations (web, mobile, etc.)  
✅ Your team is large and needs formal API contracts  
✅ You primarily share data structures (not business logic)  
✅ You're okay with two-step workflow (change server, regenerate)  

### Choose Shared Package If...

✅ You want maximum type safety everywhere  
✅ You need to share business logic (validation, helpers, etc.)  
✅ You want fast iteration during development  
✅ Your team is small to medium size  
✅ You don't need external API documentation  
✅ You like monorepo architecture  
✅ You value compile-time over runtime validation  

---

## Hybrid Approach (Best of Both Worlds)

**You can actually do BOTH:**

1. **Use Shared Package** for types and business logic
2. **Generate OpenAPI spec from types** using tools like `typescript-json-schema`
3. **Serve Swagger UI** for documentation

```typescript
// shared/src/types/disasters.ts
/** 
 * @schema
 * Represents a disaster event in the game
 */
export interface Disaster {
  /** Unique identifier */
  id: string;
  
  /** Type of disaster */
  type: DisasterType;
  
  /** Severity from 1-100 */
  severity: number;
}

// Generate OpenAPI from this with typescript-json-schema
// Get type safety + documentation!
```

**Pros of Hybrid**:
- ✅ Type safety everywhere (shared package)
- ✅ API documentation (generated from types)
- ✅ Business logic sharing
- ✅ Single source of truth (types in shared)

**Cons of Hybrid**:
- ⚠️ More complex build process
- ⚠️ Need to maintain JSDoc comments for good docs

---

## My Final Recommendation

**Start with Shared Package**, then add OpenAPI generation later if needed.

**Why?**

1. **Faster to implement** (1 hour vs 2-3 hours)
2. **Solves your immediate problem** (type synchronization)
3. **More flexible** (can add OpenAPI later without changing types)
4. **Better DX** (faster iteration, cleaner code)
5. **Matches your monorepo structure** (client + server already side-by-side)

**Migration Path**:
```
Phase 1 (This Week): Implement Shared Package
  ↓
Phase 2 (Next Sprint): Add Swagger JSDoc if needed
  ↓
Phase 3 (Future): Generate OpenAPI from shared types (hybrid approach)
```

---

## Questions to Ask Yourself

1. **Do you need API documentation for external developers?**
   - Yes → OpenAPI has advantage
   - No → Shared Package is simpler

2. **How often do you change API contracts?**
   - Daily → Shared Package (faster iteration)
   - Weekly/Monthly → OpenAPI (documentation worth it)

3. **Do you share business logic between client/server?**
   - Yes → Shared Package (can share code)
   - No → OpenAPI (just data types)

4. **What's your team size?**
   - 1-3 developers → Shared Package
   - 5+ developers → OpenAPI (formal contracts help)

5. **Do you plan mobile apps or external integrations?**
   - Yes → OpenAPI (multi-language generation)
   - No → Shared Package

---

## Next Steps

**If you choose Shared Package:**
1. I can implement it in ~50 minutes
2. Follows the plan in `SHARED-CODE-STRATEGY.md`
3. Minimal disruption to existing code

**If you choose OpenAPI:**
1. I can set it up in ~2 hours
2. Will create comprehensive API documentation
3. Slightly more changes to server routes

**If unsure:**
1. Try Shared Package first (easier to reverse)
2. Can add OpenAPI generation later (hybrid approach)
3. Get immediate benefits with less work

**What would you like to do?**
