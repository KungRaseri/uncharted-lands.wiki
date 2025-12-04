# Linting Cleanup Artifact

> **Created**: December 4, 2025  
> **Status**: Ready for Implementation  
> **Total Issues**: 77 (75 errors, 2 warnings)

---

## Executive Summary

This artifact provides a comprehensive plan to fix all linting errors in the client codebase and establish proper typing throughout the project.

**Current State**:
- ✅ Server: 0 linting errors
- ⚠️ Client: 77 linting issues (75 errors, 2 warnings)

**Categories**:
1. Unused variables (41 issues)
2. `any` types needing proper typing (14 issues)
3. Unnecessary escape characters (8 issues)
4. Unused svelte-ignore directives (7 issues)
5. Coverage files (2 warnings - can be ignored)

---

## Phase 1: Quick Wins - Unused Variables (41 issues)

### 1.1 Component Props Not Used (Destructuring Issues)

These are function parameters in event handlers that aren't needed:

**Files**:
- `DraggablePanelList.svelte` (3 errors)
- `LayoutPresetSelector.svelte` (1 error)
- `NextActionSuggestion.svelte` (1 error)
- `StructureGridPanel.svelte` (2 errors)
- `ExtractorBuildModal.svelte` (3 errors)
- `ResourceProductionPanel.svelte` (1 error)
- `StructureCard.svelte` (1 error)

**Fix Strategy**: Prefix unused parameters with underscore `_`

#### DraggablePanelList.svelte

```typescript
// Line 17 - BEFORE
function handlePanelReorder(panelId: string, newPosition: number) {
	// Handler logic
}

// Line 17 - AFTER
function handlePanelReorder(_panelId: string, _newPosition: number) {
	// Handler logic
}

// Line 26 - BEFORE
let touchStartY = 0;

// Line 26 - AFTER (if truly unused, remove entirely)
// Remove this line if it's not used in touch handlers
```

#### LayoutPresetSelector.svelte

```typescript
// Line 14 - BEFORE
function handlePresetSelect(presetName: string) {
	// Handler logic
}

// Line 14 - AFTER
function handlePresetSelect(_presetName: string) {
	// Handler logic
}
```

#### NextActionSuggestion.svelte

```typescript
// Line 28 - BEFORE
function handleSuggestionClick(suggestionId: string) {
	// Handler logic
}

// Line 28 - AFTER
function handleSuggestionClick(_suggestionId: string) {
	// Handler logic
}
```

#### StructureGridPanel.svelte

```typescript
// Lines 45-46 - BEFORE
{#each grid as row}
	{#each row as cell}
		{#if cell?.structure}
			{@const structure = cell.structure}
			<!-- ... -->
		{/if}
	{/each}
{/each}

// Lines 45-46 - AFTER
{#each grid as row}
	{#each row as _cell}
		{#if _cell?.structure}
			<!-- Use _cell.structure directly instead of destructuring -->
			<!-- ... -->
		{/if}
	{/each}
{/each}
```

#### ExtractorBuildModal.svelte

```typescript
// Lines 19-21 - BEFORE
let {
	tileId,
	slotPosition,
	extractorType
} = $props();

// Lines 19-21 - AFTER
let {
	tileId: _tileId,
	slotPosition: _slotPosition,
	extractorType: _extractorType
} = $props();

// OR if these should be used, investigate why they're not being used
```

#### ResourceProductionPanel.svelte

```typescript
// Line 101 - BEFORE
{#each productionData as { resourceType: _resourceType, value }}

// Line 101 - AFTER (remove the unused destructure)
{#each productionData as { value }}
// OR if resourceType IS needed:
{#each productionData as { resourceType, value }}
	<!-- Then use resourceType somewhere -->
```

#### StructureCard.svelte

```typescript
// Line 8 - BEFORE
function handleClick(structureId: string) {
	// ...
}

// Line 8 - AFTER
function handleClick(_structureId: string) {
	// ...
}
```

### 1.2 Page Data Not Used

**Files**:
- `sign-in/+page.svelte` (1 error)
- `guild/+page.svelte` (1 error)
- `history/+page.svelte` (1 error)
- `messages/+page.svelte` (1 error)
- `wardens/+page.svelte` (1 error)
- `worlds/create/+page.svelte` (1 error)

**Fix Strategy**: Prefix with underscore or remove if truly unused

#### sign-in/+page.svelte

```typescript
// Line 11 - BEFORE
export let data: _data;

// Line 11 - AFTER
export let data: _;
// OR remove entirely if not needed
```

#### guild/+page.svelte

```typescript
// Line 15 - BEFORE
let data = $state();

// Line 15 - AFTER
let _data = $state();
// OR implement guild data loading
```

#### history/+page.svelte

```typescript
// Line 5 - BEFORE
let data = $state();

// Line 5 - AFTER
let _data = $state();
// OR implement history data loading
```

#### messages/+page.svelte

```typescript
// Line 5 - BEFORE
let data = $state();

// Line 5 - AFTER
let _data = $state();
// OR implement messages data loading
```

#### wardens/+page.svelte

```typescript
// Line 5 - BEFORE
let data = $state();

// Line 5 - AFTER
let _data = $state();
// OR implement wardens data loading
```

#### worlds/create/+page.svelte

```typescript
// Line 7 - BEFORE
import { API_URL } from '$lib/config';

// Line 7 - AFTER
// Remove this import if not used

// Line 12 - BEFORE
export let form;

// Line 12 - AFTER
export let _form;
// OR use form for validation messages
```

### 1.3 Server Load Functions - Unused locals

**Files**:
- `guild/+page.server.ts` (1 error)
- `history/+page.server.ts` (1 error)
- `messages/+page.server.ts` (1 error)
- `wardens/+page.server.ts` (1 error)
- `settings/roles/+page.server.ts` (5 errors)

#### guild/+page.server.ts

```typescript
// Line 3 - BEFORE
export const load: PageServerLoad = async ({ locals }) => {
	return {};
};

// Line 3 - AFTER
export const load: PageServerLoad = async ({ locals: _locals }) => {
	return {};
};
// OR remove the function entirely if it's just returning empty object
```

#### history/+page.server.ts

```typescript
// Line 3 - BEFORE
export const load: PageServerLoad = async ({ locals }) => {
	return {};
};

// Line 3 - AFTER
export const load: PageServerLoad = async ({ locals: _locals }) => {
	return {};
};
```

#### messages/+page.server.ts

```typescript
// Same as above
```

#### wardens/+page.server.ts

```typescript
// Same as above
```

#### settings/roles/+page.server.ts

```typescript
// Lines 99-100 - updatePermissions action
const { roleId, permissions } = await request.formData();

// AFTER
const { roleId: _roleId, permissions: _permissions } = await request.formData();
// OR actually implement the permission update logic

// Lines 113-115 - createRole action
const { name, description, permissions } = await request.formData();

// AFTER
const { name: _name, description: _description, permissions: _permissions } = await request.formData();
// OR actually implement the role creation logic
```

### 1.4 Unused Imports

**Files**:
- `guild/+page.svelte` (2 errors - Shield, MapPin)
- `history/+page.svelte` (5 errors - Calendar, MapPin, Building2, Users, Filter)
- `messages/+page.svelte` (2 errors - Users, Mail)
- `settlements/+page.svelte` (1 error - Plus)

**Fix Strategy**: Remove unused imports

#### guild/+page.svelte

```typescript
// Line 6 - BEFORE
import { Shield } from 'lucide-svelte';

// Line 9 - BEFORE
import { MapPin } from 'lucide-svelte';

// AFTER - Remove these lines if icons aren't used
```

#### history/+page.svelte

```typescript
// Line 3 - BEFORE
import { Calendar, MapPin, Building2, Users, Filter } from 'lucide-svelte';

// AFTER
// Remove unused imports - check which are actually rendered
```

#### messages/+page.svelte

```typescript
// Line 3 - BEFORE
import { Users, Mail } from 'lucide-svelte';

// AFTER
// Remove if not used in template
```

#### settlements/+page.svelte

```typescript
// Line 4 - BEFORE
import { Plus } from 'lucide-svelte';

// AFTER
// Remove if not used
```

### 1.5 Unused State Variables

**Files**:
- `messages/+page.svelte` (3 errors)
- `settings/roles/+page.svelte` (1 error)
- `settings/structures/+page.svelte` (1 error)

#### messages/+page.svelte

```typescript
// Lines 7-9 - BEFORE
let searchTerm = $state('');
let selectedConversation = $state(null);
let newMessage = $state('');

// AFTER
// Either use these in the template or remove them
// If they're for future implementation, prefix with underscore:
let _searchTerm = $state('');
let _selectedConversation = $state(null);
let _newMessage = $state('');
```

#### settings/roles/+page.svelte

```typescript
// Line 7 - BEFORE
let showCreateModal = false;

// AFTER
let _showCreateModal = false;
// OR implement the modal functionality
```

#### settings/structures/+page.svelte

```typescript
// Line 33 - BEFORE
function handleEdit(_) {
	// ...
}

// AFTER
function handleEdit(_event: Event) {
	// Properly typed parameter
}
```

### 1.6 Test Files - Unused Variables

**Files**:
- `auth.setup.ts` (2 errors)
- `EmptyState.test.ts` (5 errors)

#### auth.setup.ts

```typescript
// Line 1 - BEFORE
import { setup, expect } from '@playwright/test';

// AFTER
import { test } from '@playwright/test';
// OR if setup and expect are needed, use them
```

#### EmptyState.test.ts

```typescript
// Lines 149, 156, 162, 171, 224 - BEFORE
const { container } = render(EmptyState, props);
const component = mount(EmptyState, props);

// AFTER
const { container: _container } = render(EmptyState, props);
const _component = mount(EmptyState, props);
// OR use these variables in assertions
```

### 1.7 Loop Variables Not Used

**Files**:
- `guild/+page.svelte` (1 error)
- `history/+page.svelte` (1 error)
- `messages/+page.svelte` (1 error)

#### All three files (similar pattern)

```svelte
<!-- BEFORE -->
{#each items as item}
	<div>Static content</div>
{/each}

<!-- AFTER -->
{#each items as _item}
	<div>Static content</div>
{/each}
<!-- OR actually use the item variable -->
```

---

## Phase 2: Type Safety - Replace `any` and `unknown` (14 issues)

### 2.1 Create Shared Type Definitions

Create a new file: `client/src/lib/types/database.ts`

```typescript
/**
 * Database types - imported from server schema types where possible
 * These should mirror server/src/db/schema.ts types
 */

export interface Tile {
	id: string;
	regionId: string;
	worldId: string;
	xCoord: number;
	yCoord: number;
	tileType: 'LAND' | 'OCEAN';
	elevation: number;
	precipitation: number;
	temperature: number;
	foodQuality: number;
	waterQuality: number;
	woodQuality: number;
	stoneQuality: number;
	oreQuality: number;
	baseProductionModifier: number;
	biomeId: string | null;
	settlementId: string | null;
	plotSlots: number;
	Biome?: Biome | null;
	Region?: Region | null;
	Settlement?: Settlement | null;
}

export interface Biome {
	id: string;
	name: string;
	color: string;
	description: string | null;
	minElevation: number;
	maxElevation: number;
	minPrecipitation: number;
	maxPrecipitation: number;
	minTemperature: number;
	maxTemperature: number;
}

export interface Region {
	id: string;
	worldId: string;
	name: string;
	xStart: number;
	xEnd: number;
	yStart: number;
	yEnd: number;
	Tiles?: Tile[];
}

export interface Settlement {
	id: string;
	playerProfileId: string;
	worldId: string;
	tileId: string;
	name: string;
	resilience: number;
	createdAt: Date;
	updatedAt: Date;
}

export type GridCell<T = unknown> = T | null;
export type Grid<T = unknown> = GridCell<T>[][];

// Template settings types
export interface TemplateSettings {
	elevationSettings: ElevationSettings;
	precipitationSettings: PrecipitationSettings;
	temperatureSettings: TemperatureSettings;
}

export interface ElevationSettings {
	min: number;
	max: number;
	scale: number;
	octaves: number;
	persistence: number;
	lacunarity: number;
}

export interface PrecipitationSettings {
	min: number;
	max: number;
	scale: number;
	octaves: number;
	persistence: number;
	lacunarity: number;
}

export interface TemperatureSettings {
	min: number;
	max: number;
	latitudeEffect: number;
	elevationEffect: number;
}
```

### 2.2 Fix Component Type Issues

#### WorldMap.svelte (Line 210)

```typescript
// BEFORE
const grid: any[][] = Array.from({ length: 10 }, () => Array(10).fill(null));

// AFTER
import type { Grid, Tile } from '$lib/types/database';
const grid: Grid<Tile> = Array.from({ length: 10 }, () => Array(10).fill(null));
```

#### TileResourceInfo.svelte (Line 9)

```typescript
// BEFORE
'biome' in tile ? tile.biome?.name : 'Biome' in tile ? (tile as any).Biome?.name : undefined

// AFTER
import type { Tile } from '$lib/types/database';

const getBiomeName = (tile: Tile): string | undefined => {
	return tile.Biome?.name ?? undefined;
};
```

#### DisasterHistoryPanel.svelte (Line 87)

```typescript
// BEFORE
let aVal: any, bVal: any;

// AFTER
import type { DisasterHistory } from '$lib/types/game';

let aVal: string | number | Date;
let bVal: string | number | Date;

// Better yet, use generic type parameter:
function sortBy<T>(array: T[], key: keyof T, direction: 'asc' | 'desc'): T[] {
	return array.sort((a, b) => {
		const aVal = a[key];
		const bVal = b[key];
		
		if (typeof aVal === 'string' && typeof bVal === 'string') {
			return direction === 'asc' 
				? aVal.localeCompare(bVal) 
				: bVal.localeCompare(aVal);
		}
		
		if (typeof aVal === 'number' && typeof bVal === 'number') {
			return direction === 'asc' ? aVal - bVal : bVal - aVal;
		}
		
		if (aVal instanceof Date && bVal instanceof Date) {
			return direction === 'asc' 
				? aVal.getTime() - bVal.getTime() 
				: bVal.getTime() - aVal.getTime();
		}
		
		return 0;
	});
}
```

#### map/World.svelte (Line 6)

```typescript
// BEFORE
interface Props {
	regions: any[];
}

// AFTER
import type { Region } from '$lib/types/database';

interface Props {
	regions: Region[];
}
```

#### map/Region.svelte (Line 33)

```typescript
// BEFORE
.map((t: any) => `(${t.xCoord ?? '?'},${t.yCoord ?? '?'})`)

// AFTER
import type { Tile } from '$lib/types/database';

.map((t: Tile) => `(${t.xCoord ?? '?'},${t.yCoord ?? '?'})`)
```

#### RegionMapPreview.svelte (Lines 6, 17)

```typescript
// BEFORE
interface Props {
	tiles: any[];
}

const grid: any[][] = Array.from({ length: 10 }, () => Array(10).fill(null));

// AFTER
import type { Grid, Tile } from '$lib/types/database';

interface Props {
	tiles: Tile[];
}

const grid: Grid<Tile> = Array.from({ length: 10 }, () => Array(10).fill(null));
```

#### TileMapPreview.svelte (Lines 10-11)

```typescript
// BEFORE
interface Props {
	tile: any;
	regionTiles: any[];
}

// AFTER
import type { Tile } from '$lib/types/database';

interface Props {
	tile: Tile;
	regionTiles: Tile[];
}
```

#### WorldMapPreview.svelte (Lines 6, 13)

```typescript
// BEFORE
interface Props {
	regions: any[];
}

function getRegionColor(region: any, index: number): string {
	// ...
}

// AFTER
import type { Region } from '$lib/types/database';

interface Props {
	regions: Region[];
}

function getRegionColor(region: Region, index: number): string {
	// ...
}
```

### 2.3 Fix game.ts Type Definitions

#### lib/types/game.ts (Lines 121-123)

```typescript
// BEFORE
export interface WorldTemplate {
	// ... other properties
	elevationSettings: unknown;
	precipitationSettings: unknown;
	temperatureSettings: unknown;
}

// AFTER
import type { 
	ElevationSettings, 
	PrecipitationSettings, 
	TemperatureSettings 
} from './database';

export interface WorldTemplate {
	// ... other properties
	elevationSettings: ElevationSettings;
	precipitationSettings: PrecipitationSettings;
	temperatureSettings: TemperatureSettings;
}
```

### 2.4 Fix Test File Types

#### TileResourceInfo.test.ts (Lines 218, 228, 238, 282, 327, 414, 469, 488)

```typescript
// BEFORE
const mockTile = {
	// ...
} as any;

// AFTER
import type { Tile } from '$lib/types/database';

const mockTile: Partial<Tile> = {
	id: 'tile-1',
	xCoord: 5,
	yCoord: 5,
	// ... other required properties
};

// For test-specific props not in Tile interface:
const mockTile: Tile & { testProp?: string } = {
	// ...
} as Tile & { testProp?: string };
```

### 2.5 Acceptable `unknown` Usage

These are fine and should remain as `unknown`:

#### logger.ts (Lines 15, 112, 259, 260)

```typescript
// These are correct - error types should be unknown
error(message: string, error?: unknown, context?: LogContext): void {
	// ...
}

interface LogContext {
	[key: string]: unknown; // Flexible context object
}
```

#### tile-grid-utils.ts (Line 15)

```typescript
// This is correct - flexible metadata object
interface TileMetadata {
	[key: string]: unknown;
}
```

---

## Phase 3: Fix Unnecessary Escapes (8 issues)

### admin/players/+page.svelte (Lines 182)

```svelte
<!-- BEFORE (Line 182) -->
<pre>{JSON.stringify(player, null, 2).replace(/\"/g, '')}</pre>

<!-- AFTER -->
<pre>{JSON.stringify(player, null, 2).replace(/"/g, '')}</pre>
```

**Explanation**: Inside a regular expression, quotes don't need to be escaped.

---

## Phase 4: Remove Unused svelte-ignore Directives (7 issues)

### Files:
- `admin/servers/+page.svelte` (2 errors)
- `admin/settings/roles/+page.svelte` (1 error)
- `admin/settings/structures/+page.svelte` (1 error)
- `admin/worlds/+page.svelte` (2 errors)

**Fix Strategy**: Remove the `<!-- svelte-ignore ... -->` comments that aren't needed

#### admin/servers/+page.svelte (Lines 145, 148)

```svelte
<!-- BEFORE -->
<!-- svelte-ignore a11y-click-events-have-key-events -->
<div on:click={handleClick}>...</div>

<!-- AFTER -->
<div on:click={handleClick}>...</div>
<!-- OR add the key event handler if accessibility is important -->
```

#### admin/settings/roles/+page.svelte (Line 180)

```svelte
<!-- BEFORE -->
<!-- svelte-ignore a11y-click-events-have-key-events -->
<div on:click={handleClick}>...</div>

<!-- AFTER -->
<div on:click={handleClick}>...</div>
```

#### admin/settings/structures/+page.svelte (Line 189)

```svelte
<!-- Same as above -->
```

#### admin/worlds/+page.svelte (Lines 183, 186)

```svelte
<!-- Same as above -->
```

---

## Phase 5: Coverage Files (2 warnings - IGNORE)

These are in generated coverage files and can be ignored:

- `coverage/block-navigation.js`
- `coverage/lcov-report/block-navigation.js`

**Action**: Add to `.eslintignore` or update `eslint.config.js`:

```javascript
// eslint.config.js
export default [
	{
		ignores: [
			'coverage/**',
			'**/coverage/**',
			// ... other ignores
		]
	}
	// ... rest of config
];
```

---

## Implementation Plan

### Step 1: Update ESLint Config (5 minutes)

Update `client/eslint.config.js` to ignore coverage:

```javascript
export default [
	{
		ignores: [
			'build/',
			'.svelte-kit/',
			'dist/',
			'coverage/',
			'**/coverage/**',
			'node_modules/',
		]
	},
	// ... rest of config
];
```

### Step 2: Create Type Definitions (15 minutes)

1. Create `client/src/lib/types/database.ts`
2. Copy type definitions from Phase 2.1
3. Export all types

### Step 3: Fix Unused Variables (30 minutes)

Work through Phase 1 systematically:
1. Prefix unused function parameters with `_`
2. Remove unused imports
3. Prefix or remove unused state variables
4. Fix test files

### Step 4: Apply Type Fixes (45 minutes)

Work through Phase 2 systematically:
1. Import types from `database.ts`
2. Replace `any` with proper types
3. Update component Props interfaces
4. Fix test file types

### Step 5: Fix Escape Characters (5 minutes)

Update the regex in `admin/players/+page.svelte`

### Step 6: Remove Unused svelte-ignore (10 minutes)

Remove unnecessary ignore directives

### Step 7: Verify (10 minutes)

```powershell
cd client
npm run lint
npm run check
```

**Total Estimated Time**: 2 hours

---

## Testing Strategy

After each phase:

```powershell
# Run linting
npm run lint

# Check types
npm run check

# Run tests to ensure nothing broke
npm test
```

---

## Success Criteria

✅ Zero linting errors in client  
✅ Zero linting errors in server (already achieved)  
✅ No `any` types except in acceptable locations (logger, utils)  
✅ All `unknown` types replaced with proper types  
✅ All unused variables removed or prefixed  
✅ All tests passing

---

## Notes

1. **Unused Imports**: Some icon imports (Shield, MapPin, etc.) suggest incomplete features. Consider implementing or removing these UI elements.

2. **Page Server Functions**: Many `+page.server.ts` files have empty load functions. These should either:
   - Be removed if not needed
   - Be implemented if data loading is planned

3. **State Variables**: Several state variables (messages, guild, etc.) are defined but not used, suggesting incomplete features.

4. **Type Safety**: The project has good type coverage overall. The main issues are in map/preview components that use flexible `any` types.

5. **Server Types**: Consider creating a shared types package that both client and server can import to avoid duplication.

---

## Future Improvements

1. **Shared Types Package**: Create `@uncharted-lands/types` npm package
2. **Stricter ESLint**: Enable `@typescript-eslint/no-unused-vars` with `error` level
3. **Pre-commit Hooks**: Add linting to pre-commit hooks
4. **CI/CD**: Add linting step to GitHub Actions

---

## Appendix A: Quick Reference Commands

```powershell
# Lint client
cd client; npm run lint

# Lint server
cd server; npm run lint

# Type check client
cd client; npm run check

# Type check server
cd server; npm run check

# Auto-fix what's possible
cd client; npm run lint -- --fix

# Run all checks
cd client; npm run lint; npm run check; npm test
cd server; npm run lint; npm run check; npm test
```

---

## Appendix B: File Change Summary

**Files to Modify**: 31
**Files to Create**: 1 (`client/src/lib/types/database.ts`)
**Configuration Updates**: 1 (`client/eslint.config.js`)

**Breakdown by Category**:
- Component fixes: 19 files
- Type definitions: 1 new file
- Test fixes: 2 files
- Page files: 9 files
- Config: 1 file

---

**End of Artifact**
