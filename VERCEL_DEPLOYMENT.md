# Vercel Deployment Guide

**Last Updated**: November 6, 2025  
**Status**: Production Ready ✅

This document explains the Vercel deployment configuration for Uncharted Lands.

---

## Table of Contents

1. [Overview](#overview)
2. [Build Configuration](#build-configuration)
3. [Environment Variables](#environment-variables)
4. [Deployment Settings](#deployment-settings)
5. [Troubleshooting](#troubleshooting)

---

## Overview

Uncharted Lands is a SvelteKit application deployed on Vercel.

### Technology Stack

- **Framework**: SvelteKit 2.x with Svelte 5.x
- **Styling**: Tailwind CSS 4.x + Skeleton UI
- **Database**: Prisma + PostgreSQL
- **Build**: Vite 6.x
- **Deployment**: Vercel with @sveltejs/adapter-vercel
- **Node Version**: 22.x

---

## Build Configuration

### vercel.json

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "version": 2,
  "framework": "sveltekit",
  "crons": [...],
  "functions": {...}
}
```

**Key Settings**:
- **Framework**: `sveltekit` - Auto-detected, enables SvelteKit optimizations
- **Node.js Version**: Specified in `package.json` engines (`22.x`)
- **Build Command**: Auto-detected from `package.json` (`npm run build`)
- **Output Directory**: Managed automatically by @sveltejs/adapter-vercel

### SvelteKit Configuration

**File**: `svelte.config.js`

```javascript
import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter({
      runtime: 'nodejs22.x'
    })
  }
};

export default config;
```

### Build Command

**File**: `package.json`

```json
{
  "scripts": {
    "build": "node scripts/pre-build-migrations.js && prisma generate && vite build"
  }
}
```

The build process:
1. Runs pre-build migration checks
2. Generates Prisma client
3. Builds the SvelteKit application with Vite

---

## Environment Variables

### Required Variables

Set these in Vercel Dashboard under **Settings > Environment Variables**:

| Variable | Type | Description | Required |
|----------|------|-------------|----------|
| `DATABASE_URL` | Secret | PostgreSQL connection string | ✅ Yes |
| `AUTH_SECRET` | Secret | Authentication secret key | ✅ Yes |
| `NODE_ENV` | Plain | `production` | ✅ Yes |
| `REDIS_URL` | Secret | Redis connection string | ⚠️ If using Redis |
| `SENTRY_DSN` | Secret | Sentry error tracking DSN | 🔧 Optional |
| `SENTRY_AUTH_TOKEN` | Secret | Sentry auth token for releases | 🔧 Optional |

### Environment Scopes

Configure variables for appropriate environments:
- ✅ **Production** - Live application (always required)
- ✅ **Preview** - Pull request previews
- ⚠️ **Development** - Usually use local `.env` instead

### Local Development

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

**Never commit `.env` to Git!** The `.gitignore` file is configured to exclude it.

---

## Deployment Settings

### Vercel Dashboard Configuration

**Project Settings > General**:

| Setting | Value | Notes |
|---------|-------|-------|
| **Framework Preset** | SvelteKit | Auto-detected |
| **Build Command** | `npm run build` | Auto-detected from package.json |
| **Output Directory** | *(auto)* | Handled by adapter-vercel |
| **Install Command** | `npm install` | Default |
| **Node.js Version** | 22.x | From package.json engines |

### Git Integration

**Settings > Git**:

| Setting | Value |
|---------|-------|
| **Production Branch** | `main` |
| **Automatic Deployments** | ✅ Enabled |
| **Deploy Previews** | ✅ All branches |

### Function Configuration

Serverless function settings in `vercel.json`:

```json
{
  "functions": {
    "api/**/*.ts": {
      "memory": 1024,
      "maxDuration": 10
    }
  }
}
```

- **Memory**: 1024 MB (suitable for database queries)
- **Max Duration**: 10 seconds (free/hobby tier limit)

### Cron Jobs

Automated scheduled tasks:

```json
{
  "crons": [
    {
      "path": "/api/cron/hourlyProduction",
      "schedule": "0 * * * *"
    },
    {
      "path": "/api/cron/hourlyHalfHourProduction",
      "schedule": "0 */30 * * *"
    }
  ]
}
```

---

## Troubleshooting

### Build Failures

#### Issue: "Module not found"

**Cause**: Dependencies not installed correctly.

**Solution**:
1. Verify `package.json` engines match Vercel's Node.js version
2. Check that all dependencies are listed in `package.json`
3. Clear Vercel build cache and redeploy

#### Issue: "Prisma migration failed"

**Cause**: Database migrations not applied or incorrect `DATABASE_URL`.

**Solution**:
1. Ensure `DATABASE_URL` is set in Vercel environment variables
2. Check database connection from Vercel logs
3. Verify `pre-build-migrations.js` script runs correctly

#### Issue: "Build command failed"

**Cause**: Build script errors.

**Solution**:
1. Test build locally: `npm run build`
2. Check build logs in Vercel Dashboard
3. Verify all environment variables are set

### Runtime Errors

#### Issue: Environment variables undefined

**Cause**: Variables not accessible at runtime.

**Solution**:
1. Verify variables are added in Vercel Dashboard
2. Check correct environment scope (Production/Preview)
3. Redeploy after adding variables
4. Use correct variable naming (no `VITE_` prefix needed for server-side)

#### Issue: Database connection errors

**Cause**: Invalid `DATABASE_URL` or database not accessible.

**Solution**:
1. Verify `DATABASE_URL` format
2. Check database allows connections from Vercel IPs
3. Test connection locally with same credentials

### Performance Issues

#### Issue: Slow cold starts

**Cause**: Large bundle size or heavy dependencies.

**Solution**:
1. Reduce bundle size with code splitting
2. Optimize imports (use specific imports, not barrel exports)
3. Review and remove unused dependencies
4. Consider upgrading Vercel plan for better cold start performance

---

## Best Practices

### 1. Environment Variables

- ✅ Use Vercel's secret storage for sensitive values
- ✅ Never commit secrets to Git
- ✅ Maintain `.env.example` for documentation
- ✅ Use environment-specific values (dev/staging/prod)

### 2. Build Optimization

- ✅ Keep dependencies minimal
- ✅ Use code splitting for large apps
- ✅ Enable source maps for debugging
- ✅ Test builds locally before pushing

### 3. Database Migrations

- ✅ Always use `prisma migrate deploy` for production
- ✅ Test migrations in preview deployments first
- ✅ Keep database schema in sync with Prisma schema
- ✅ Monitor migration script logs

### 4. Monitoring

- ✅ Enable Vercel Analytics for performance insights
- ✅ Set up error tracking (Sentry)
- ✅ Monitor function execution times
- ✅ Review deployment logs regularly

---

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [SvelteKit on Vercel](https://vercel.com/docs/frameworks/sveltekit)
- [Environment Variables](https://vercel.com/docs/environment-variables)
- [Serverless Functions](https://vercel.com/docs/functions)

---

## Summary

Your Uncharted Lands application is configured for Vercel deployment with:

- ✅ SvelteKit framework with Vercel adapter
- ✅ Node.js 22.x runtime
- ✅ Automated Prisma migrations
- ✅ Serverless API routes
- ✅ Scheduled cron jobs
- ✅ Environment variable management

For deployment issues, consult the [Troubleshooting](#troubleshooting) section above.
