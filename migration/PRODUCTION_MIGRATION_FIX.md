# Production Migration Fix Guide

## Problem
The production database has a failed migration `20231007173937_settlement_work_v3` that doesn't exist in our current codebase. This is blocking new deployments.

## Solution

### Step 1: Mark the Failed Migration as Rolled Back

Run this command with your **production** database connection:

```powershell
# Make sure you're using the production DATABASE_URL
npx prisma migrate resolve --rolled-back 20231007173937_settlement_work_v3
```

This tells Prisma to mark the failed migration as rolled back, allowing new migrations to proceed.

### Step 2: Verify Migration Status

After marking it as rolled back, verify the status:

```powershell
npx prisma migrate status
```

### Step 3: Deploy Current Migrations

Now deploy the migrations we have:

```powershell
npx prisma migrate deploy
```

## Alternative: Reset the Database (⚠️ DESTRUCTIVE)

If the production database doesn't have important data, you can reset it:

```powershell
# ⚠️ WARNING: This will delete ALL data
npx prisma migrate reset --force
```

## Important Notes

1. **Backup First**: Always backup production data before making migration changes
2. **Connection String**: Make sure you're connected to the correct database
3. **Environment**: Verify your `.env` file has the production `DATABASE_URL`
4. **Test in Staging**: If you have a staging environment, test there first

## Commands Reference

```powershell
# Check migration status
npx prisma migrate status

# Mark migration as rolled back
npx prisma migrate resolve --rolled-back <migration-name>

# Mark migration as applied (if it actually succeeded)
npx prisma migrate resolve --applied <migration-name>

# Deploy pending migrations
npx prisma migrate deploy

# View migration history
npx prisma migrate status
```

## Common Errors

### Error: P3009 (migrate found failed migrations)
**Solution**: Use `migrate resolve --rolled-back` as described above

### Error: P3014 (Prisma Migrate could not create the shadow database)
**Solution**: Ensure your database user has CREATE DATABASE permissions

### Error: P3005 (database schema is not empty)
**Solution**: Use `migrate resolve` to fix the migration history, don't use `migrate dev` in production

## Post-Fix Verification

After fixing the migration, verify:

1. ✅ `npx prisma migrate status` shows no errors
2. ✅ All tables exist: `Settlement`, `SettlementStorage`, `SettlementStructure`, `StructureRequirements`, `StructureModifier`
3. ✅ Run `npx prisma db pull` to verify schema matches
4. ✅ Test the application to ensure it works

## Prevention

To prevent this issue in the future:

1. **Never run `prisma migrate dev` in production** - only use `migrate deploy`
2. **Keep migrations in version control** - commit all migration files
3. **Test migrations in staging first** - before applying to production
4. **Document manual fixes** - if you had to manually fix the database
5. **Use CI/CD** - automate migration deployment to avoid human error
