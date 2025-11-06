# Vercel Deployment Configuration Guide

**Last Updated**: November 6, 2025  
**Status**: Production Ready ✅

This document explains the Vercel deployment configuration for the Uncharted Lands monorepo, including build settings, environment variables, and deployment best practices.

---

## Table of Contents

1. [Overview](#overview)
2. [Monorepo Architecture](#monorepo-architecture)
3. [Build Configuration](#build-configuration)
4. [Deployment Settings](#deployment-settings)
5. [Environment Variables](#environment-variables)
6. [Troubleshooting](#troubleshooting)
7. [Vercel Dashboard Configuration](#vercel-dashboard-configuration)

---

## Overview

Uncharted Lands uses a **monorepo architecture** with two separate Vercel projects:

- **Client**: SvelteKit application (`client/` directory)
- **Server**: WebSocket server (`server/` directory)

Each project deploys independently to Vercel, but both share the same Git repository.

---

## Monorepo Architecture

### Repository Structure

```
uncharted-lands/
├── client/           # SvelteKit application
│   ├── vercel.json  # Client deployment config
│   └── package.json
├── server/           # WebSocket server
│   ├── vercel.json  # Server deployment config
│   └── package.json
├── vercel.json       # Root config (minimal)
└── package.json      # Workspace config
```

### How Vercel Handles the Monorepo

1. **Automatic Detection**: Vercel automatically detects the monorepo structure
2. **Independent Builds**: Each project has its own build configuration
3. **Build Skipping**: Vercel skips builds when no changes are detected in that workspace
4. **Shared Dependencies**: npm workspaces handle shared dependencies

---

## Build Configuration

### Client (`client/vercel.json`)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "version": 2,
  "framework": "sveltekit",
  "buildCommand": "npm run build --workspace=client",
  "devCommand": "npm run dev --workspace=client -- --port $PORT",
  "installCommand": "npm install",
  "ignoreCommand": "bash -c 'if [ -n \"$VERCEL_GIT_COMMIT_REF\" ] && [ \"$VERCEL_GIT_COMMIT_REF\" != \"main\" ] && [ \"$VERCEL_GIT_COMMIT_REF\" != \"development\" ]; then exit 1; else git diff --quiet HEAD^ HEAD -- client/; fi'",
  "crons": [...],
  "functions": {...}
}
```

**Key Settings**:
- **Framework**: `sveltekit` - Enables automatic SvelteKit optimizations
- **Build Command**: Uses workspace-specific npm command
- **Ignore Command**: Skips build if no changes in `client/` directory (except main/development branches)
- **No outputDirectory**: SvelteKit adapter handles this automatically

### Server (`server/vercel.json`)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "version": 2,
  "framework": null,
  "buildCommand": "npm run build --workspace=server",
  "devCommand": "npm run dev --workspace=server -- --port $PORT",
  "installCommand": "npm install",
  "outputDirectory": "dist",
  "ignoreCommand": "bash -c 'if [ -n \"$VERCEL_GIT_COMMIT_REF\" ] && [ \"$VERCEL_GIT_COMMIT_REF\" != \"main\" ] && [ \"$VERCEL_GIT_COMMIT_REF\" != \"development\" ]; then exit 1; else git diff --quiet HEAD^ HEAD -- server/; fi'",
  "functions": {...}
}
```

**Key Settings**:
- **Framework**: `null` - Custom Node.js server
- **Output Directory**: `dist` - TypeScript compilation output
- **Ignore Command**: Skips build if no changes in `server/` directory

### Root (`vercel.json`)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "version": 2
}
```

**Purpose**: Minimal configuration; Vercel auto-detects monorepo structure.

---

## Deployment Settings

### Build & Development Settings

The following settings are configured in `vercel.json` files but can also be set in the Vercel Dashboard under **Settings > General > Build & Development Settings**.

#### Client Project Settings

| Setting | Value | Notes |
|---------|-------|-------|
| **Framework Preset** | SvelteKit | Auto-detected |
| **Build Command** | `npm run build --workspace=client` | Monorepo-aware |
| **Output Directory** | *(auto)* | Handled by adapter |
| **Install Command** | `npm install` | Installs all workspaces |
| **Development Command** | `npm run dev --workspace=client -- --port $PORT` | For dev deployments |
| **Node.js Version** | 22.x | Set in `svelte.config.js` |

#### Server Project Settings

| Setting | Value | Notes |
|---------|-------|-------|
| **Framework Preset** | Other | Custom Node.js |
| **Build Command** | `npm run build --workspace=server` | Monorepo-aware |
| **Output Directory** | `dist` | TypeScript output |
| **Install Command** | `npm install` | Installs all workspaces |
| **Development Command** | `npm run dev --workspace=server -- --port $PORT` | For dev deployments |
| **Node.js Version** | 18.x+ | Set in `package.json` engines |

### Root Directory Setting

⚠️ **IMPORTANT**: In the Vercel Dashboard, you MUST set the **Root Directory** for each project:

- **Client Project**: Set to `client`
- **Server Project**: Set to `server`

This tells Vercel which subdirectory contains the project to deploy.

**How to Set**:
1. Go to Vercel Dashboard
2. Select the project (Client or Server)
3. Go to **Settings > General**
4. Scroll to **Root Directory**
5. Click **Edit** and enter `client` or `server`
6. Save changes

### Ignore Build Step

The `ignoreCommand` in each `vercel.json` optimizes deployments by:

1. **Skipping Feature Branches**: Builds are skipped for branches other than `main` and `development`
2. **Detecting Changes**: Only builds if changes are detected in the respective workspace directory
3. **Saving Build Minutes**: Prevents unnecessary builds

**How It Works**:
```bash
# If not main/development branch, skip
if [ -n "$VERCEL_GIT_COMMIT_REF" ] && 
   [ "$VERCEL_GIT_COMMIT_REF" != "main" ] && 
   [ "$VERCEL_GIT_COMMIT_REF" != "development" ]; then
  exit 1  # Skip build
else
  # Check if changes in workspace directory
  git diff --quiet HEAD^ HEAD -- client/  # or server/
fi
```

---

## Environment Variables

### Client Environment Variables

Set these in Vercel Dashboard under **Settings > Environment Variables**:

| Variable | Type | Description | Required |
|----------|------|-------------|----------|
| `DATABASE_URL` | Secret | PostgreSQL connection string | ✅ Yes |
| `AUTH_SECRET` | Secret | Authentication secret key | ✅ Yes |
| `REDIS_URL` | Secret | Redis connection string | ⚠️ If using Redis |
| `SENTRY_DSN` | Secret | Sentry error tracking DSN | 🔧 Optional |
| `SENTRY_AUTH_TOKEN` | Secret | Sentry auth token for releases | 🔧 Optional |
| `NODE_ENV` | Plain | `production` | ✅ Yes |

### Server Environment Variables

| Variable | Type | Description | Required |
|----------|------|-------------|----------|
| `WS_PORT` | Plain | WebSocket port (Vercel assigns) | 🔧 Optional |
| `NODE_ENV` | Plain | `production` | ✅ Yes |

### Environment Scope

Set environment variables for:
- ✅ **Production** - Always
- ✅ **Preview** - For preview deployments
- ⚠️ **Development** - Usually not needed (use local `.env`)

---

## Troubleshooting

### Build Failures

#### Issue: "Module not found"

**Cause**: Dependencies not installed correctly.

**Solution**:
1. Check `package.json` engines match Vercel's Node.js version
2. Verify `installCommand` is `npm install` (not `npm ci`)
3. Ensure `node_modules` is not in Git (check `.gitignore`)

#### Issue: "Build command failed"

**Cause**: Build script errors.

**Solution**:
1. Test build locally: `npm run build:all`
2. Check build logs in Vercel Dashboard
3. Verify environment variables are set correctly

#### Issue: "Prisma migration failed"

**Cause**: Database migrations not run or incorrect `DATABASE_URL`.

**Solution**:
1. Ensure `DATABASE_URL` is set in environment variables
2. Check `client/package.json` build script runs `prisma migrate deploy`
3. Verify database connection from Vercel logs

### Deployment Not Triggered

#### Issue: "Push doesn't trigger deployment"

**Cause**: Ignore build step is skipping builds.

**Solution**:
1. Check if changes were made in the workspace directory
2. Verify branch is `main` or `development`
3. Test with a change in the respective workspace
4. Check Vercel Dashboard > Deployments for skipped builds

### Monorepo Issues

#### Issue: "Wrong workspace deployed"

**Cause**: Root Directory not set correctly.

**Solution**:
1. Go to Vercel Dashboard > Settings > General
2. Set **Root Directory** to `client` or `server`
3. Redeploy

#### Issue: "Both projects building unnecessarily"

**Cause**: Ignore command not working.

**Solution**:
1. Verify `ignoreCommand` in `vercel.json`
2. Check Vercel build logs for ignore command output
3. Test with isolated changes in one workspace

---

## Vercel Dashboard Configuration

### Required Steps After Linking Projects

For **each** Vercel project (Client and Server):

1. **Link Repository**
   - Go to Vercel Dashboard
   - Create new project or import existing
   - Select Git repository: `KungRaseri/uncharted-lands`

2. **Configure Root Directory**
   - Settings > General > Root Directory
   - Client: Enter `client`
   - Server: Enter `server`
   - Save

3. **Set Environment Variables**
   - Settings > Environment Variables
   - Add all required variables (see [Environment Variables](#environment-variables))
   - Select appropriate scopes (Production, Preview)

4. **Configure Build Settings** (Optional)
   - Settings > General > Build & Development Settings
   - Usually auto-detected from `vercel.json`
   - Override if needed

5. **Set Up Domains**
   - Settings > Domains
   - Add custom domain (if applicable)
   - Configure DNS

6. **Configure Git Integration**
   - Settings > Git
   - Set production branch to `main`
   - Enable automatic deployments for `development` (preview)

### Project Names

Recommended naming:
- **Client**: `uncharted-lands-client` or `uncharted-lands`
- **Server**: `uncharted-lands-server`

### Deployment Branches

| Branch | Client | Server | Notes |
|--------|--------|--------|-------|
| `main` | ✅ Production | ✅ Production | Stable releases |
| `development` | ✅ Preview | ✅ Preview | Testing/staging |
| Feature branches | ⏭️ Skipped | ⏭️ Skipped | Uses ignore command |

---

## Best Practices

### 1. Use Workspace Commands

Always use `--workspace` flag in build commands:
```bash
npm run build --workspace=client
npm run dev --workspace=server
```

### 2. Keep Root Config Minimal

The root `vercel.json` should remain minimal. Let Vercel auto-detect the monorepo.

### 3. Set Root Directory

Always set the **Root Directory** in Vercel Dashboard for each project.

### 4. Use Ignore Commands

Implement ignore commands to save build minutes and speed up deployments.

### 5. Environment Variable Management

- Use Vercel's secret storage for sensitive values
- Never commit secrets to Git
- Use `.env.example` for documentation

### 6. Monitor Build Logs

Regularly check Vercel build logs to:
- Verify ignore commands are working
- Catch build issues early
- Optimize build times

### 7. Test Locally First

Always test builds locally before pushing:
```powershell
# Test client build
npm run build:client

# Test server build
npm run build:server

# Test all
npm run build:all
```

---

## Additional Resources

- [Vercel Monorepo Documentation](https://vercel.com/docs/monorepos)
- [Vercel Build Configuration](https://vercel.com/docs/builds/configure-a-build)
- [SvelteKit on Vercel](https://vercel.com/docs/frameworks/sveltekit)
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables)
- [Vercel Ignored Build Step](https://vercel.com/docs/deployments/skipping-builds)

---

## Summary Checklist

### Repository Configuration ✅

- [x] Root `vercel.json` with minimal config
- [x] Client `vercel.json` with SvelteKit config
- [x] Server `vercel.json` with Node.js config
- [x] Build commands use `--workspace` flag
- [x] Ignore commands implemented
- [x] Root `package.json` has `packageManager` field
- [x] Root `package.json` has `workspaces` array

### Vercel Dashboard Configuration (Do This!)

For **Client Project**:
- [ ] Set Root Directory to `client`
- [ ] Add all environment variables
- [ ] Configure custom domain (if applicable)
- [ ] Set production branch to `main`
- [ ] Enable preview deployments for `development`

For **Server Project**:
- [ ] Set Root Directory to `server`
- [ ] Add all environment variables
- [ ] Configure custom domain (if applicable)
- [ ] Set production branch to `main`
- [ ] Enable preview deployments for `development`

---

**Need Help?** Check the [Troubleshooting](#troubleshooting) section or refer to Vercel's official documentation.
