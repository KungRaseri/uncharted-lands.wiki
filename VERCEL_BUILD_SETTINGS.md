# Vercel Build Settings Quick Reference

**Last Updated**: November 6, 2025

This is a quick reference for the exact settings needed in the Vercel Dashboard for each project.

---

## Client Project (SvelteKit Application)

### Project Settings

**Project Name**: `uncharted-lands-client` (or `uncharted-lands`)

### General Settings

| Setting | Value |
|---------|-------|
| **Root Directory** | `client` |
| **Framework Preset** | SvelteKit |
| **Node.js Version** | 22.x |

### Build & Development Settings

| Setting | Value | Source |
|---------|-------|--------|
| **Build Command** | `npm run build --workspace=client` | vercel.json |
| **Output Directory** | *(Leave empty - auto-detected)* | SvelteKit adapter |
| **Install Command** | `npm install` | vercel.json |
| **Development Command** | `npm run dev --workspace=client -- --port $PORT` | vercel.json |

### Environment Variables

| Variable | Type | Production | Preview | Development |
|----------|------|------------|---------|-------------|
| `DATABASE_URL` | Secret | ✅ | ✅ | ⚠️ |
| `AUTH_SECRET` | Secret | ✅ | ✅ | ⚠️ |
| `REDIS_URL` | Secret | ✅ | ✅ | ⚠️ |
| `SENTRY_DSN` | Secret | ✅ | ✅ | ❌ |
| `SENTRY_AUTH_TOKEN` | Secret | ✅ | ❌ | ❌ |
| `NODE_ENV` | Plain Text | `production` | `production` | `development` |

### Git Settings

| Setting | Value |
|---------|-------|
| **Production Branch** | `main` |
| **Automatic Deployments** | ✅ Enabled |
| **Deploy Previews** | ✅ `development` branch |
| **Ignore Build Step** | Custom command (in vercel.json) |

### Function Settings

| Pattern | Memory | Max Duration |
|---------|--------|--------------|
| `api/**/*.ts` | 1024 MB | 10s |

### Cron Jobs

| Path | Schedule | Description |
|------|----------|-------------|
| `/api/cron/hourlyProduction` | `0 * * * *` | Hourly resource production |
| `/api/cron/hourlyHalfHourProduction` | `0 */30 * * *` | Half-hourly production |

---

## Server Project (WebSocket Server)

### Project Settings

**Project Name**: `uncharted-lands-server`

### General Settings

| Setting | Value |
|---------|-------|
| **Root Directory** | `server` |
| **Framework Preset** | Other |
| **Node.js Version** | 18.x+ |

### Build & Development Settings

| Setting | Value | Source |
|---------|-------|--------|
| **Build Command** | `npm run build --workspace=server` | vercel.json |
| **Output Directory** | `dist` | vercel.json |
| **Install Command** | `npm install` | vercel.json |
| **Development Command** | `npm run dev --workspace=server -- --port $PORT` | vercel.json |

### Environment Variables

| Variable | Type | Production | Preview | Development |
|----------|------|------------|---------|-------------|
| `WS_PORT` | Plain Text | *(auto)* | *(auto)* | `8080` |
| `NODE_ENV` | Plain Text | `production` | `production` | `development` |

### Git Settings

| Setting | Value |
|---------|-------|
| **Production Branch** | `main` |
| **Automatic Deployments** | ✅ Enabled |
| **Deploy Previews** | ✅ `development` branch |
| **Ignore Build Step** | Custom command (in vercel.json) |

### Function Settings

| Pattern | Memory | Max Duration |
|---------|--------|--------------|
| `api/**/*.ts` | 1024 MB | 60s |

---

## Ignore Build Step Commands

Both projects use custom ignore commands to skip builds when:
1. Branch is not `main` or `development`
2. No changes detected in the workspace directory

### Client Ignore Command
```bash
bash -c 'if [ -n "$VERCEL_GIT_COMMIT_REF" ] && [ "$VERCEL_GIT_COMMIT_REF" != "main" ] && [ "$VERCEL_GIT_COMMIT_REF" != "development" ]; then exit 1; else git diff --quiet HEAD^ HEAD -- client/; fi'
```

### Server Ignore Command
```bash
bash -c 'if [ -n "$VERCEL_GIT_COMMIT_REF" ] && [ "$VERCEL_GIT_COMMIT_REF" != "main" ] && [ "$VERCEL_GIT_COMMIT_REF" != "development" ]; then exit 1; else git diff --quiet HEAD^ HEAD -- server/; fi'
```

---

## Setup Checklist

### For Each New Vercel Project

#### Step 1: Create Project
- [ ] Go to Vercel Dashboard
- [ ] Click "Add New..." > "Project"
- [ ] Import Git Repository: `KungRaseri/uncharted-lands`
- [ ] Name project appropriately

#### Step 2: Configure General Settings
- [ ] Navigate to Settings > General
- [ ] Set **Root Directory** (`client` or `server`)
- [ ] Set **Node.js Version** as specified above
- [ ] Save changes

#### Step 3: Configure Build Settings
- [ ] Navigate to Settings > General > Build & Development Settings
- [ ] Verify Framework Preset (should auto-detect from vercel.json)
- [ ] Verify Build/Install/Dev commands (should match vercel.json)
- [ ] Save if any overrides needed

#### Step 4: Add Environment Variables
- [ ] Navigate to Settings > Environment Variables
- [ ] Add each variable from the table above
- [ ] Select appropriate environments (Production/Preview/Development)
- [ ] Use "Add" or "Bulk Add" option
- [ ] Save all variables

#### Step 5: Configure Git Integration
- [ ] Navigate to Settings > Git
- [ ] Set Production Branch to `main`
- [ ] Enable "Automatic Deployments"
- [ ] Configure Preview Deployments for `development` branch
- [ ] Save changes

#### Step 6: Configure Domains (Optional)
- [ ] Navigate to Settings > Domains
- [ ] Add custom domain if applicable
- [ ] Configure DNS records as instructed
- [ ] Wait for verification

#### Step 7: Test Deployment
- [ ] Trigger a deployment (push to `main` or redeploy)
- [ ] Monitor build logs
- [ ] Verify deployment succeeds
- [ ] Test application functionality

---

## Common Configuration Issues

### Issue: Build Not Using Monorepo Commands

**Symptom**: Build fails with "workspace not found" or similar errors

**Fix**:
1. Verify Root Directory is set correctly (`client` or `server`)
2. Ensure build commands include `--workspace` flag
3. Check that root `package.json` has `workspaces` array

### Issue: SvelteKit Adapter Not Working

**Symptom**: Build fails with adapter errors

**Fix**:
1. Verify `@sveltejs/adapter-vercel` is installed in client
2. Check `svelte.config.js` uses correct adapter
3. Ensure Output Directory is NOT set (let adapter handle it)

### Issue: Environment Variables Not Available

**Symptom**: Runtime errors about missing environment variables

**Fix**:
1. Go to Settings > Environment Variables
2. Verify each variable is added
3. Check the correct environments are selected (Production/Preview)
4. Redeploy after adding variables

### Issue: Builds Triggering for Unchanged Workspaces

**Symptom**: Both projects build on every commit

**Fix**:
1. Verify `ignoreCommand` is in each `vercel.json`
2. Check Vercel build logs for ignore command output
3. Ensure Git history is available (not shallow clone)

---

## Verification Commands

Run these locally to verify configuration before pushing:

```powershell
# Check package.json structure
Get-Content package.json | Select-String -Pattern "workspaces","packageManager"

# Test client build
npm run build --workspace=client

# Test server build
npm run build --workspace=server

# Verify vercel.json files exist
Test-Path client/vercel.json
Test-Path server/vercel.json
Test-Path vercel.json

# Check for common issues
npm run check --workspace=client
```

---

## Reference Links

- **Vercel Monorepos**: https://vercel.com/docs/monorepos
- **Build Configuration**: https://vercel.com/docs/builds/configure-a-build
- **Environment Variables**: https://vercel.com/docs/environment-variables
- **SvelteKit Adapter**: https://vercel.com/docs/frameworks/sveltekit
- **Ignore Build Step**: https://vercel.com/docs/deployments/skipping-builds

---

**For detailed explanations and troubleshooting, see [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)**
