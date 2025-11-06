# Vercel Deployment Best Practices

**Last Updated**: November 6, 2025  
**Status**: Reference Guide

This document contains official Vercel best practices and recommendations based on their documentation for building and deploying applications, specifically for monorepo setups.

---

## Table of Contents

1. [Monorepo Best Practices](#monorepo-best-practices)
2. [Build Configuration](#build-configuration)
3. [Environment Variables](#environment-variables)
4. [Performance Optimization](#performance-optimization)
5. [Security](#security)
6. [Deployment Strategy](#deployment-strategy)

---

## Monorepo Best Practices

### Use Workspace Commands

Always use workspace-specific commands in your `vercel.json` to ensure correct project builds:

```json
{
  "buildCommand": "npm run build --workspace=client",
  "devCommand": "npm run dev --workspace=client"
}
```

### Set Root Directory

For each Vercel project in a monorepo:
1. Go to **Settings > General** in Vercel Dashboard
2. Set **Root Directory** to the workspace folder (`client` or `server`)
3. This tells Vercel which subdirectory contains the deployable project

### Implement Ignore Build Step

Use `ignoreCommand` to skip builds when no changes are detected:

```json
{
  "ignoreCommand": "bash -c 'git diff --quiet HEAD^ HEAD -- client/'"
}
```

Benefits:
- Saves build minutes
- Faster deployments
- Only builds what changed

### Package Manager Lock

Specify the package manager in root `package.json`:

```json
{
  "packageManager": "npm@10.0.0"
}
```

This ensures consistent dependency resolution across local and Vercel builds.

---

## Build Configuration

### Framework Detection

**Let Vercel auto-detect your framework** when possible:

```json
{
  "framework": "sveltekit"  // For SvelteKit
}
```

Or `null` for custom Node.js servers.

### Output Directory

- **SvelteKit**: Do NOT specify `outputDirectory` - the adapter handles it
- **Custom builds**: Specify the output directory explicitly

```json
{
  // ✅ SvelteKit - No outputDirectory
  "framework": "sveltekit"
  
  // ✅ Custom build - Specify output
  "framework": null,
  "outputDirectory": "dist"
}
```

### Node.js Version

Specify Node.js version in your framework config or package.json:

**SvelteKit** (`svelte.config.js`):
```javascript
adapter: adapter({
  runtime: 'nodejs22.x'
})
```

**Package.json**:
```json
{
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### Build Command Optimization

Keep build commands simple and delegate to package.json scripts:

```json
{
  "buildCommand": "npm run build --workspace=client"
}
```

In `package.json`:
```json
{
  "scripts": {
    "build": "vite build"  // Or your actual build process
  }
}
```

---

## Environment Variables

### Variable Types

1. **Secrets**: Sensitive data (API keys, database URLs)
   - Never commit to Git
   - Use Vercel Dashboard to add
   - Enable encryption at rest

2. **Plain Text**: Non-sensitive config (NODE_ENV, feature flags)
   - Can be in `vercel.json` or Dashboard
   - Safe for version control if needed

### Environment Scopes

Set variables for appropriate environments:

| Environment | Use Case |
|-------------|----------|
| **Production** | Live application |
| **Preview** | Pull request previews, staging |
| **Development** | Usually use local `.env` instead |

### Variable Naming

Follow conventions:
- `DATABASE_URL` - External services
- `AUTH_SECRET` - Authentication secrets
- `NEXT_PUBLIC_*` / `PUBLIC_*` - Client-exposed variables
- `NODE_ENV` - Environment identifier

### .env.example

Always maintain an `.env.example`:

```bash
# .env.example
DATABASE_URL="postgresql://..."
AUTH_SECRET="your-secret-here"
REDIS_URL="redis://..."
```

Purpose:
- Documents required variables
- Helps team members set up locally
- Template for Vercel configuration

---

## Performance Optimization

### Build Caching

Vercel automatically caches:
- `node_modules` (when package.json unchanged)
- Build artifacts (when source unchanged)

Optimize by:
- Keeping dependencies stable
- Using lockfiles (`package-lock.json`)
- Avoiding `npm ci` in `installCommand`

### Function Configuration

Configure serverless function limits:

```json
{
  "functions": {
    "api/**/*.ts": {
      "memory": 1024,        // MB
      "maxDuration": 10      // seconds
    }
  }
}
```

Recommendations:
- **API routes**: 512-1024 MB, 10s
- **Heavy processing**: 1024-3008 MB, 60s (Pro/Enterprise)
- **Database queries**: 1024 MB, 10-30s

### Edge Functions

Consider Edge Functions for:
- Authentication middleware
- Geo-based routing
- A/B testing
- Header manipulation

Benefits:
- Lower latency
- Faster cold starts
- Global distribution

---

## Security

### Environment Variables

1. **Never commit secrets** to Git
2. **Use Vercel's secret management**
3. **Rotate secrets regularly**
4. **Limit variable scope** (Production only when possible)

### Deployment Protection

Enable in Vercel Dashboard:
- **Password Protection** for preview deployments
- **Trusted IP addresses** for production
- **Vercel Authentication** for team access

### CORS Configuration

Configure CORS in your API:

```typescript
// SvelteKit hooks.server.ts
export async function handle({ event, resolve }) {
  if (event.request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  }
  
  const response = await resolve(event);
  return response;
}
```

### Rate Limiting

Implement rate limiting for API routes:
- Use Vercel's built-in rate limiting
- Or implement custom middleware
- Protect against abuse

---

## Deployment Strategy

### Branch Strategy

| Branch | Deployment | Purpose |
|--------|------------|---------|
| `main` | Production | Stable releases |
| `development` | Preview | Testing/staging |
| Feature branches | Skipped (optional) | Active development |

### Git Integration

Configure in **Settings > Git**:
- **Production Branch**: `main`
- **Automatic Deployments**: Enable
- **Deploy Previews**: `development` and PRs

### Deployment Hooks

Use deployment hooks for:
- Running database migrations
- Invalidating CDN caches
- Sending notifications
- Triggering webhooks

### Rollback Strategy

Vercel allows instant rollbacks:
1. Go to **Deployments** in Dashboard
2. Find successful previous deployment
3. Click **Promote to Production**

Best practices:
- Keep recent deployments available
- Test in preview before promoting
- Document deployment decisions

---

## Monitoring & Debugging

### Build Logs

Monitor build logs for:
- Dependency installation issues
- Build failures
- Warning messages
- Performance bottlenecks

Access: **Deployments > [Deployment] > Building**

### Runtime Logs

View function logs:
- **Real-time logs** in Dashboard
- **Log drains** for external services (Datadog, LogDNA)
- **Error tracking** (Sentry integration)

### Analytics

Enable Vercel Analytics:
- **Web Analytics** - Page views, performance
- **Speed Insights** - Core Web Vitals
- **Audience** - Geographic distribution

---

## Troubleshooting Common Issues

### Build Fails After Vercel Configuration

**Issue**: Build works locally but fails on Vercel

**Solutions**:
1. Check Node.js version matches locally and Vercel
2. Verify environment variables are set
3. Review build logs for specific errors
4. Test with same Node version locally

### Monorepo Not Detecting Changes

**Issue**: Both workspaces build on every push

**Solutions**:
1. Verify `ignoreCommand` in `vercel.json`
2. Check Root Directory is set correctly
3. Ensure Git history is available (not shallow clone)
4. Test ignore command locally

### Function Timeout Errors

**Issue**: Serverless functions timing out

**Solutions**:
1. Increase `maxDuration` in `vercel.json`
2. Optimize database queries
3. Add indexes to database
4. Consider splitting into smaller functions
5. Use Edge Functions for faster execution

### Environment Variables Not Available

**Issue**: Variables undefined at runtime

**Solutions**:
1. Verify variables are added in Dashboard
2. Check correct environment scope (Production/Preview)
3. Redeploy after adding variables
4. Use correct variable naming convention

---

## Additional Resources

### Official Documentation
- [Vercel Documentation](https://vercel.com/docs)
- [Monorepo Support](https://vercel.com/docs/monorepos)
- [Build Configuration](https://vercel.com/docs/builds/configure-a-build)
- [Environment Variables](https://vercel.com/docs/environment-variables)

### Framework-Specific
- [SvelteKit on Vercel](https://vercel.com/docs/frameworks/sveltekit)
- [Node.js on Vercel](https://vercel.com/docs/functions/runtimes/node-js)

### Community
- [Vercel Community](https://github.com/vercel/vercel/discussions)
- [Discord Server](https://vercel.com/discord)

---

## Summary Checklist

### Before Deploying

- [ ] All `vercel.json` files configured correctly
- [ ] Root Directory set in Vercel Dashboard
- [ ] Environment variables documented in `.env.example`
- [ ] Environment variables added to Vercel Dashboard
- [ ] `.gitignore` excludes `.env`, `node_modules`, `build/`, `.vercel/`
- [ ] Build succeeds locally with `npm run build:all`
- [ ] Git repository connected to Vercel projects

### After First Deployment

- [ ] Verify both projects deployed successfully
- [ ] Check environment variables are loaded
- [ ] Test application functionality
- [ ] Review build logs for warnings
- [ ] Set up custom domains (if applicable)
- [ ] Enable monitoring/analytics
- [ ] Configure deployment protection (if needed)

### Ongoing Maintenance

- [ ] Monitor build logs regularly
- [ ] Review function performance
- [ ] Update dependencies periodically
- [ ] Rotate secrets regularly
- [ ] Keep documentation updated
- [ ] Test deployments in preview first

---

**For implementation details, see [VERCEL_DEPLOYMENT.md](./VERCEL_DEPLOYMENT.md)**  
**For exact settings, see [VERCEL_BUILD_SETTINGS.md](./VERCEL_BUILD_SETTINGS.md)**
