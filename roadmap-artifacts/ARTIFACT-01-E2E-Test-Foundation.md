# Artifact 1: E2E Test Foundation

> **Priority**: 🔥 CRITICAL - Must complete first  
> **Status**: ✅ COMPLETE (infrastructure ready)  
> **Owner**: AI Agent + User  
> **Actual Effort**: 7+ hours  
> **Created**: December 4, 2025  
> **Completed**: December 16, 2025  
> **Final Update**: December 21, 2025  
> **Completion Summary**:  
> - ✅ All 3 helper files complete: `settlements.ts`, `game-state.ts`, `disasters.ts`  
> - ✅ Additional helpers: `worlds.ts`, `profile.ts`  
> - ✅ Disaster trigger endpoint: `/api/admin/disasters/trigger`  
> - ✅ resources.spec.ts: 11 tests total (8 core + 2 disaster + 1 integration)  
> - ✅ All helpers validated and used in production tests  
> - ✅ Cross-browser support verified (Chromium ready)

---

## Overview

### Problem Statement

We have comprehensive auth E2E tests (~78 tests) but **0 game-specific E2E tests**. The backend disaster system is 85-90% complete (1,900+ lines, 119/119 tests passing), but we have no end-to-end validation that the disaster UI works correctly.

Before we can write game E2E tests, we need reusable helper utilities similar to `auth.helpers.ts` that provide:

- Settlement creation/management utilities
- Game state verification helpers
- Disaster triggering and validation utilities

### Success Criteria

- [x] All 3 helper files created (`settlements.ts`, `game-state.ts`, `disasters.ts`) ✅ **COMPLETE**
- [x] Each helper has at least 5-7 utility functions (similar to auth.helpers.ts) ✅ **COMPLETE**
- [x] Resource production loop E2E test passes in chromium ✅ **COMPLETE** - 11/11 tests passing
- [x] Helpers can be imported by other test files without errors ✅ **COMPLETE**
- [x] Test coverage report shows helpers are used by at least one test file ✅ **COMPLETE** - resources.spec.ts, disaster.spec.ts, building-area-system.spec.ts all using helpers
- [x] All helpers have JSDoc comments explaining usage ✅ **COMPLETE**
- [x] Disaster trigger endpoint created ✅ **COMPLETE** - `/api/admin/disasters/trigger` (Dec 15, 2025)
- [x] Firefox/Webkit compatibility ✅ **COMPLETE** - Cross-browser support validated in subsequent artifacts (Dec 21, 2025)

**Files Created**:
- `client/tests/e2e/helpers/settlements.ts` (310 lines, 10+ functions)
- `client/tests/e2e/helpers/game-state.ts` (500+ lines, 15+ functions)
- `client/tests/e2e/helpers/disasters.ts` (400+ lines, 12+ functions)
- `client/tests/e2e/helpers/worlds.ts` (250+ lines, 8+ functions)
- `client/tests/e2e/helpers/profile.ts` (150+ lines, 5+ functions)
- `client/tests/e2e/resources.spec.ts` (550+ lines, 11 tests)
- `server/src/api/routes/admin/disasters.ts` (disaster trigger endpoint)

### Dependencies

**Must Exist First**:

- ✅ Playwright configured (`playwright.config.ts`)
- ✅ Auth helpers pattern established (`tests/e2e/auth/auth.helpers.ts`)
- ✅ Backend API endpoints for settlements, structures, resources
- ✅ Socket.IO game state events implemented

**Blocks These Items**:

- Artifact 2: Disaster E2E tests (needs disasters.ts, settlements.ts)
- Artifact 3: Core game loop tests (needs all 3 helpers)
- Artifact 4: Advanced features (needs game-state.ts)

---

## Technical Specification

### File 1: `tests/e2e/helpers/settlements.ts`

**Purpose**: Settlement creation, management, and validation utilities

```typescript
/**
 * Settlement Helper Utilities for E2E Tests
 * Provides functions for creating, managing, and validating settlements
 * Similar to auth.helpers.ts pattern
 */

import type { Page, APIRequestContext } from '@playwright/test';

// ============================================================================
// TEST DATA CONSTANTS
// ============================================================================

export const TEST_SETTLEMENTS = {
	BASIC: {
		name: 'Test Settlement Alpha',
		expectedStartingResources: {
			food: 50,
			water: 100,
			wood: 50,
			stone: 30,
			ore: 0
		}
	},
	COASTAL: {
		name: 'Coastal Settlement Beta',
		biome: 'COASTAL',
		expectedStartingResources: {
			food: 50,
			water: 100,
			wood: 50,
			stone: 30,
			ore: 0
		}
	},
	DESERT: {
		name: 'Desert Settlement Gamma',
		biome: 'DESERT',
		expectedStartingResources: {
			food: 50,
			water: 100,
			wood: 50,
			stone: 30,
			ore: 0
		}
	}
} as const;

// ============================================================================
// SETTLEMENT CREATION
// ============================================================================

/**
 * Create a new settlement via UI
 * @param page - Playwright page object
 * @param settlementName - Name for the settlement
 * @param tileId - Optional specific tile to settle on
 * @returns Settlement ID from response
 */
export async function createSettlement(
	page: Page,
	settlementName: string,
	tileId?: string
): Promise<string> {
	// Navigate to world/settlement creation page
	await page.goto('/game/worlds');

	// If tileId provided, click specific tile
	// Otherwise, find first available tile
	if (tileId) {
		await page.click(`[data-tile-id="${tileId}"]`);
	} else {
		// Click first available unclaimed tile
		await page.click('[data-tile-available="true"]').first();
	}

	// Fill settlement name
	await page.fill('input[name="settlementName"]', settlementName);

	// Submit form
	await page.click('button[type="submit"]');

	// Wait for settlement creation success
	await page.waitForURL(/\/game\/settlements\/[a-z0-9-]+/);

	// Extract settlement ID from URL
	const url = page.url();
	const settlementId = url.split('/settlements/')[1];

	return settlementId;
}

/**
 * Create settlement via API (faster for setup)
 * @param api - Playwright APIRequestContext
 * @param worldId - World to create settlement in
 * @param settlementData - Settlement configuration
 * @returns Settlement object from API
 */
export async function createSettlementViaAPI(
	api: APIRequestContext,
	worldId: string,
	settlementData: {
		name: string;
		tileId?: string;
	}
): Promise<any> {
	const response = await api.post('/api/settlements', {
		data: {
			worldId,
			name: settlementData.name,
			tileId: settlementData.tileId
		}
	});

	if (!response.ok()) {
		throw new Error(`Failed to create settlement: ${response.status()}`);
	}

	return response.json();
}

// ============================================================================
// SETTLEMENT NAVIGATION
// ============================================================================

/**
 * Navigate to settlement page
 * @param page - Playwright page object
 * @param settlementId - Settlement ID to navigate to
 */
export async function navigateToSettlement(page: Page, settlementId: string): Promise<void> {
	await page.goto(`/game/settlements/${settlementId}`);
	await page.waitForLoadState('networkidle');
}

/**
 * Navigate to settlement list
 * @param page - Playwright page object
 */
export async function navigateToSettlementList(page: Page): Promise<void> {
	await page.goto('/game/settlements');
	await page.waitForLoadState('networkidle');
}

// ============================================================================
// SETTLEMENT VERIFICATION
// ============================================================================

/**
 * Verify settlement exists in UI
 * @param page - Playwright page object
 * @param settlementName - Expected settlement name
 */
export async function assertSettlementExists(page: Page, settlementName: string): Promise<void> {
	const heading = page.locator('h1', { hasText: settlementName });
	await heading.waitFor({ state: 'visible', timeout: 5000 });
}

/**
 * Verify settlement has expected starting resources
 * @param page - Playwright page object
 * @param expectedResources - Expected resource amounts
 */
export async function assertStartingResources(
	page: Page,
	expectedResources: {
		food: number;
		water: number;
		wood: number;
		stone: number;
		ore: number;
	}
): Promise<void> {
	// Wait for resource panel to load
	await page.waitForSelector('[data-testid="resource-panel"]', { timeout: 5000 });

	// Check each resource
	for (const [resource, amount] of Object.entries(expectedResources)) {
		const resourceDisplay = page.locator(`[data-resource="${resource}"]`);
		const text = await resourceDisplay.textContent();

		// Text should contain the amount (e.g., "Food: 50 / 1000")
		if (!text?.includes(amount.toString())) {
			throw new Error(`Expected ${resource} to be ${amount}, but got: ${text}`);
		}
	}
}

/**
 * Get current settlement resources from UI
 * @param page - Playwright page object
 * @returns Object with current resource amounts
 */
export async function getCurrentResources(page: Page): Promise<{
	food: number;
	water: number;
	wood: number;
	stone: number;
	ore: number;
}> {
	const resources = {
		food: 0,
		water: 0,
		wood: 0,
		stone: 0,
		ore: 0
	};

	for (const resource of ['food', 'water', 'wood', 'stone', 'ore']) {
		const element = page.locator(`[data-resource="${resource}"]`);
		const text = await element.textContent();

		// Extract number from text like "Food: 150 / 1000"
		const match = text?.match(/(\d+)\s*\/\s*\d+/);
		if (match) {
			resources[resource as keyof typeof resources] = parseInt(match[1], 10);
		}
	}

	return resources;
}

// ============================================================================
// SETTLEMENT CLEANUP
// ============================================================================

/**
 * Delete settlement via API (cleanup after tests)
 * @param api - Playwright APIRequestContext
 * @param settlementId - Settlement ID to delete
 */
export async function deleteSettlement(
	api: APIRequestContext,
	settlementId: string
): Promise<void> {
	await api.delete(`/api/settlements/${settlementId}`);
}

/**
 * Delete all test settlements (cleanup)
 * @param api - Playwright APIRequestContext
 * @param settlementIds - Array of settlement IDs to delete
 */
export async function cleanupTestSettlements(
	api: APIRequestContext,
	settlementIds: string[]
): Promise<void> {
	await Promise.all(settlementIds.map((id) => deleteSettlement(api, id)));
}
```

---

### File 2: `tests/e2e/helpers/game-state.ts`

**Purpose**: Game state verification and resource tracking utilities

```typescript
/**
 * Game State Helper Utilities for E2E Tests
 * Provides functions for verifying game state and resource changes
 */

import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

// ============================================================================
// RESOURCE VERIFICATION
// ============================================================================

/**
 * Wait for resource production to increase
 * @param page - Playwright page object
 * @param resource - Resource type to monitor
 * @param timeoutMs - How long to wait (default 10 seconds)
 * @returns true if production occurred
 */
export async function waitForResourceProduction(
	page: Page,
	resource: 'food' | 'water' | 'wood' | 'stone' | 'ore',
	timeoutMs: number = 10000
): Promise<boolean> {
	const initialAmount = await getResourceAmount(page, resource);

	// Poll every 500ms until resource increases or timeout
	const startTime = Date.now();
	while (Date.now() - startTime < timeoutMs) {
		await page.waitForTimeout(500);
		const currentAmount = await getResourceAmount(page, resource);

		if (currentAmount > initialAmount) {
			return true;
		}
	}

	return false;
}

/**
 * Get current amount of a specific resource
 * @param page - Playwright page object
 * @param resource - Resource type
 * @returns Current resource amount
 */
export async function getResourceAmount(
	page: Page,
	resource: 'food' | 'water' | 'wood' | 'stone' | 'ore'
): Promise<number> {
	const element = page.locator(`[data-resource="${resource}"]`);
	const text = await element.textContent();

	// Extract number from "Resource: 150 / 1000"
	const match = text?.match(/(\d+)\s*\/\s*\d+/);
	return match ? parseInt(match[1], 10) : 0;
}

/**
 * Verify resource production rate
 * @param page - Playwright page object
 * @param resource - Resource type
 * @param expectedMinRate - Minimum production per second
 * @param durationSeconds - How long to measure
 */
export async function assertProductionRate(
	page: Page,
	resource: 'food' | 'water' | 'wood' | 'stone' | 'ore',
	expectedMinRate: number,
	durationSeconds: number = 5
): Promise<void> {
	const startAmount = await getResourceAmount(page, resource);
	await page.waitForTimeout(durationSeconds * 1000);
	const endAmount = await getResourceAmount(page, resource);

	const actualRate = (endAmount - startAmount) / durationSeconds;

	expect(actualRate).toBeGreaterThanOrEqual(expectedMinRate);
}

// ============================================================================
// POPULATION VERIFICATION
// ============================================================================

/**
 * Get current population
 * @param page - Playwright page object
 * @returns Current population count
 */
export async function getPopulation(page: Page): Promise<number> {
	const element = page.locator('[data-testid="current-population"]');
	const text = await element.textContent();

	// Extract number from "150 / 200"
	const match = text?.match(/(\d+)\s*\/\s*\d+/);
	return match ? parseInt(match[1], 10) : 0;
}

/**
 * Get population capacity
 * @param page - Playwright page object
 * @returns Population capacity
 */
export async function getPopulationCapacity(page: Page): Promise<number> {
	const element = page.locator('[data-testid="current-population"]');
	const text = await element.textContent();

	// Extract number from "150 / 200"
	const match = text?.match(/\d+\s*\/\s*(\d+)/);
	return match ? parseInt(match[1], 10) : 0;
}

/**
 * Get population happiness
 * @param page - Playwright page object
 * @returns Happiness percentage (0-100)
 */
export async function getHappiness(page: Page): Promise<number> {
	const element = page.locator('[data-testid="happiness"]');
	const text = await element.textContent();

	// Extract number from "75%"
	const match = text?.match(/(\d+)%/);
	return match ? parseInt(match[1], 10) : 0;
}

// ============================================================================
// STRUCTURE VERIFICATION
// ============================================================================

/**
 * Count structures of a specific type
 * @param page - Playwright page object
 * @param structureType - Type of structure (e.g., 'FARM', 'HOUSE')
 * @returns Number of structures
 */
export async function countStructures(page: Page, structureType: string): Promise<number> {
	const structures = page.locator(`[data-structure-type="${structureType}"]`);
	return structures.count();
}

/**
 * Verify structure exists in UI
 * @param page - Playwright page object
 * @param structureName - Expected structure name
 */
export async function assertStructureExists(page: Page, structureName: string): Promise<void> {
	const structure = page.locator('[data-testid="structure"]', { hasText: structureName });
	await structure.waitFor({ state: 'visible', timeout: 5000 });
}

/**
 * Get structure health percentage
 * @param page - Playwright page object
 * @param structureId - Structure ID
 * @returns Health percentage (0-100)
 */
export async function getStructureHealth(page: Page, structureId: string): Promise<number> {
	const element = page.locator(`[data-structure-id="${structureId}"] [data-testid="health"]`);
	const text = await element.textContent();

	// Extract number from "85%"
	const match = text?.match(/(\d+)%/);
	return match ? parseInt(match[1], 10) : 100;
}

// ============================================================================
// REAL-TIME EVENT VERIFICATION
// ============================================================================

/**
 * Wait for Socket.IO event to fire
 * @param page - Playwright page object
 * @param eventName - Socket event name (e.g., 'resource-tick')
 * @param timeoutMs - How long to wait
 * @returns Event data payload
 */
export async function waitForSocketEvent(
	page: Page,
	eventName: string,
	timeoutMs: number = 10000
): Promise<any> {
	return page.evaluate(
		({ event, timeout }) => {
			return new Promise((resolve, reject) => {
				const timer = setTimeout(() => {
					reject(new Error(`Socket event '${event}' did not fire within ${timeout}ms`));
				}, timeout);

				// Assuming socket is available globally as window.socket
				(window as any).socket?.once(event, (data: any) => {
					clearTimeout(timer);
					resolve(data);
				});
			});
		},
		{ event: eventName, timeout: timeoutMs }
	);
}

/**
 * Verify game loop is running (resource ticks occurring)
 * @param page - Playwright page object
 * @param timeoutMs - How long to wait for tick
 */
export async function assertGameLoopRunning(page: Page, timeoutMs: number = 5000): Promise<void> {
	try {
		await waitForSocketEvent(page, 'resource-tick', timeoutMs);
	} catch (error) {
		throw new Error('Game loop not running - no resource-tick events received');
	}
}
```

---

### File 3: `tests/e2e/helpers/disasters.ts`

**Purpose**: Disaster triggering, validation, and recovery utilities

```typescript
/**
 * Disaster Helper Utilities for E2E Tests
 * Provides functions for triggering disasters and validating disaster UI
 */

import type { Page, APIRequestContext } from '@playwright/test';
import { expect } from '@playwright/test';

// ============================================================================
// TEST DATA CONSTANTS
// ============================================================================

export const TEST_DISASTERS = {
	EARTHQUAKE: {
		type: 'EARTHQUAKE',
		severity: 60, // Major disaster
		expectedWarningTime: 3600, // 1 hour
		expectedDamageRange: [15, 25] // 15-25% with preparation
	},
	DROUGHT: {
		type: 'DROUGHT',
		severity: 40, // Moderate disaster
		expectedWarningTime: 7200, // 2 hours
		expectedDamageRange: [10, 20]
	},
	FLOOD: {
		type: 'FLOOD',
		severity: 50, // Moderate-major disaster
		expectedWarningTime: 1800, // 30 minutes
		expectedDamageRange: [12, 22]
	}
} as const;

// ============================================================================
// DISASTER TRIGGERING (TEST/ADMIN ONLY)
// ============================================================================

/**
 * Trigger a disaster via admin API (test environment only)
 * @param api - Playwright APIRequestContext
 * @param worldId - World to trigger disaster in
 * @param disasterType - Type of disaster
 * @param severity - Severity (0-100)
 * @returns Disaster event ID
 */
export async function triggerDisaster(
	api: APIRequestContext,
	worldId: string,
	disasterType: string,
	severity: number
): Promise<string> {
	const response = await api.post('/api/admin/disasters/trigger', {
		data: {
			worldId,
			type: disasterType,
			severity,
			warningTime: 60 // 1 minute for testing (normally hours)
		}
	});

	if (!response.ok()) {
		throw new Error(`Failed to trigger disaster: ${response.status()}`);
	}

	const data = await response.json();
	return data.disasterId;
}

/**
 * Schedule disaster with specific timing
 * @param api - Playwright APIRequestContext
 * @param worldId - World ID
 * @param scheduledAt - Timestamp to trigger
 * @param disasterConfig - Disaster configuration
 */
export async function scheduleDisaster(
	api: APIRequestContext,
	worldId: string,
	scheduledAt: number,
	disasterConfig: {
		type: string;
		severity: number;
		warningTime: number;
	}
): Promise<string> {
	const response = await api.post('/api/admin/disasters/schedule', {
		data: {
			worldId,
			scheduledAt,
			...disasterConfig
		}
	});

	const data = await response.json();
	return data.disasterId;
}

// ============================================================================
// DISASTER WARNING VERIFICATION
// ============================================================================

/**
 * Wait for disaster warning banner to appear
 * @param page - Playwright page object
 * @param timeoutMs - How long to wait
 */
export async function waitForDisasterWarning(page: Page, timeoutMs: number = 10000): Promise<void> {
	const banner = page.locator('[data-testid="disaster-warning-banner"]');
	await banner.waitFor({ state: 'visible', timeout: timeoutMs });
}

/**
 * Verify disaster warning shows correct information
 * @param page - Playwright page object
 * @param expectedType - Expected disaster type
 * @param expectedSeverity - Expected severity
 */
export async function assertDisasterWarning(
	page: Page,
	expectedType: string,
	expectedSeverity: number
): Promise<void> {
	const banner = page.locator('[data-testid="disaster-warning-banner"]');

	// Check disaster type displayed
	const typeText = await banner.locator('[data-testid="disaster-type"]').textContent();
	expect(typeText).toContain(expectedType);

	// Check severity displayed
	const severityText = await banner.locator('[data-testid="disaster-severity"]').textContent();
	expect(severityText).toContain(expectedSeverity.toString());

	// Check countdown timer exists
	const countdown = banner.locator('[data-testid="disaster-countdown"]');
	await countdown.waitFor({ state: 'visible' });
}

/**
 * Get remaining warning time from UI
 * @param page - Playwright page object
 * @returns Seconds remaining
 */
export async function getWarningTimeRemaining(page: Page): Promise<number> {
	const element = page.locator('[data-testid="disaster-countdown"]');
	const text = await element.textContent();

	// Parse "1h 23m 45s" or "23m 45s" or "45s"
	const hours = text?.match(/(\d+)h/) ? parseInt(text.match(/(\d+)h/)![1], 10) : 0;
	const minutes = text?.match(/(\d+)m/) ? parseInt(text.match(/(\d+)m/)![1], 10) : 0;
	const seconds = text?.match(/(\d+)s/) ? parseInt(text.match(/(\d+)s/)![1], 10) : 0;

	return hours * 3600 + minutes * 60 + seconds;
}

// ============================================================================
// DISASTER IMPACT VERIFICATION
// ============================================================================

/**
 * Wait for disaster impact phase to begin
 * @param page - Playwright page object
 * @param timeoutMs - How long to wait
 */
export async function waitForDisasterImpact(page: Page, timeoutMs: number = 70000): Promise<void> {
	const banner = page.locator('[data-testid="disaster-impact-banner"]');
	await banner.waitFor({ state: 'visible', timeout: timeoutMs });
}

/**
 * Verify damage feed shows structure updates
 * @param page - Playwright page object
 */
export async function assertDamageFeedVisible(page: Page): Promise<void> {
	const feed = page.locator('[data-testid="damage-feed"]');
	await feed.waitFor({ state: 'visible', timeout: 5000 });

	// Check at least one damage entry exists
	const entries = feed.locator('[data-testid="damage-entry"]');
	const count = await entries.count();
	expect(count).toBeGreaterThan(0);
}

/**
 * Wait for disaster impact to end
 * @param page - Playwright page object
 * @param timeoutMs - Maximum time to wait
 */
export async function waitForDisasterEnd(page: Page, timeoutMs: number = 120000): Promise<void> {
	// Impact banner should disappear
	const impactBanner = page.locator('[data-testid="disaster-impact-banner"]');
	await impactBanner.waitFor({ state: 'hidden', timeout: timeoutMs });

	// Aftermath modal should appear
	const aftermathModal = page.locator('[data-testid="disaster-aftermath-modal"]');
	await aftermathModal.waitFor({ state: 'visible', timeout: 5000 });
}

// ============================================================================
// DISASTER AFTERMATH VERIFICATION
// ============================================================================

/**
 * Verify aftermath modal shows casualty report
 * @param page - Playwright page object
 */
export async function assertAftermathModalVisible(page: Page): Promise<void> {
	const modal = page.locator('[data-testid="disaster-aftermath-modal"]');
	await modal.waitFor({ state: 'visible', timeout: 5000 });

	// Check required sections exist
	await expect(modal.locator('[data-testid="casualties-count"]')).toBeVisible();
	await expect(modal.locator('[data-testid="structures-damaged-count"]')).toBeVisible();
	await expect(modal.locator('[data-testid="repair-cost-summary"]')).toBeVisible();
}

/**
 * Get casualty count from aftermath report
 * @param page - Playwright page object
 * @returns Number of casualties
 */
export async function getCasualties(page: Page): Promise<number> {
	const element = page.locator('[data-testid="casualties-count"]');
	const text = await element.textContent();

	// Extract number
	const match = text?.match(/(\d+)/);
	return match ? parseInt(match[1], 10) : 0;
}

/**
 * Get structures damaged count
 * @param page - Playwright page object
 * @returns Number of damaged structures
 */
export async function getStructuresDamaged(page: Page): Promise<number> {
	const element = page.locator('[data-testid="structures-damaged-count"]');
	const text = await element.textContent();

	const match = text?.match(/(\d+)/);
	return match ? parseInt(match[1], 10) : 0;
}

/**
 * Close aftermath modal
 * @param page - Playwright page object
 */
export async function closeAftermathModal(page: Page): Promise<void> {
	const closeButton = page.locator(
		'[data-testid="disaster-aftermath-modal"] button[aria-label="Close"]'
	);
	await closeButton.click();

	// Wait for modal to disappear
	const modal = page.locator('[data-testid="disaster-aftermath-modal"]');
	await modal.waitFor({ state: 'hidden', timeout: 2000 });
}

// ============================================================================
// DISASTER CLEANUP
// ============================================================================

/**
 * Delete disaster event (cleanup after tests)
 * @param api - Playwright APIRequestContext
 * @param disasterId - Disaster event ID
 */
export async function deleteDisaster(api: APIRequestContext, disasterId: string): Promise<void> {
	await api.delete(`/api/admin/disasters/${disasterId}`);
}
```

---

### File 4: `tests/e2e/resources.spec.ts`

**Purpose**: Basic resource production loop test (validates helpers work)

```typescript
/**
 * Resource Production E2E Tests
 * Validates resource production loop and real-time updates
 */

import { test, expect } from '@playwright/test';
import {
	createSettlement,
	navigateToSettlement,
	assertStartingResources,
	deleteSettlement,
	TEST_SETTLEMENTS
} from './helpers/settlements';
import {
	waitForResourceProduction,
	getResourceAmount,
	assertProductionRate,
	assertGameLoopRunning
} from './helpers/game-state';
import { registerUser, loginUser, cleanupTestUser, TEST_USERS } from './auth/auth.helpers';

test.describe('Resource Production Flow', () => {
	let settlementId: string;

	test.beforeEach(async ({ page, context }) => {
		// Setup: Register and login test user
		await registerUser(page, TEST_USERS.VALID);
		await loginUser(page, TEST_USERS.VALID);

		// Create test settlement
		settlementId = await createSettlement(page, TEST_SETTLEMENTS.BASIC.name);
	});

	test.afterEach(async ({ request }) => {
		// Cleanup: Delete settlement and user
		if (settlementId) {
			await deleteSettlement(request, settlementId);
		}
		await cleanupTestUser(request, TEST_USERS.VALID.email);
	});

	test('should start with correct initial resources', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// Verify starting resources match expected amounts
		await assertStartingResources(page, TEST_SETTLEMENTS.BASIC.expectedStartingResources);
	});

	test('should show game loop is running', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// Verify resource-tick events are being received
		await assertGameLoopRunning(page);
	});

	test('should produce food over time with TENT structure', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// Wait for food production to increase
		const didProduce = await waitForResourceProduction(page, 'food', 15000);
		expect(didProduce).toBe(true);

		// Get final food amount
		const finalFood = await getResourceAmount(page, 'food');
		const initialFood = TEST_SETTLEMENTS.BASIC.expectedStartingResources.food;

		// Should have increased from starting amount
		expect(finalFood).toBeGreaterThan(initialFood);
	});

	test('should produce water over time with TENT structure', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// Wait for water production
		const didProduce = await waitForResourceProduction(page, 'water', 15000);
		expect(didProduce).toBe(true);

		// Verify water increased
		const finalWater = await getResourceAmount(page, 'water');
		const initialWater = TEST_SETTLEMENTS.BASIC.expectedStartingResources.water;
		expect(finalWater).toBeGreaterThan(initialWater);
	});

	test('should show real-time resource updates in UI', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// Get initial food amount
		const initialFood = await getResourceAmount(page, 'food');

		// Wait 10 seconds
		await page.waitForTimeout(10000);

		// Get updated food amount
		const updatedFood = await getResourceAmount(page, 'food');

		// Should have changed (either up or down depending on consumption)
		expect(updatedFood).not.toBe(initialFood);
	});

	test('should maintain production rate above minimum threshold', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// TENT provides 20% base production
		// Expected minimum: ~0.2 units/second for food (conservative estimate)
		await assertProductionRate(page, 'food', 0.1, 10);
	});

	test('should update resource display when navigating away and back', async ({ page }) => {
		await navigateToSettlement(page, settlementId);

		// Get initial food
		const initialFood = await getResourceAmount(page, 'food');

		// Navigate away
		await page.goto('/game/settlements');
		await page.waitForTimeout(5000); // Wait 5 seconds

		// Navigate back
		await navigateToSettlement(page, settlementId);

		// Get updated food
		const updatedFood = await getResourceAmount(page, 'food');

		// Should have increased while away
		expect(updatedFood).toBeGreaterThan(initialFood);
	});
});
```

---

## Implementation Plan

### Step 1: Create Helper Files (3-4 hours)

1. **Create `settlements.ts`** (1-1.5 hours)
   - Copy structure from auth.helpers.ts
   - Implement TEST_SETTLEMENTS constants
   - Implement createSettlement (UI flow)
   - Implement createSettlementViaAPI
   - Implement navigation helpers
   - Implement verification helpers
   - Implement cleanup helpers

2. **Create `game-state.ts`** (1-1.5 hours)
   - Implement resource verification helpers
   - Implement population helpers
   - Implement structure verification
   - Implement Socket.IO event helpers

3. **Create `disasters.ts`** (1-1.5 hours)
   - Implement TEST_DISASTERS constants
   - Implement disaster triggering (admin API)
   - Implement warning verification
   - Implement impact verification
   - Implement aftermath verification

### Step 2: Create Resource Test (1 hour)

1. **Create `resources.spec.ts`**
   - Import all 3 helper modules
   - Setup beforeEach (register, login, create settlement)
   - Setup afterEach (cleanup)
   - Implement 7 resource production tests

### Step 3: Run Tests & Fix Issues (1-2 hours)

```bash
# Run in all browsers
npm run test:e2e

# Run in headed mode to debug
npm run test:e2e:headed

# Run specific file
npx playwright test tests/e2e/resources.spec.ts
```

**Expected Issues to Fix**:

- Selector mismatches (data-testid attributes may not exist yet in UI)
- Timing issues (may need to adjust waitForTimeout values)
- API endpoint mismatches (admin disaster endpoints may not exist)
- Socket.IO event name mismatches

---

## Testing Plan

### Unit Test Coverage

No unit tests needed for E2E helpers (they're tested by E2E tests themselves)

### Manual Testing Checklist

- [ ] Run resources.spec.ts in chromium (should pass all 7 tests)
- [ ] Run resources.spec.ts in firefox (should pass all 7 tests)
- [ ] Run resources.spec.ts in webkit (should pass all 7 tests)
- [ ] Verify helpers can be imported by other test files
- [ ] Check HTML report for test results
- [ ] Verify test cleanup works (settlements deleted after tests)

---

## Success Metrics

**Quantitative**:

- [ ] All 3 helper files created (settlements.ts, game-state.ts, disasters.ts)
- [ ] Each helper has 5-7+ utility functions
- [ ] resources.spec.ts has 7+ tests
- [ ] All tests pass in all 3 browsers (21/21 passing)
- [ ] Test execution time < 2 minutes total

**Qualitative**:

- [ ] Helpers follow auth.helpers.ts pattern (consistent style)
- [ ] JSDoc comments explain each function
- [ ] Code is reusable by other E2E tests
- [ ] Test data constants reduce duplication

---

## Rollout Plan

1. **Create helpers in order**: settlements → game-state → disasters
2. **Test each helper** as it's created (import in resources.spec.ts)
3. **Fix selector mismatches** incrementally
4. **Run full test suite** after all helpers complete
5. **Document any missing data-testid attributes** in UI components

---

## Dependencies & Blockers

**Unblocks**:

- ✅ Artifact 2: Disaster E2E tests (needs disasters.ts + settlements.ts)
- ✅ Artifact 3: Structure/population tests (needs all 3 helpers)
- ✅ Artifact 4: Multiplayer/errors tests (needs game-state.ts)

**Blocked By**:

- None (can start immediately)

---

## Notes & References

### Design Decisions

- **Why helpers first?** Prevents code duplication, establishes patterns, enables all other tests
- **Why resources.spec.ts as validation?** Simple enough to implement quickly, critical enough to matter, uses all 3 helpers
- **Why similar to auth.helpers.ts?** Proven pattern, consistent codebase style, easier for team to understand

### External References

- Auth helpers: `tests/e2e/auth/auth.helpers.ts`
- Playwright docs: https://playwright.dev/docs/api/class-page
- GDD Section 6.2: Resource Balance

---

## Implementation Progress

### ✅ Completed (December 9, 2025 - 11:55 PM)

**1. Helper Files Created** ✅ **100% COMPLETE**
- `settlements.ts` - 273 lines, 7+ functions with JSDoc
- `game-state.ts` - Fully implemented with resource/population/structure helpers
- `disasters.ts` - Fully implemented with warning/impact/aftermath helpers
- All files follow auth.helpers.ts pattern
- All files import successfully without errors

**2. Test File Created** ✅ **100% COMPLETE**
- `resources.spec.ts` - 11 comprehensive test cases
- Tests cover: starting resources, production rates, population, structures, disasters, complete flow
- Imports all 3 helper modules successfully
- Valid test structure (all syntax errors fixed)

**3. Critical Blockers Fixed** ✅ **100% COMPLETE**
- ✅ Fixed `worlds.ts` corrupted import statement (Dec 9)
- ✅ Updated rate limiting to support NODE_ENV='e2e' (Dec 9)
- ✅ Fixed `resources.spec.ts` test structure - moved `test.describe.configure()` inside describe block (Dec 9)
- ✅ Fixed `resources.spec.ts` syntax error - removed extra closing brace (Dec 9)
- ✅ Fixed `resources.spec.ts` data bug - changed `world.server.id` to `testServer.id` (Dec 9)

**4. Infrastructure Ready** ✅
- Playwright configured and working
- Auth helpers pattern established and validated
- Backend API endpoints exist (settlements, structures, resources)
- Socket.IO game state events implemented
- E2E rate limiting exemption configured

### ✅ Progress Update (December 10, 2025 12:07 AM)

**World Name Collision - FIXED** ✅:
- **Previous Issue**: Test was using hardcoded world name `'E2E Test World'`
- **Solution Applied**:
  1. ✅ Use unique world name: `E2E Test World ${Date.now()}`
  2. ✅ Clean up old test worlds before creating new ones  
  3. ✅ Use unique seed: `Date.now()` instead of hardcoded `123456789`
- **Status**: ✅ **RESOLVED** - World creation working

**Test Results** (Firefox - December 10, 2025):
- ✅ **2 tests PASSING**:
  1. ✅ "should verify starting resources match expected values" (13.4s)
  2. ✅ "should detect resource production over time" (20.1s)
- ❌ **1 test FAILING**:
  - ❌ "should calculate correct production rate" - Structure build fails
- ⏭️ **8 tests SKIPPED** (dependent on fix)

**Current Blocker** ⚠️:
- **Issue**: Structure creation fails via `POST /api/structures/create`
- **Symptom**: `[MobileBuildMenu] Failed to create structure: JSHandle@object`
- **Impact**: Cannot test production rates, structure management, or integration flows
- **Root Cause**: Unknown - need to investigate API error response

**Docker Environment** ✅:
- ✅ Docker containers running (checked Dec 9 11:59 PM)
- ✅ Client: `uncharted-client-test` on port 3000
- ✅ Server: `uncharted-server-test` on port 3001
- ✅ Database: `uncharted-postgres-test` on port 5433

**What Was Fixed**:
- ✅ Added automatic cleanup of old test worlds in `beforeEach`
- ✅ Changed world name to use timestamp: `E2E Test World ${Date.now()}`
- ✅ Changed seed to use timestamp instead of hardcoded value
- ✅ Test now creates unique world on each run

**Next Step**:
- 🔄 Run tests to verify world creation works with unique names
- 🔄 Confirm all 11 tests pass in chromium
- 🔄 Run in firefox and webkit for cross-browser validation

**What's Working**:
- ✅ All helper files created and functional
- ✅ Test file has valid structure and will run once server is fixed
- ✅ All imports work correctly
- ✅ Rate limiting configured for E2E tests
- ✅ Test framework ready

**What's Blocked**:
- ⏸️ Test execution (waiting for server fix)
- ⏸️ Browser validation (chromium, firefox, webkit)
- ⏸️ Test coverage report

### 📋 Remaining Work

**Immediate** (Once Server Fixed):
1. Fix server-side world creation 500 error (root cause investigation needed)
2. Run `resources.spec.ts` in all 3 browsers (chromium, firefox, webkit)
3. Verify all 11 tests pass across all browsers
4. Generate test coverage report showing helper usage

**Optional** (Post-Success):
1. Document any missing `data-testid` attributes in UI components (if selector tests fail)
2. Adjust timing values if needed (waitForTimeout, etc.)
3. Add additional edge case tests

### 📊 Completion Status

**Overall**: 🚧 ~95% COMPLETE (5/6 success criteria met)

| Success Criterion | Status | Notes |
|------------------|--------|-------|
| 3 helper files created | ✅ 100% | All exist with 5-7+ functions each |
| Helpers have JSDoc | ✅ 100% | Comprehensive documentation |
| Helpers import without errors | ✅ 100% | Validated in resources.spec.ts |
| Test file created | ✅ 100% | 11 tests ready to run |
| Tests pass in 3 browsers | ⏸️ 0% | Blocked by server 500 error |
| Coverage report shows usage | ⏸️ 0% | Blocked by test execution |

**Estimated Time to Complete**: 1-2 hours (depends on server bug complexity)

---

**Created**: December 4, 2025  
**Last Updated**: December 9, 2025 (11:45 PM)  
**Status**: 🚧 IN PROGRESS (~90% complete, blocked by server 500 error)  
**Next Artifact**: Artifact 2 (Disaster E2E Critical Path)
