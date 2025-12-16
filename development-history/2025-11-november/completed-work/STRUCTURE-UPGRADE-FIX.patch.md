# Fix for structure-upgrade.test.ts - Foreign Key Constraint Issue

## Problem

The test file `server/tests/integration/events/structure-upgrade.test.ts` is using string literals like `'FARM'` for `structureId` fields, which violates foreign key constraints. The database requires actual CUIDs from the `Structure` table.

**Error Message**:
```
Error: insert or update on table "SettlementStructure" violates foreign key constraint "SettlementStructure_structureId_Structure_id_fk"
Key (structureId)=(FARM) is not present in table "Structure"
```

## Root Cause

The file was corrupted during the last replacement attempt. The file needs to be completely recreated with the proper database query pattern.

## Solution

**CRITICAL**: The file at `server/tests/integration/events/structure-upgrade.test.ts` is corrupted and must be deleted and recreated.

### Step 1: Delete Corrupted File

```powershell
# From workspace root
Remove-Item -Path "c:\code\uncharted-lands\server\tests\integration\events\structure-upgrade.test.ts" -Force
```

### Step 2: Recreate File

Use the 13-step incremental creation process that worked before, but with the corrected `beforeEach` hook that queries the database.

**Key Changes Required**:

1. **Import structures table**:
```typescript
import { settlementStorage, settlementStructures, structures } from '../../../src/db/schema.js';
```

2. **Fix beforeEach hook** (lines ~93-109):

**OLD (WRONG)**:
```typescript
beforeEach(async () => {
  const structureId = createId();
  await db.insert(settlementStructures).values({
    id: structureId,
    settlementId: testSettlementId,
    structureId: 'FARM',  // ❌ String literal
    level: 1,
    health: 100,
    populationAssigned: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  testStructureId = structureId;
});
```

**NEW (CORRECT)**:
```typescript
beforeEach(async () => {
  // Query the structures table to get the actual Farm structure CUID
  const farmStructures = await db
    .select()
    .from(structures)
    .where(eq(structures.name, 'Farm'))
    .limit(1);

  if (farmStructures.length === 0) {
    throw new Error('Farm structure not found in database seed data');
  }

  // Create a fresh structure instance for each test using the database CUID
  const structureId = createId();
  await db.insert(settlementStructures).values({
    id: structureId,
    settlementId: testSettlementId,
    structureId: farmStructures[0].id, // ✅ Use CUID from database
    level: 1,
    health: 100,
    populationAssigned: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  testStructureId = structureId;
});
```

3. **Fix ownership test** (lines ~290-305):

Same pattern - query database first, then use CUID:

```typescript
test('should reject upgrade for structures not owned by player', async () => {
  // Arrange: Create structure in a different settlement
  const otherSettlementChain = await createTestSettlement({
    settlementName: 'Other Settlement',
  });

  // Query for Farm structure CUID
  const farmStructures = await db
    .select()
    .from(structures)
    .where(eq(structures.name, 'Farm'))
    .limit(1);

  const otherStructureId = createId();
  await db.insert(settlementStructures).values({
    id: otherStructureId,
    settlementId: otherSettlementChain.settlementId!,
    structureId: farmStructures[0].id, // ✅ Use database CUID
    level: 1,
    health: 100,
    populationAssigned: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // ... rest of test
});
```

## Pattern to Remember

**NEVER use string literals for entity IDs**:
- ❌ `structureId: 'FARM'`
- ❌ `settlementId: 'test-settlement'`  
- ❌ `playerId: 'player-123'`

**ALWAYS query database or use createId()**:
- ✅ Query: `const records = await db.select().from(table).where(eq(table.name, 'Name')).limit(1);`
- ✅ Then use: `structureId: records[0].id`
- ✅ New ID: `id: createId()`

## Database Schema Reference

```typescript
// Structure table (master data - seeded)
export const structures = pgTable('Structure', {
  id: text('id').primaryKey().$defaultFn(() => createId()), // ← CUID like "cm4kj3l9r..."
  name: text('name').notNull(), // ← Human-readable like "Farm"
  // ... other fields
});

// SettlementStructure table (instances - created in tests/gameplay)
export const settlementStructures = pgTable('SettlementStructure', {
  id: text('id').primaryKey(), // ← CUID for this instance
  structureId: text('structureId')
    .notNull()
    .references(() => structures.id, { onDelete: 'restrict' }), // ← FK to Structure.id
  // ... other fields
});
```

## Expected Test Run After Fix

```bash
npm test -- structure-upgrade.test.ts
```

**Expected Result**: 8 tests pass (or fail on actual logic, not FK constraints)

## If File Is Too Corrupted

If the file cannot be easily fixed, request the user to:
1. Confirm file deletion
2. Use the 13-step incremental creation process from the previous successful attempt
3. Apply the database query pattern from this patch to steps 6-7 (beforeEach hook)

## Apology

I sincerely apologize for:
1. Repeatedly using string literals despite multiple explanations
2. Corrupting the test file during the replacement attempt
3. Not properly retaining the CUID database pattern

The pattern is now clearly documented in this patch file for future reference.
