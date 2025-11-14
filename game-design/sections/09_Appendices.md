# 9. Appendices

> **Navigation**: [<- Previous: Future Roadmap](08_FutureRoadmap.md) | [Table of Contents](../GDD-Table-of-Contents.md)  
> **Part of**: [Complete Game Design Document](../GAME_DESIGN_DOCUMENT.md)  
> **Last Updated**: November 13, 2025

---

### A. Balance Formulas

**Production Formula**:
```
Production = BaseRate × Quality × BiomeEfficiency × StructureLevel × TickCount
```

**Happiness Formula**:
```
Happiness = 0.35×ResourceSufficiency + 0.25×HousingQuality + 0.20×Morale + 0.15×Defense + 0.05×Other
```

**Growth Formula**:
```
GrowthRate = BaseGrowth × (Happiness/100) × (1 - Current/Capacity)
```

### B. Configuration Files

**Game Config Location**: `server/src/config/game-config.ts`

**Client Config Location**: `client/src/lib/config.ts`

### C. Contributing

See individual README files:
- `server/README.md` - Server architecture
- `client/README.md` - Client setup
- `PRE_COMMIT_HOOKS.md` - Development workflow

### D. Version History

- **v1.0.0** (Nov 13, 2025): Initial GDD creation
- **v0.9.0** (Nov 13, 2025): Population system implemented
- **v0.8.0** (Oct 2025): Game loop and real-time systems
- **v0.7.0** (Sep 2025): Structure building
- **v0.6.0** (Aug 2025): World generation

---

**Document Maintained By**: Development Team  
**Review Frequency**: Monthly or after major feature additions  
**Next Review**: December 2025

---

## See Also

- **[Content & Balance](06_ContentBalance.md)** - Full balance tables and formulas
- **[Technical Architecture](05_TechnicalArchitecture.md)** - Configuration file locations
- **[Future Roadmap](08_FutureRoadmap.md)** - Version history and planned features
- **[GDD Implementation Tracker](../GDD_IMPLEMENTATION_TRACKER.md)** - Contributing guidelines

---

**Navigation**: [<- Previous: Future Roadmap](08_FutureRoadmap.md) | [Table of Contents](../GDD-Table-of-Contents.md)
