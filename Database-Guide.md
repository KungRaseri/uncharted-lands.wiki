# Database Operations

This guide covers database management for Uncharted Lands.

---

## Overview

**Database**: PostgreSQL  
**ORM**: Prisma  
**Location**: `prisma/schema.prisma`

---

## Common Operations

### Running Migrations

```bash
# Development - create and apply migrations
npx prisma migrate dev --name description_of_change

# Production - apply existing migrations
npx prisma migrate deploy

# Check migration status
npx prisma migrate status
```

### Database Access

```bash
# Open Prisma Studio (GUI)
npx prisma studio

# Generate Prisma Client (after schema changes)
npx prisma generate

# Pull schema from database
npx prisma db pull

# Push schema to database (dev only)
npx prisma db push
```

### Seeding

```bash
# Run seed script
npm run seed
```

---

## Schema Structure

### Core Models

- **Account** - User authentication
- **Profile** - User profile data
- **Server** - Game server instances
- **World** - Game worlds
- **Region** - World regions (10x10 tiles)
- **Tile** - Individual map tiles
- **Biome** - Terrain biomes
- **Plot** - Buildable land plots
- **Settlement** - Player settlements
- **SettlementStorage** - Resource storage
- **SettlementStructure** - Buildings

### Relationships

```
Account 1:1 Profile
Server 1:N World
World 1:N Region
Region 1:N Tile
Tile 1:N Plot
Tile N:1 Biome
Plot 1:1 Settlement
Settlement 1:1 SettlementStorage
Settlement 1:N SettlementStructure
```

---

## Environment Variables

Required in `.env`:

```env
DATABASE_URL="postgresql://user:password@host:port/database"
```

---

## Troubleshooting

### Migration Fails

**Problem**: Migration conflicts or failed migrations

**Solution**:
```bash
# Check status
npx prisma migrate status

# Resolve failed migration
npx prisma migrate resolve --rolled-back MIGRATION_NAME

# OR mark as applied if it actually succeeded
npx prisma migrate resolve --applied MIGRATION_NAME
```

### Connection Issues

**Problem**: Can't connect to database

**Solutions**:
1. Verify `DATABASE_URL` is correct
2. Check network/firewall rules
3. Ensure database is running
4. Verify credentials

### Schema Out of Sync

**Problem**: Prisma Client doesn't match database

**Solution**:
```bash
# Regenerate Prisma Client
npx prisma generate

# Pull latest schema from database
npx prisma db pull
```

---

## Best Practices

1. **Always backup before major migrations**
2. **Test migrations in development first**
3. **Use `migrate deploy` in production, never `migrate dev`**
4. **Commit all migration files to version control**
5. **Use transactions for data migrations**
6. **Index frequently queried fields**

---

## Performance Tips

### Indexes

The schema includes performance indexes on:
- Region coordinates (`xCoord`, `yCoord`)
- Tile relationships (`regionId`, `biomeId`)
- Plot relationships (`tileId`)
- Settlement lookups (`playerProfileId`, `plotId`)

### Query Optimization

```typescript
// ✅ Good - select only needed fields
const world = await db.world.findUnique({
  where: { id },
  select: {
    id: true,
    name: true,
    regions: {
      select: { id: true, name: true }
    }
  }
})

// ❌ Bad - loads everything
const world = await db.world.findUnique({
  where: { id },
  include: { regions: true }
})
```

---

## See Also

- [[Testing Guide]] - Learn about testing database operations
- [[Server Architecture]] - How the server uses the database
- [Prisma Documentation](https://www.prisma.io/docs) - Official Prisma docs

---

[← Back to Home](Home)
