# Uncharted Lands Documentation

Welcome to the Uncharted Lands documentation. This directory contains all project documentation organized by topic.

---

## 📚 Documentation Structure

### 🎮 Game Guides
- **[World Generation Guide](WORLD_GENERATION_GUIDE.md)** - Complete guide to the world generation system
  - How simple sliders control Open Simplex Noise parameters
  - Technical parameter explanations
  - Preset recommendations
  - Troubleshooting
- **[Resource Generation System](RESOURCE_GENERATION_SYSTEM.md)** - Resource management and generation mechanics

### 🚀 Deployment & Infrastructure
- **[Vercel Deployment Guide](VERCEL_DEPLOYMENT.md)** - Complete Vercel deployment configuration
  - Monorepo architecture
  - Build configuration
  - Environment variables
  - Troubleshooting
- **[Vercel Build Settings](VERCEL_BUILD_SETTINGS.md)** - Quick reference for Vercel Dashboard settings
  - Step-by-step setup checklist
  - Exact configuration values
  - Common issues and fixes

### 🔧 Migration Documentation
Located in `migration/` directory:

- **[Migration Complete Summary](migration/MIGRATION_COMPLETE_SUMMARY.md)** - Overview of completed migration
- **[Skeleton v4 Migration Complete](migration/SKELETON_V4_MIGRATION_COMPLETE.md)** - Core migration details
- **[Skeleton Migration Remaining](migration/SKELETON_MIGRATION_REMAINING.md)** - Outstanding tasks
- **[Skeleton v4 Theme Migration](migration/SKELETON_V4_THEME_MIGRATION.md)** - Theme system migration
- **[Layout Theme Verification](migration/LAYOUT_THEME_VERIFICATION.md)** - Configuration verification

### 🏠 Wiki
- **[Home](Home.md)** - Project wiki home page

---

## 🚀 Quick Links

### For New Developers
1. Start with the main [README.md](../README.md) in the project root
2. Review the [Vercel Deployment Guide](VERCEL_DEPLOYMENT.md) for deployment setup
3. Review the [Migration documentation](migration/) to understand current state
4. Check [World Generation Guide](WORLD_GENERATION_GUIDE.md) for game mechanics

### For Contributors
- See `.github/copilot-instructions.md` for GitHub Copilot guidelines
- Review [Vercel Build Settings](VERCEL_BUILD_SETTINGS.md) before deploying
- Review migration docs to understand technical decisions
- Follow documentation policy: all docs go in `docs/` directory

---

## 📝 Documentation Policy

All project documentation must be placed in this `docs/` directory. The only exceptions are:
- `README.md` - Project overview (root level)
- `LICENSE` - License file (root level)
- `CHANGELOG.md` - Version history if needed (root level)

Use subdirectories to organize documentation by topic:
- `docs/guides/` - User and developer guides
- `docs/migration/` - Migration documentation
- `docs/api/` - API documentation
- `docs/development/` - Development documentation

---

## 🔍 Finding Documentation

### By Topic
- **Game Mechanics**: [World Generation Guide](WORLD_GENERATION_GUIDE.md), [Resource Generation](RESOURCE_GENERATION_SYSTEM.md)
- **Deployment**: [Vercel Deployment Guide](VERCEL_DEPLOYMENT.md), [Vercel Build Settings](VERCEL_BUILD_SETTINGS.md)
- **Technical Migration**: [migration/](migration/)
- **Project Wiki**: [Home.md](Home.md)

### By Audience
- **Players**: World Generation Guide, Resource Generation
- **DevOps/Deployment**: Vercel Deployment Guide, Vercel Build Settings
- **Developers**: Migration docs, Copilot instructions
- **Contributors**: All documentation

---

Last Updated: November 6, 2025
