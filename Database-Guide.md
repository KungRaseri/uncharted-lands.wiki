# Database Operations

This guide covers database management for Uncharted Lands.

---

## Overview

**Database**: PostgreSQL  
**ORM**: Drizzle ORM  
**Location**: `server/src/db/schema.ts`  
**Migrations**: `server/drizzle/`

**Important**: The client does NOT directly access the database. All database operations go through the game server's REST API or Socket.IO events.

---

## Common Operations

### Running Migrations

```bash
# From server directory
cd server

# Generate migration from schema.ts changes
npm run db:generate

# Apply schema to database (development)
npm run db:push

# View database in browser
npm run db:studio
```

### Database Access

```bash
# Open Drizzle Studio (GUI for viewing/editing data)
npm run db:studio

# Generate TypeScript types from schema
npm run db:generate

# Push schema changes to database (dev only, no migration files)
npm run db:push
```

**Note**: Drizzle migrations are located in `server/drizzle/` folder.

### Seeding

Seeding is done programmatically via the server. See `server/src/db/seed.ts` (if implemented).

---

## Schema Structure

The database schema is defined using Drizzle ORM in `server/src/db/schema.ts`.

### Core Tables

- **Account** - User authentication
- **Profile** - User profile data
- **Server** - Game server instances
- **World** - Game worlds
- **Tile** - Individual map tiles with biome and resource data
- **Plot** - Buildable land plots
- **Settlement** - Player settlements
- **SettlementStorage** - Resource storage
- **SettlementStructure** - Buildings
- **SettlementPopulation** - Population data

### Relationships

```
Account 1:1 Profile
Server 1:N World
World 1:N Tile
Tile 1:N Plot
Plot 1:1 Settlement
Settlement 1:1 SettlementStorage
Settlement 1:1 SettlementPopulation
Settlement 1:N SettlementStructure
```

For complete schema details, see `server/src/db/schema.ts`.

---

## Environment Variables

Required in `server/.env`:

```env
DATABASE_URL="postgresql://user:password@host:port/database"
```

---

## Troubleshooting

### Migration Fails

**Problem**: Migration conflicts or failed migrations

**Solution**:

```bash
# From server directory
cd server

# Check Drizzle migration status
npm run db:push --dry-run

# If schema is out of sync, regenerate migration
npm run db:generate

# Apply to database
npm run db:push
```

### Connection Issues

**Problem**: Can't connect to database

**Solutions**:

1. Verify `DATABASE_URL` in `server/.env` is correct
2. Check network/firewall rules
3. Ensure PostgreSQL is running
4. Verify credentials and database exists

### Schema Out of Sync

**Problem**: TypeScript types don't match database

**Solution**:

```bash
# From server directory
cd server

# Regenerate types from schema
npm run db:generate

# If database schema is wrong, push the correct schema
npm run db:push
```

---

## Best Practices

1. **Always backup before major migrations**
2. **Test schema changes in development first**
3. **All schema changes must be made in `server/src/db/schema.ts`**
4. **Run `db:generate` after schema changes to update types**
5. **Use Drizzle Studio to inspect data: `npm run db:studio`**
6. **Use transactions for complex operations**
7. **Index frequently queried fields**

---

## Performance Tips

### Indexes

The schema includes performance indexes on:

- Tile lookups (`worldId`, position coordinates)
- Plot relationships (`tileId`, `settlementId`)
- Settlement lookups (`playerProfileId`, `worldId`)
- Structure queries (`settlementId`)

### Query Optimization

```typescript
// ✅ Good - use Drizzle query builder with specific fields
import { db } from './db';
import { settlements, settlementStorage } from './db/schema';
import { eq } from 'drizzle-orm';

const settlement = await db
  .select({
    id: settlements.id,
    name: settlements.name,
    food: settlementStorage.food,
    water: settlementStorage.water
  })
  .from(settlements)
  .leftJoin(settlementStorage, eq(settlements.settlementStorageId, settlementStorage.id))
  .where(eq(settlements.id, settlementId))
  .limit(1);

// ❌ Bad - selecting all fields when you only need a few
const settlement = await db.select().from(settlements);
```

For more query examples, see `server/src/db/queries.ts`.

---

## See Also

- [[Testing Guide]] - Learn about testing database operations
- [[Server Architecture]] - How the server uses the database
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview) - Official Drizzle docs
- [PostgreSQL Documentation](https://www.postgresql.org/docs/) - PostgreSQL reference
- `server/src/db/README.md` - Server-side database documentation
- `server/src/db/schema.ts` - Complete schema definition

---

[← Back to Home](Home)
