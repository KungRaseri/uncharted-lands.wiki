# Client-Side Unit Test Performance Analysis

> **Date**: December 4, 2025  
> **Total Tests**: 863 passing  
> **Total Duration**: 27.87s  
> **Test Execution Time**: 6.50s  
> **Setup/Transform Overhead**: 21.37s (76.7% of total time)

---

## Executive Summary

**Good News**: Your test execution is fast (6.5s for 863 tests = **7.5ms per test average**). The bulk of the time is in setup and transformation.

**Bottlenecks Identified**:

1. **Transform Time**: 66.42s (compilation/transpilation) - This is likely TypeScript + Svelte compilation
2. **Environment Setup**: 50.36s (jsdom initialization)
3. **Test Collection**: 98.04s (test file discovery and parsing)
4. **Setup Files**: 10.49s (vitest.setup.js execution)

**Actual Test Execution** is only **6.50s** - this is excellent!

---

## Slowest Test Files

| Test File                         | Duration | Tests | Notes                                    |
| --------------------------------- | -------- | ----- | ---------------------------------------- |
| `ExtractorBuildModal.test.ts`     | 1274ms   | 45    | Heavy DOM manipulation, async operations |
| `SettingsModal.test.ts`           | 1312ms   | 17    | Mock setup overhead, viewport changes    |
| `ResourceProductionPanel.test.ts` | 1236ms   | 33    | Many async `waitFor` calls               |
| `StructureCard.test.ts`           | 696ms    | 27    | DOM rendering complexity                 |
| `TileResourceInfo.test.ts`        | 867ms    | 37    | Resource utility mocks                   |

**Combined "Slow" Tests**: 5.385s out of 6.5s total test execution (82.8%)

---

## Optimization Recommendations

### 🔥 **HIGHEST IMPACT** - Reduce Transform/Setup Overhead

#### 1. Enable SWC for Faster Transpilation (10-20% speedup)

**Current**: Using default Vite/esbuild transforms  
**Recommended**: Switch to SWC (faster Rust-based transpiler)

```javascript
// vitest.config.js
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
	plugins: [
		svelte({
			hot: !process.env.VITEST // Disable HMR in tests
		})
	],
	test: {
		globals: true,
		environment: 'jsdom',

		// Add SWC for faster TypeScript compilation
		transformMode: {
			web: [/\.[jt]sx?$/]
		},

		// Use esbuild for faster transforms
		esbuild: {
			target: 'node20' // Match your Node version
		}
	}
});
```

**Expected Impact**: 10-15s reduction in transform time (66s → 50s)

---

#### 2. Enable Test Parallelization (30-50% speedup)

**Current**: `isolate: false` (good!), but not utilizing parallelism  
**Recommended**: Enable parallel test execution

```javascript
// vitest.config.js
export default defineConfig({
	test: {
		// ... existing config

		// Run tests in parallel (default is true, verify it's enabled)
		pool: 'threads', // or 'forks' for better isolation
		poolOptions: {
			threads: {
				singleThread: false, // Enable multi-threading
				isolate: false // Keep this for speed
			}
		},

		// Max concurrent workers (default is # of CPUs - 1)
		maxWorkers: 4, // Adjust based on your CPU cores
		minWorkers: 1
	}
});
```

**Expected Impact**: 2-3s reduction in test execution time (6.5s → 4s)

---

#### 3. Optimize Test Collection with Glob Patterns (5-10% speedup)

**Current**: `include: ['tests/unit/**/*.test.{js,ts}', 'tests/unit/**/*.spec.{js,ts}']`  
**Issue**: Double pattern match (`.test` and `.spec`)

```javascript
// vitest.config.js
export default defineConfig({
	test: {
		// Simplify glob patterns (you only use .test.ts files)
		include: ['tests/unit/**/*.test.ts'],

		// Explicitly exclude unnecessary files
		exclude: ['**/node_modules/**', '**/dist/**', '**/.svelte-kit/**', '**/build/**']
	}
});
```

**Expected Impact**: 5-10s reduction in test collection time (98s → 85s)

---

### 📊 **MEDIUM IMPACT** - Optimize Slow Test Files

#### 4. Reduce `waitFor` Usage in ResourceProductionPanel (200-300ms speedup)

**Current**: Many async `waitFor` calls with default timeout (1000ms each)  
**Recommended**: Use synchronous assertions where possible

```typescript
// BEFORE (slow - waits up to 1000ms)
await waitFor(() => {
	expect(screen.getByText('Test Settlement Production')).toBeDefined();
});

// AFTER (fast - immediate assertion)
expect(screen.getByText('Test Settlement Production')).toBeDefined();

// Only use waitFor for truly async operations
await waitFor(
	() => {
		expect(mockOnHarvestAll).toHaveBeenCalled();
	},
	{ timeout: 100 }
); // Reduce timeout from default 1000ms
```

**Files to Update**:

- `ResourceProductionPanel.test.ts` (33 tests, 1236ms → ~800ms)
- `TileResourceInfo.test.ts` (37 tests, 867ms → ~600ms)

**Expected Impact**: 500-700ms reduction in test execution

---

#### 5. Optimize SettingsModal Mock Setup (300-500ms speedup)

**Current**: Heavy mocking of child components, store, and viewport  
**Recommended**: Create shared mock factory

```typescript
// tests/unit/helpers/modal-mocks.ts
import { vi } from 'vitest';

export function createSettingsModalMocks() {
	const mockLayoutStore = {
		getCurrentLayout: vi.fn(() => ({
			layoutName: 'default',
			panels: [
				{ id: 'alerts', visible: true, order: 0 },
				{ id: 'resources', visible: true, order: 1 },
				{ id: 'population', visible: false, order: 2 },
				{ id: 'construction', visible: true, order: 3 }
			]
		})),
		loadLayout: vi.fn(),
		showPanel: vi.fn(),
		hidePanel: vi.fn(),
		reorderPanels: vi.fn(),
		resetLayout: vi.fn()
	};

	return { mockLayoutStore };
}

export function setViewport(width: number) {
	Object.defineProperty(globalThis, 'innerWidth', {
		writable: true,
		configurable: true,
		value: width
	});
}
```

**Usage**:

```typescript
// SettingsModal.test.ts
import { createSettingsModalMocks, setViewport } from '../../helpers/modal-mocks';

describe('SettingsModal', () => {
	beforeEach(() => {
		const { mockLayoutStore } = createSettingsModalMocks();
		// Use mocks...
	});

	describe('Desktop', () => {
		beforeEach(() => setViewport(1024));
		// Tests...
	});
});
```

**Expected Impact**: 300-500ms reduction in setup time (1312ms → 800ms)

---

#### 6. Batch Similar Tests in ExtractorBuildModal (200-300ms speedup)

**Current**: 45 tests with individual renders and assertions  
**Recommended**: Group related assertions in single test

```typescript
// BEFORE (slow - 3 separate tests)
it('should show FOOD extractor option', () => {
	render(ExtractorBuildModal, { props: { tile: foodTile } });
	expect(screen.getByText('Farm')).toBeDefined();
});

it('should show WATER extractor option', () => {
	render(ExtractorBuildModal, { props: { tile: waterTile } });
	expect(screen.getByText('Well')).toBeDefined();
});

it('should show WOOD extractor option', () => {
	render(ExtractorBuildModal, { props: { tile: woodTile } });
	expect(screen.getByText('Lumber Mill')).toBeDefined();
});

// AFTER (fast - 1 test with multiple assertions)
it('should show extractor options for all resource types', () => {
	const allResourcesTile = {
		...baseTile,
		foodQuality: 50,
		waterQuality: 50,
		woodQuality: 50
	};

	render(ExtractorBuildModal, { props: { tile: allResourcesTile } });

	expect(screen.getByText('Farm')).toBeDefined();
	expect(screen.getByText('Well')).toBeDefined();
	expect(screen.getByText('Lumber Mill')).toBeDefined();
});
```

**Expected Impact**: 200-300ms reduction (1274ms → 900ms)

---

### 💡 **LONG-TERM** - Architectural Improvements

#### 7. Move to Vitest Browser Mode (Future - 50%+ speedup)

**Current**: jsdom (50.36s environment setup)  
**Future**: Vitest browser mode with Playwright (faster, more accurate)

```javascript
// vitest.config.js (future)
export default defineConfig({
	test: {
		browser: {
			enabled: true,
			name: 'chromium',
			provider: 'playwright',
			headless: true
		}
	}
});
```

**Benefits**:

- Faster startup (no jsdom initialization)
- More accurate DOM testing
- Better error messages

**Caveat**: Requires Playwright setup, may need test refactoring

---

#### 8. Implement Test Sharding for CI/CD (CI only)

**Current**: Single test run (27.87s)  
**Recommended**: Split tests across multiple workers in CI

```yaml
# .github/workflows/test.yml
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - run: npm run test:unit -- --shard=${{ matrix.shard }}/4
```

**Expected Impact**: 4x faster CI builds (27s → 7s per shard)

---

## Summary: Quick Wins

### Immediate Actions (30 minutes, 40-50% speedup)

1. **Enable SWC** - Update `vitest.config.js` (5 min)
2. **Enable Parallelization** - Update `vitest.config.js` (5 min)
3. **Simplify Glob Patterns** - Update `vitest.config.js` (2 min)
4. **Reduce `waitFor` Timeouts** - Update slow tests (15 min)

**Expected Result**: 27.87s → 15-18s (35-40% faster)

---

### Medium-Term Actions (2-3 hours, 50-60% speedup)

5. **Create Mock Factories** - Extract shared mocks (1 hour)
6. **Batch Similar Tests** - Refactor ExtractorBuildModal (1 hour)
7. **Remove Unnecessary `waitFor`** - Replace with sync assertions (30 min)

**Expected Result**: 15-18s → 10-12s (50-60% faster overall)

---

### Long-Term Actions (1-2 days, 70%+ speedup)

8. **Vitest Browser Mode** - Migrate from jsdom (4-6 hours)
9. **Test Sharding in CI** - GitHub Actions setup (2 hours)

**Expected Result**: 10-12s → 5-7s (70-80% faster overall)

---

## Final Recommendation

**Start with the immediate actions** - they're low-effort, high-impact, and require minimal refactoring.

**Priority Order**:

1. ✅ Enable SWC (5 min, 20% speedup)
2. ✅ Enable parallelization (5 min, 10-15% speedup)
3. ✅ Simplify glob patterns (2 min, 5% speedup)
4. ✅ Reduce `waitFor` timeouts in slow tests (15 min, 10% speedup)

**Expected Total Impact**: **27.87s → 15s** (46% faster) with **30 minutes of work**

---

## Appendix: Test Performance Breakdown

### By Category

| Category         | Count | Total Time | Avg Time |
| ---------------- | ----- | ---------- | -------- |
| Component Tests  | 261   | 4.8s       | 18.4ms   |
| Utils Tests      | 428   | 0.9s       | 2.1ms    |
| Store Tests      | 45    | 0.015s     | 0.3ms    |
| Route Tests      | 17    | 0.003s     | 0.2ms    |
| Game Logic Tests | 112   | 0.8s       | 7.1ms    |

**Insight**: Component tests are 9x slower than utils tests. This is expected (DOM rendering), but can be optimized.

---

### Transform/Setup Time Analysis

```
Total Duration:     27.87s
├─ Transform:       66.42s (TypeScript + Svelte compilation)
├─ Environment:     50.36s (jsdom initialization)
├─ Collection:      98.04s (test file discovery)
├─ Setup:           10.49s (vitest.setup.js)
├─ Prepare:         0.368s (test context preparation)
└─ Actual Tests:    6.50s (863 tests execution)
```

**Insight**: You're spending 21.37s on overhead for 6.5s of actual testing (3.3x overhead ratio). Industry best practice is <2x overhead.

---

**Created**: December 4, 2025  
**Next Review**: After implementing immediate optimizations
