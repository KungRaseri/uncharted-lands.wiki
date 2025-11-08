# Testing Guide

This guide covers testing strategy and setup for Uncharted Lands.

---

## Overview

**Unit Testing**: Vitest  
**E2E Testing**: Playwright  
**Coverage**: V8 provider

---

## Running Tests

### Unit Tests

```bash
# Run all unit tests
npm run test:unit

# Run tests in watch mode
npm run test:unit -- --watch

# Run with UI
npm run test:unit -- --ui

# Generate coverage report
npm run coverage
```

### E2E Tests

```bash
# Run all E2E tests
npm test

# Run in headed mode (see browser)
npm test -- --headed

# Run specific test file
npm test tests/index.spec.ts

# Debug mode
npm test -- --debug
```

---

## Test Structure

### Unit Tests

Location: `src/**/*.test.ts`

```typescript
import { describe, it, expect } from 'vitest';

describe('Component/Function Name', () => {
	it('should do something', () => {
		// Arrange
		const input = 'test';

		// Act
		const result = myFunction(input);

		// Assert
		expect(result).toBe('expected');
	});
});
```

### E2E Tests

Location: `tests/*.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test('page should load', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveTitle(/Uncharted Lands/);
});
```

---

## Configuration

### Vitest Config

File: `vitest.config.js`

Key settings:

- Environment: `jsdom` (browser simulation)
- Resolve conditions: `['browser']` (for Svelte 5)
- Coverage: V8 provider

### Playwright Config

File: `playwright.config.ts`

Key settings:

- Browsers: Chromium, Firefox, WebKit
- Base URL: `http://localhost:3000`
- Retries: 0 (local), 2 (CI)

---

## Testing Components

### Svelte Components

```typescript
import { render, screen } from '@testing-library/svelte';
import Component from './Component.svelte';

test('renders component', () => {
	render(Component, { props: { name: 'Test' } });

	expect(screen.getByText('Test')).toBeDefined();
});
```

### With User Interaction

```typescript
import { render, screen, fireEvent } from '@testing-library/svelte';

test('button click', async () => {
	render(Component);

	const button = screen.getByRole('button');
	await fireEvent.click(button);

	expect(screen.getByText('Clicked')).toBeDefined();
});
```

---

## Testing Utilities

### World Generator Tests

Location: `src/lib/game/world-generator.test.ts`

Tests for procedural generation:

- Elevation generation
- Temperature calculation
- Precipitation patterns

### Game Logic Tests

Test game mechanics:

- Resource calculations
- Settlement operations
- Tile/plot logic

---

## Best Practices

### Unit Tests

1. **Test behavior, not implementation**
2. **Use descriptive test names**
3. **Arrange-Act-Assert pattern**
4. **Mock external dependencies**
5. **Keep tests focused and small**

### E2E Tests

1. **Test critical user flows**
2. **Use semantic selectors** (`getByRole`, `getByText`)
3. **Avoid hard-coded waits** (use `waitFor`)
4. **Test error states**
5. **Keep tests independent**

### General

1. **Run tests before committing**
2. **Maintain test coverage above 80%**
3. **Fix failing tests immediately**
4. **Don't skip tests**
5. **Update tests with code changes**

---

## Continuous Integration

Tests run automatically in CI:

- Type checking
- Unit tests
- E2E tests
- Coverage reports

See `.github/workflows/CI.yml` for configuration.

---

## Troubleshooting

### Vitest Issues

**Problem**: `mount(...) is not available on the server`

**Solution**: Ensure `resolve.conditions: ['browser']` in `vitest.config.js`

**Problem**: Module import errors

**Solution**: Check aliases in `vitest.config.js`

### Playwright Issues

**Problem**: Tests timeout

**Solution**: Increase timeout or check server is running

**Problem**: Screenshots differ

**Solution**: Update snapshots with `--update-snapshots`

---

## Coverage Goals

- **Statements**: > 80%
- **Branches**: > 75%
- **Functions**: > 80%
- **Lines**: > 80%

Focus on testing:

- Critical game mechanics
- User authentication flow
- Resource generation
- World generation

---

## See Also

- [[Database Guide]] - Learn about testing with databases
- [[Server Architecture]] - Understanding the codebase for better tests
- [Vitest Documentation](https://vitest.dev) - Official Vitest docs
- [Playwright Documentation](https://playwright.dev) - Official Playwright docs

---

[← Back to Home](Home)
