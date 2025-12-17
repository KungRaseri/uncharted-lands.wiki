# Game Configuration - Single Source of Truth Strategy

> **Created**: December 16, 2025  
> **Status**: Recommendation  
> **Decision Required**: Choose between Option 1 (Shared Package) or Option 2 (API-First)

---

## Current State Analysis

### ✅ What's Working

**You already have a working "single source of truth" pattern:**

1. **Server Config** (`server/src/config/game-config.ts`): Canonical source with types + data
2. **API Endpoints** (`/api/config/game`, `/api/config/production-rates`): Serve config to clients
3. **Client Fetcher** (`client/src/lib/api/game-config.ts`): Runtime config loading with fallback
4. **Server-side Caching**: 5-minute cache reduces load

**Current Architecture:**
```
Server (Source of Truth)
  └─> API Endpoints (/api/config/*)
       └─> Client Fetcher (runtime)
            └─> Client Components (use data)
```

### ⚠️ Current Issues

**Problem 1: Type Duplication**
- Server types in `server/src/config/game-config.ts`
- Client types in `client/src/lib/types/game-config.ts`
- **Manual sync required** (as noted in client comment)
- **Risk of drift** (WATER and WELL were missing on client - just fixed ✅)

**Problem 2: No Compile-Time Validation**
- Types can diverge without breaking builds
- Only caught at runtime or during manual review
- No automated checks for type parity

**Problem 3: Fallback Config Maintenance**
- Client has hardcoded fallback in `game-config.ts`
- Must manually update when server config changes
- Another sync point to maintain

---

## Recommended Solutions

### **Option 1: Monorepo Shared Package** ⭐ **RECOMMENDED**

Create a shared package that both client and server import from.

#### Architecture

```
uncharted-lands/
├── client/              (imports @uncharted-lands/shared)
├── server/              (imports @uncharted-lands/shared)
└── shared/              ← NEW: Single source of truth
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts
        ├── types/
        │   ├── game-config.ts       (GameConfig interface)
        │   ├── resources.ts         (Resource types)
        │   └── structures.ts        (Structure types)
        └── constants/
            ├── resource-types.ts    (RESOURCE_TYPES, EXTRACTOR_TYPES)
            └── defaults.ts          (DEFAULT_GAME_CONFIG - optional)
```

#### Implementation Steps

**Step 1: Create Shared Package** (10 minutes)

```powershell
# Create directory structure
cd C:\code\uncharted-lands
mkdir shared\src\types
mkdir shared\src\constants

# Create package.json
@"
{
  "name": "@uncharted-lands/shared",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "watch": "tsc --watch",
    "clean": "rm -rf dist"
  },
  "devDependencies": {
    "typescript": "^5.3.3"
  }
}
"@ | Out-File -FilePath shared\package.json -Encoding utf8

# Create tsconfig.json
@"
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "node",
    "outDir": "./dist",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
"@ | Out-File -FilePath shared\tsconfig.json -Encoding utf8

# Install dependencies
cd shared
npm install
```

**Step 2: Move Types to Shared Package** (15 minutes)

1. Copy `server/src/config/game-config.ts` types to `shared/src/types/game-config.ts`
2. Copy constants (RESOURCE_TYPES, etc.) to `shared/src/constants/resource-types.ts`
3. Create `shared/src/index.ts` to export everything:

```typescript
// shared/src/index.ts
export * from './types/game-config.js';
export * from './constants/resource-types.js';
```

**Step 3: Update Client & Server Dependencies** (5 minutes)

```powershell
# Add shared package to client
cd ..\client
npm install file:../shared

# Add shared package to server
cd ..\server
npm install file:../shared
```

**Step 4: Update Imports** (10 minutes)

**Server:**
```typescript
// OLD: import type { GameConfig } from '../config/game-config.js';
// NEW:
import type { GameConfig, RESOURCE_TYPES, EXTRACTOR_TYPES } from '@uncharted-lands/shared';
```

**Client:**
```typescript
// OLD: import type { GameConfig } from '../types/game-config';
// NEW:
import type { GameConfig, ResourceType, ExtractorType } from '@uncharted-lands/shared';
```

**Step 5: Setup Build Automation** (10 minutes)

Add to `package.json` in root:
```json
{
  "scripts": {
    "build:shared": "cd shared && npm run build",
    "watch:shared": "cd shared && npm run watch",
    "dev": "npm run build:shared && concurrently \"npm run watch:shared\" \"cd client && npm run dev\" \"cd server && npm run dev\""
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

#### Pros & Cons

**Pros:**
- ✅ True single source of truth (compile-time enforced)
- ✅ TypeScript catches drift immediately
- ✅ No runtime overhead
- ✅ Works with existing monorepo structure
- ✅ No external dependencies or publishing needed
- ✅ IDE autocomplete works perfectly
- ✅ Can version shared package independently

**Cons:**
- ⚠️ Must rebuild shared package when types change
- ⚠️ Adds build step to workflow
- ⚠️ Slightly more complex than current setup
- ⚠️ Need to coordinate shared package updates

**Effort:** ~50 minutes initial setup, ~5 minutes per type change

---

### **Option 2: API-First with Code Generation**

Keep server as source of truth, generate client types from API spec.

#### Architecture

```
Server (OpenAPI Spec)
  └─> Code Generator (openapi-typescript)
       └─> Generated Client Types (auto-updated)
            └─> Client Code (imports generated types)
```

#### Implementation Steps

**Step 1: Add OpenAPI to Server** (20 minutes)

```powershell
cd server
npm install --save-dev swagger-jsdoc swagger-ui-express @types/swagger-jsdoc @types/swagger-ui-express
```

Create `server/src/api/openapi.ts`:
```typescript
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Uncharted Lands API',
      version: '1.0.0',
    },
    components: {
      schemas: {
        GameConfig: {
          // Define schema matching game-config.ts
        }
      }
    }
  },
  apis: ['./src/api/routes/*.ts'],
};

export const specs = swaggerJsdoc(options);
```

**Step 2: Generate Client Types** (10 minutes)

```powershell
cd client
npm install --save-dev openapi-typescript

# Add to package.json scripts
"generate:types": "openapi-typescript http://localhost:3001/api-docs -o src/lib/types/api-generated.ts"
```

**Step 3: Use Generated Types**

```typescript
// client/src/lib/api/game-config.ts
import type { components } from '../types/api-generated';

type GameConfig = components['schemas']['GameConfig'];
```

#### Pros & Cons

**Pros:**
- ✅ Server remains canonical source
- ✅ Types guaranteed to match API responses
- ✅ Generates documentation automatically (Swagger UI)
- ✅ Can integrate into CI/CD pipeline
- ✅ No separate package to manage

**Cons:**
- ⚠️ Requires maintaining OpenAPI spec (more work upfront)
- ⚠️ Only validates at API boundary (not compile-time everywhere)
- ⚠️ Generated code can be verbose
- ⚠️ Must regenerate types after server changes
- ⚠️ Requires running server to generate types

**Effort:** ~30 minutes initial setup, ~2 minutes per API change

---

### **Option 3: Enhanced Runtime Validation** (Minimal Change)

Keep current setup but add runtime validation to catch drift.

#### Implementation

Add type validation to client fetcher:

```typescript
// client/src/lib/api/game-config.ts
import { z } from 'zod';

const GameConfigSchema = z.object({
  productionRates: z.array(z.object({
    resourceType: z.enum(['FOOD', 'WATER', 'WOOD', 'STONE', 'ORE', ...]),
    extractorType: z.enum(['FARM', 'WELL', 'LUMBER_MILL', ...]),
    baseRate: z.number()
  })),
  // ... rest of schema
});

export async function getGameConfig(): Promise<GameConfig> {
  const response = await fetch(`${API_URL}/config/game`);
  const data = await response.json();
  
  // Validate at runtime
  const validated = GameConfigSchema.parse(data);
  return validated as GameConfig;
}
```

#### Pros & Cons

**Pros:**
- ✅ Minimal change to existing code
- ✅ Runtime validation catches mismatches
- ✅ No build process changes
- ✅ Works with current architecture

**Cons:**
- ❌ Still requires manual type sync
- ❌ Only catches issues at runtime (in production)
- ❌ Adds validation overhead
- ❌ Duplicate schema definitions (zod + TypeScript)

**Effort:** ~20 minutes, but doesn't solve root problem

---

## Decision Matrix

| Criteria | Option 1 (Shared) | Option 2 (OpenAPI) | Option 3 (Validation) |
|----------|-------------------|--------------------|-----------------------|
| **Single Source of Truth** | ✅ Yes | ✅ Yes | ❌ No |
| **Compile-Time Safety** | ✅ Yes | ⚠️ Partial | ❌ No |
| **Initial Setup Time** | 50 min | 30 min | 20 min |
| **Ongoing Maintenance** | Low | Medium | High |
| **Build Complexity** | Medium | Medium | Low |
| **Type Safety** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Developer Experience** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Future Scalability** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |

---

## My Strong Recommendation: **Option 1 (Shared Package)**

### Why?

1. **Fits Your Monorepo Structure**: You already have `client/` and `server/` side-by-side
2. **Compile-Time Safety**: TypeScript enforces consistency across codebase
3. **Best DX**: IDE autocomplete, go-to-definition work perfectly
4. **Proven Pattern**: Used by many production monorepos (Nx, Turborepo, etc.)
5. **Scalable**: Can add more shared code (utilities, validators, etc.) later
6. **No External Dependencies**: No need for OpenAPI maintenance or runtime validation libraries

### Migration Path (Low Risk)

**Phase 1: Proof of Concept** (30 min)
- Create shared package with just `GameConfig` type
- Test import in one file from client and server
- Verify builds work

**Phase 2: Full Migration** (2 hours)
- Move all types to shared
- Update all imports
- Remove duplicate type files
- Test thoroughly

**Phase 3: Expand Shared Package** (ongoing)
- Move constants (RESOURCE_TYPES, etc.)
- Move utility functions (validation, formatting)
- Move shared business logic

---

## Quick Win: Fix Current Issues ✅

**Already Done:**
- ✅ Added missing `WATER` to `RESOURCE_TYPES` in client
- ✅ Added missing `WELL` to `EXTRACTOR_TYPES` in client
- ✅ Verified no TypeScript errors

**Client and server types are now in sync!**

---

## Next Steps

### Immediate (Today)
1. ✅ **DONE**: Fix WATER/WELL sync issue
2. **Decision**: Choose Option 1 or Option 2
3. Document decision in ADR (Architecture Decision Record)

### Short-Term (This Week)
1. If Option 1: Setup shared package (50 min)
2. If Option 2: Setup OpenAPI spec (30 min)
3. Test in development
4. Create PR for review

### Long-Term (Next Sprint)
1. Migrate remaining shared types
2. Add pre-commit hooks to validate sync
3. Document shared package usage in README
4. Consider moving more shared code (validators, utilities)

---

## Questions to Consider

1. **Do you plan to add more shared code beyond types?** (utilities, validation, etc.)
   - If yes → Option 1 is better
   - If no → Option 2 might suffice

2. **How often do you change game config?**
   - Frequently → Option 1 (faster iteration)
   - Rarely → Option 2 or 3 acceptable

3. **Do you have CI/CD pipeline?**
   - Yes → Option 2 integrates well with automation
   - No → Option 1 simpler for manual workflow

4. **Team size and experience?**
   - Large team → Option 2 (automatic docs help)
   - Small team → Option 1 (less overhead)

---

## References

- [TypeScript Monorepo Best Practices](https://typescript-eslint.io/linting/typed-linting/monorepos)
- [Nx Monorepo Guide](https://nx.dev/getting-started/intro)
- [OpenAPI TypeScript Generator](https://github.com/drwpow/openapi-typescript)

---

**Recommendation**: Start with **Option 1 (Shared Package)** as a low-risk POC. You can always migrate to Option 2 later if needed, but Option 1 will solve your immediate problem with minimal friction.
