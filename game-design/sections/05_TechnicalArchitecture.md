# 5. Technical Architecture

> **Navigation**: [<- Previous: Detailed Features](04_DetailedFeatureSpecifications.md) | [Table of Contents](../GDD-Table-of-Contents.md) | [Next: Content & Balance ->](06_ContentBalance.md)  
> **Part of**: [Complete Game Design Document](../GAME_DESIGN_DOCUMENT.md)  
> **Last Updated**: November 13, 2025

---

## System Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                       │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │  SvelteKit Application (Vercel)                                           │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐  │  │
│  │  │  Admin UI           │  │  Game UI            │  │  Real-time State │  │  │
│  │  │  - REST API calls   │  │  - Socket.IO Client │  │  - Svelte Runes  │  │  │
│  │  │  - CRUD operations  │  │  - Game rendering   │  │  - $state        │  │  │
│  │  │  - Form actions     │  │  - Disaster alerts  │  │  - $derived      │  │  │
│  │  └─────────────────────┘  └─────────────────────┘  └──────────────────┘  │  │
│  │  - SSR + Client-side Routing                                              │  │
│  │  - Skeleton UI + Tailwind CSS                                             │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
                 ↕ HTTP (REST)                    ↕ WebSocket (Socket.IO)
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              SERVER LAYER                                       │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │  Node.js Server (Railway/Render)                                          │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐  │  │
│  │  │  Express REST API   │  │  Socket.IO Server   │  │  Game Loop (60Hz)│  │  │
│  │  │  - Admin endpoints  │  │  - Room management  │  │  ┌────────────┐  │  │  │
│  │  │  - CRUD operations  │  │  - Real-time events │  │  │ Resources  │  │  │  │
│  │  │  - Session auth     │  │  - Broadcasting     │  │  │ (60Hz)     │  │  │  │
│  │  └─────────────────────┘  └─────────────────────┘  │  ├────────────┤  │  │  │
│  │                                                     │  │ Disasters  │  │  │  │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  │  │ (10Hz)     │  │  │  │
│  │  │  Disaster Manager   │  │  Construction Queue │  │  ├────────────┤  │  │  │
│  │  │  - Event scheduling │  │  - Time-based build │  │  │ Population │  │  │  │
│  │  │  - Warning system   │  │  - Queue management │  │  │ (10 min)   │  │  │  │
│  │  │  - Damage calc      │  │  - Progress updates │  │  └────────────┘  │  │  │
│  │  └─────────────────────┘  └─────────────────────┘  └──────────────────┘  │  │
│  │  - TypeScript, Drizzle ORM, Custom Logger                                 │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
                            ↕ Database Queries (Drizzle ORM)
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE LAYER                                        │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL 17.5 (Railway/Render)                                         │  │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────┐   │  │
│  │  │  Core Tables    │  │  Game State     │  │  Disaster & Events      │   │  │
│  │  │  - Account      │  │  - Settlement   │  │  - DisasterEvent        │   │  │
│  │  │  - Profile      │  │  - Structure    │  │  - ConstructionQueue    │   │  │
│  │  │  - World        │  │  - Population   │  │  - DisasterHistory      │   │  │
│  │  │  - Server       │  │  - Storage      │  │  - PlayerReputation     │   │  │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────────────┘   │  │
│  │  - Migrations, Indexes, Constraints                                       │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend**:
- **Framework**: SvelteKit 2.x
- **Language**: TypeScript
- **UI Library**: Skeleton UI v4.2.2 (migrating)
- **Styling**: Tailwind CSS v4
- **Real-time**: Socket.IO Client
- **State Management**: Svelte 5 Runes ($state, $derived)
- **Testing**: Vitest, Playwright
- **Deployment**: Vercel

**Backend**:
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 17.5
- **ORM**: Drizzle ORM
- **Real-time**: Socket.IO Server
- **Authentication**: Session-based (httpOnly cookies)
- **Logging**: Custom logger with Sentry integration
- **Testing**: Vitest
- **Deployment**: Railway/Render

**Infrastructure**:
- **Version Control**: Git + GitHub
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry (errors), custom analytics
- **Database Hosting**: Railway/Render PostgreSQL

### Database Schema Overview

**Core Tables** *(Implemented)*:
```sql
-- Authentication & Accounts
Account (id, email, passwordHash, userAuthToken, role)
Profile (id, username, picture, accountId)

-- Game World
Server (id, name, hostname, port, status)
World (id, name, serverId, seed, size, status, templateType)
Tile (id, worldId, x, y, tileType, biome, resources, quality, specialResource)

-- Player Progress
ProfileServerData (profileId, serverId, joinedAt)
Settlement (id, playerProfileId, worldId, plotId, name, resilience)
SettlementStorage (id, settlementId, food, water, wood, stone, ore, capacity)
SettlementPopulation (id, settlementId, currentPopulation, happiness, lastGrowthTick)

-- Structures & Buildings
Plot (id, tileId, settlementId, claimedAt)
SettlementStructure (id, settlementId, plotId, category, type, level, health, staffed)
StructureRequirements (id, area, solar, wind, food, water, wood, stone, ore)
StructureModifier (id, structureId, name, description, value)
```

**Disaster & Events Tables** *(Planned)*:
```sql
-- Disaster System
DisasterEvent (
  id TEXT PRIMARY KEY,
  worldId TEXT REFERENCES World(id),
  type TEXT, -- 'EARTHQUAKE', 'FLOOD', 'DROUGHT', etc.
  severity INTEGER, -- 0-100
  affectedRegion TEXT, -- For regional disasters
  affectedBiomes TEXT[], -- JSON array
  status TEXT, -- 'SCHEDULED', 'WARNING', 'IMPACT', 'AFTERMATH', 'RESOLVED'
  scheduledAt TIMESTAMP,
  warningIssuedAt TIMESTAMP,
  impactStartedAt TIMESTAMP,
  impactEndedAt TIMESTAMP,
  warningTime INTEGER, -- seconds
  impactDuration INTEGER, -- seconds
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);

DisasterHistory (
  id TEXT PRIMARY KEY,
  settlementId TEXT REFERENCES Settlement(id),
  disasterId TEXT REFERENCES DisasterEvent(id),
  casualties INTEGER,
  structuresDamaged INTEGER,
  structuresDestroyed INTEGER,
  resourcesLost JSONB, -- { food: 100, water: 50, ... }
  resilienceGained INTEGER,
  timestamp TIMESTAMP
);

-- Construction System
ConstructionQueue (
  id TEXT PRIMARY KEY,
  settlementId TEXT REFERENCES Settlement(id),
  structureType TEXT,
  startedAt TIMESTAMP,
  completesAt TIMESTAMP,
  resourcesCost JSONB, -- { wood: 100, stone: 50, ... }
  status TEXT, -- 'QUEUED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'
  position INTEGER, -- Queue position (0-2 = active, 3+ = queued)
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

**Multiplayer Tables** *(Planned)*:
```sql
-- Trading System
TradeOffer (
  id TEXT PRIMARY KEY,
  fromPlayerId TEXT REFERENCES Profile(id),
  toPlayerId TEXT REFERENCES Profile(id),
  offering JSONB, -- { food: 100, wood: 50, ... }
  requesting JSONB,
  status TEXT, -- 'PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED'
  createdAt TIMESTAMP,
  expiresAt TIMESTAMP
);

-- Reputation System
PlayerReputation (
  id TEXT PRIMARY KEY,
  playerId TEXT REFERENCES Profile(id),
  worldId TEXT REFERENCES World(id),
  helpfulness INTEGER, -- 0-100
  reliability INTEGER,
  leadership INTEGER,
  innovation INTEGER,
  generosity INTEGER,
  responsiveness INTEGER,
  sustainability INTEGER,
  exploration INTEGER,
  mentorship INTEGER,
  resilience INTEGER,
  cooperation INTEGER,
  stewardship INTEGER,
  consistency INTEGER,
  versatility INTEGER,
  overall INTEGER, -- Weighted average
  resourcesGifted INTEGER,
  disastersHelped INTEGER,
  projectsCompleted INTEGER,
  playersRescued INTEGER,
  npcQuestsCompleted INTEGER,
  updatedAt TIMESTAMP
);

-- Guild System
Guild (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE,
  worldId TEXT REFERENCES World(id),
  leaderId TEXT REFERENCES Profile(id),
  maxMembers INTEGER DEFAULT 50,
  storagePolicy TEXT, -- 'CONTRIBUTION_BASED', 'OFFICER_APPROVAL', etc.
  guildReputation INTEGER,
  createdAt TIMESTAMP
);

GuildMember (
  id TEXT PRIMARY KEY,
  guildId TEXT REFERENCES Guild(id),
  playerId TEXT REFERENCES Profile(id),
  role TEXT, -- 'LEADER', 'OFFICER', 'MEMBER'
  joinedAt TIMESTAMP
);

-- Alliance System
Alliance (
  id TEXT PRIMARY KEY,
  name TEXT,
  type TEXT, -- 'PERSONAL', 'GUILD', 'DISASTER_RESPONSE'
  createdAt TIMESTAMP,
  expiresAt TIMESTAMP -- NULL for permanent
);

AllianceMember (
  id TEXT PRIMARY KEY,
  allianceId TEXT REFERENCES Alliance(id),
  playerId TEXT REFERENCES Profile(id),
  guildId TEXT REFERENCES Guild(id), -- NULL if personal
  joinedAt TIMESTAMP
);

-- NPC Settlement System
NPCSettlement (
  id TEXT PRIMARY KEY,
  name TEXT,
  worldId TEXT REFERENCES World(id),
  tileId TEXT REFERENCES Tile(id),
  settlementType TEXT, -- 'FARMING_VILLAGE', 'MINING_TOWN', etc.
  population INTEGER,
  resources JSONB,
  specialization TEXT,
  uniqueTech TEXT, -- Technology ID they can teach
  createdAt TIMESTAMP
);

NPCRelationship (
  id TEXT PRIMARY KEY,
  playerId TEXT REFERENCES Profile(id),
  npcSettlementId TEXT REFERENCES NPCSettlement(id),
  relationshipLevel INTEGER, -- 0-100
  completedQuests INTEGER,
  lastInteraction TIMESTAMP
);

-- Research/Technology System
Technology (
  id TEXT PRIMARY KEY,
  name TEXT,
  description TEXT,
  cost JSONB, -- { wood: 500, ore: 200, ... }
  prerequisites TEXT[], -- Array of technology IDs
  unlocks TEXT[], -- Array of structure types or features
  researchTime INTEGER, -- seconds
  createdAt TIMESTAMP
);

ResearchProgress (
  id TEXT PRIMARY KEY,
  playerId TEXT REFERENCES Profile(id),
  technologyId TEXT REFERENCES Technology(id),
  progress INTEGER, -- 0-100 percentage
  startedAt TIMESTAMP,
  completedAt TIMESTAMP
);
```

**Performance Indexes** *(Critical)*:
```sql
-- Existing Indexes
CREATE INDEX idx_settlement_player ON Settlement(playerProfileId);
CREATE INDEX idx_settlement_world ON Settlement(worldId);
CREATE INDEX idx_tile_world ON Tile(worldId);
CREATE INDEX idx_tile_position ON Tile(worldId, x, y);
CREATE INDEX idx_structure_settlement ON SettlementStructure(settlementId);

-- Disaster System Indexes
CREATE INDEX idx_disaster_world ON DisasterEvent(worldId);
CREATE INDEX idx_disaster_status ON DisasterEvent(status);
CREATE INDEX idx_disaster_scheduled ON DisasterEvent(scheduledAt) WHERE status = 'SCHEDULED';
CREATE INDEX idx_disaster_active ON DisasterEvent(worldId, status) WHERE status IN ('WARNING', 'IMPACT', 'AFTERMATH');
CREATE INDEX idx_disaster_history_settlement ON DisasterHistory(settlementId);

-- Construction System Indexes
CREATE INDEX idx_construction_settlement ON ConstructionQueue(settlementId);
CREATE INDEX idx_construction_status ON ConstructionQueue(status);
CREATE INDEX idx_construction_active ON ConstructionQueue(settlementId, status) WHERE status = 'IN_PROGRESS';

-- Multiplayer Indexes
CREATE INDEX idx_trade_from ON TradeOffer(fromPlayerId);
CREATE INDEX idx_trade_to ON TradeOffer(toPlayerId);
CREATE INDEX idx_trade_status ON TradeOffer(status);
CREATE INDEX idx_reputation_player_world ON PlayerReputation(playerId, worldId);
CREATE INDEX idx_guild_world ON Guild(worldId);
CREATE INDEX idx_guild_member_player ON GuildMember(playerId);
CREATE INDEX idx_npc_relationship_player ON NPCRelationship(playerId);
CREATE INDEX idx_research_player ON ResearchProgress(playerId);
```

### API Structure

**REST API** (`/api/*`):
```
/auth
  POST /register    - Create account
  POST /login       - Authenticate
  POST /logout      - End session

/players
  GET  /:id         - Get player info
  PUT  /:id         - Update player
  DELETE /:id       - Delete player (admin)

/worlds
  GET  /            - List worlds
  POST /            - Create world (admin)
  GET  /:id         - Get world details
  POST /:id/generate - Start world generation

/settlements
  GET  /            - List player's settlements
  POST /            - Create settlement
  GET  /:id         - Get settlement details
  PUT  /:id         - Update settlement

/structures
  GET  /:id         - Get structure details
  POST /create      - Build structure
  POST /:id/upgrade - Upgrade structure
  DELETE /:id       - Demolish structure
  POST /:id/repair  - Repair damaged structure (planned)

/plots
  GET  /:id         - Get plot details
  POST /claim       - Claim plot for settlement

/disasters (planned)
  GET  /world/:worldId/active    - Get active disasters
  GET  /world/:worldId/history   - Get disaster history
  POST /settlement/:id/prepare   - Activate disaster preparations

/construction (planned)
  GET  /settlement/:id/queue     - Get construction queue
  POST /settlement/:id/build     - Add to construction queue
  POST /queue/:id/cancel         - Cancel queued construction
  POST /queue/:id/reorder        - Change queue priority

/guilds (planned)
  GET  /world/:worldId           - List guilds in world
  POST /                         - Create guild
  GET  /:id                      - Get guild details
  POST /:id/join                 - Join guild
  POST /:id/leave                - Leave guild
  POST /:id/invite               - Invite player
  POST /:id/kick                 - Kick member (officer+)

/alliances (planned)
  GET  /player/:playerId         - Get player's alliances
  POST /                         - Create alliance
  POST /:id/join                 - Join alliance
  POST /:id/leave                - Leave alliance

/npc (planned)
  GET  /world/:worldId           - List NPC settlements
  GET  /:id                      - Get NPC details
  GET  /:id/quests               - Available quests
  POST /:id/quest/:questId/start - Start quest
  POST /:id/quest/:questId/complete - Complete quest

/trade (planned)
  GET  /player/:playerId/offers  - Get trade offers
  POST /                         - Create trade offer
  POST /:id/accept               - Accept offer
  POST /:id/reject               - Reject offer
  POST /:id/cancel               - Cancel own offer

/research (planned)
  GET  /player/:playerId/available - Available technologies
  GET  /player/:playerId/progress  - Research in progress
  POST /start                      - Start researching
  POST /:id/complete               - Complete research
```

**Socket.IO Events** (see [Section 6.2 Event System](#62-event-system-implemented--planned-expansions))

### Communication Patterns

#### Admin Operations (client → server REST API):
```typescript
// User management
GET/PUT/DELETE /api/players/:id

// World/server management
/api/worlds, /api/servers

// Uses SvelteKit form actions + server-side fetch
// Session cookie authentication
```

#### Game Operations (client ↔ server Socket.IO):
```typescript
// Real-time resource updates
'resource-tick' (server → client, every second)

// Player actions
'collect-resources', 'build-structure' (client → server)

// World state synchronization
'game-state', 'state-update' (server → client)

// Room-based broadcasting (players in same world)
```

### Data Flow Examples

#### Example 1: Building a Structure
```
1. Client UI: User clicks "Build Farm" button
2. SvelteKit Action: Form submission triggers buildStructure action
3. REST API Call: Server-side fetch to POST /api/structures/create
4. Server Validation: Express endpoint validates resources, updates DB
5. Database Update: New SettlementStructure + ConstructionQueue record
6. Socket.IO Broadcast: Server emits 'construction-started' to world
7. Client Update: Socket listener updates local state, re-renders UI
```

#### Example 2: Disaster Warning → Impact → Recovery
```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: WARNING (2-4 hours before impact)                 │
├─────────────────────────────────────────────────────────────┤
│ 1. Disaster Scheduler: Hourly probability check OR         │
│    scheduled event reaches warning threshold                │
│                                                             │
│ 2. Server: DisasterEvent.status = 'WARNING'                │
│    INSERT INTO DisasterEvent (...)                         │
│                                                             │
│ 3. Socket.IO Broadcast: 'disaster-warning' → all players   │
│    in affected region                                       │
│    - disaster type, severity, time remaining               │
│    - recommended actions                                    │
│                                                             │
│ 4. Client UI: Display warning banner, countdown timer      │
│    Enable emergency actions:                               │
│    - Activate shelters                                      │
│    - Rush construction                                      │
│    - Request ally aid                                       │
│                                                             │
│ 5. Player Actions (optional):                              │
│    Socket.IO 'activate-shelter' → Server                   │
│    Server: Update settlement state, start resource consume │
│    Socket.IO 'shelter-activated' → Client (confirmation)   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: IMPACT (5 min - 2 hours)                          │
├─────────────────────────────────────────────────────────────┤
│ 1. Timer Reaches Zero:                                     │
│    DisasterEvent.status = 'IMPACT'                         │
│    DisasterEvent.impactStartedAt = NOW()                   │
│                                                             │
│ 2. Socket.IO Broadcast: 'disaster-impact-start' → world    │
│                                                             │
│ 3. Client UI: Show impact animation, disable some actions  │
│    Still allow: send aid, redistribute resources           │
│                                                             │
│ 4. Game Loop (10Hz, every 10 minutes):                     │
│    For each affected settlement:                           │
│      a. Calculate preparedness (shelters, warnings, etc.)  │
│      b. Apply damage formula:                              │
│         damage = (Severity - Preparedness) ± 20%           │
│      c. Update structure health progressively              │
│      d. Calculate casualties (unsheltered population)      │
│      e. UPDATE SettlementStructure SET health = ...        │
│      f. UPDATE Settlement SET population = ...             │
│      g. Socket.IO 'structure-damaged' → affected players   │
│      h. Socket.IO 'casualties-report' → affected players   │
│                                                             │
│ 5. Every 10 Minutes During Impact:                         │
│    Socket.IO 'disaster-damage-update' → world              │
│    - progress percentage                                    │
│    - cumulative damage stats                               │
│                                                             │
│ 6. Impact Phase Ends:                                      │
│    DisasterEvent.status = 'AFTERMATH'                      │
│    DisasterEvent.impactEndedAt = NOW()                     │
│    INSERT INTO DisasterHistory (...)                       │
│    Socket.IO 'disaster-impact-end' → world                 │
│    - final casualty count                                   │
│    - structures damaged/destroyed                           │
│    - resources lost                                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: AFTERMATH (24 hours - 30 days)                    │
├─────────────────────────────────────────────────────────────┤
│ 1. Immediate (First 48 Hours):                             │
│    - Emergency repair discount active (50% cheaper)        │
│    - Elevated emigration chance (every 10 min checks)      │
│    - Happiness penalty applied (-10 to -50)                │
│    - Socket.IO 'disaster-aftermath' → affected players     │
│                                                             │
│ 2. Every Hour During Aftermath:                            │
│    - Process happiness recovery (+5/day with Relief Center)│
│    - UPDATE SettlementPopulation SET happiness = ...       │
│    - Socket.IO 'population-growth' → affected players      │
│                                                             │
│ 3. After 24 Hours:                                         │
│    - NPC settlements offer assistance quests               │
│    - Socket.IO 'npc-offer-assistance' → affected players   │
│                                                             │
│ 4. After 30 Days:                                          │
│    - DisasterEvent.status = 'RESOLVED'                     │
│    - Grant resilience bonus (+5)                           │
│    - UPDATE Settlement SET resilience = resilience + 5     │
│    - Check achievements (disaster survival milestones)     │
│    - Socket.IO 'disaster-resolved' → affected players      │
└─────────────────────────────────────────────────────────────┘
```

#### Example 3: Emergency Aid Between Allies
```
1. Disaster Impact Active: Settlement A being damaged
2. Settlement B (ally): Player clicks "Send Emergency Aid"
3. Client → Socket.IO: 'send-emergency-aid' event
   { fromSettlementId, toSettlementId, resources }
4. Server Validation:
   - Check alliance exists (Alliance Pavilion required)
   - Check resources available in Settlement B
   - Deduct resources from Settlement B storage
5. Server → Database: 
   UPDATE SettlementStorage (Settlement B) - deduct
   UPDATE SettlementStorage (Settlement A) + add
6. Socket.IO Broadcast:
   'emergency-aid-sent' → Settlement B
   'emergency-aid-received' → Settlement A
7. Reputation Update:
   UPDATE PlayerReputation (Settlement B owner)
   SET helpfulness += 10
8. Client UI Updates:
   Settlement A: Show "Aid received from [Player B]" notification
   Settlement B: Show "Aid sent successfully" confirmation
```

### Architecture Decisions & Rationale

#### Decision 1: 60Hz Resources, 10Hz Disasters
**Choice**: Different processing frequencies for different systems

**Rationale**:
- Resources change constantly (every tick) and need smooth updates
- Disasters are slower events (minutes/hours) with less frequent calculations
- Processing disasters at 60Hz would waste CPU on unchanged state
- 10Hz (every 6 ticks) provides responsive updates without performance cost

**Trade-offs**:
- Slightly more complex game loop logic
- Need to track tick counts for different intervals
- **Benefit**: Can handle 100+ settlements with active disasters without lag

#### Decision 2: Hybrid Disaster Scheduling
**Choice**: Random probability checks + pre-scheduled world events

**Rationale**:
- **Regional disasters (random)**: Creates unpredictability, emergent gameplay
- **World-scale disasters (scheduled)**: Allows for dramatic build-up, coordination
- Probability checks every hour prevent constant disaster spam
- Pre-scheduling enables long warning periods (7 days for Megaquake)

**Trade-offs**:
- Two systems to maintain and balance
- **Benefit**: Regional disasters feel organic, world events feel epic

#### Decision 3: Gradual Damage (Every 10 Minutes)
**Choice**: Apply damage progressively during impact, not instantly

**Rationale**:
- Creates tension and drama (players watch buildings deteriorate)
- Allows mid-disaster reactions (send aid, redistribute resources)
- More realistic (disasters don't instantly destroy everything)
- Reduces perception of "nothing I can do" helplessness

**Trade-offs**:
- More UI updates needed
- State management complexity (partial damage)
- **Benefit**: Engaging gameplay, opportunities for heroic rescues

#### Decision 4: Cooperative PvE Focus
**Choice**: No warfare, no PvP combat, pure cooperative disaster survival

**Rationale**:
- Differentiate from other strategy games (most have PvP)
- Encourage positive community interactions
- Reduce toxicity and griefing
- Disasters provide challenge without player conflict
- Guilds/alliances are cooperative, not competitive

**Trade-offs**:
- Lose some competitive players
- Need strong PvE content to maintain engagement
- **Benefit**: Welcoming community, unique gameplay loop, accessible to casual players

#### Decision 5: Server Authority
**Choice**: All game logic on server, client is "dumb display"

**Rationale**:
- Prevent cheating (client can't manipulate resources)
- Single source of truth (server state is always correct)
- Easier to maintain consistency across players
- WebSocket broadcasting ensures synchronized state

**Trade-offs**:
- Network latency can affect perceived responsiveness
- Server load higher than client-side prediction
- **Benefit**: Cheat-proof, perfectly synchronized multiplayer

#### Decision 6: Time-Based Construction
**Choice**: Buildings take real-world time to complete (minutes to days)

**Rationale**:
- Creates strategic planning (prepare for disasters in advance)
- Pacing mechanism (can't spam structures)
- Persistent progression (check back to see completion)
- Emergency construction (2x speed) adds meaningful choice

**Trade-offs**:
- New players may feel slow progression
- Requires queue management UI
- **Benefit**: Strategic depth, encourages return visits

#### Decision 7: Active vs Passive Upkeep
**Choice**: Hybrid model - Active for disaster/research, Passive for guild/specialization

**Rationale**:
- **Active (disaster structures)**: Players control costs by toggling on/off
- **Passive (guild/specialization)**: Committed choice, can't cheese by disabling
- Disaster structures optional (toggle when needed)
- Specialization structures permanent (commitment matters)

**Trade-offs**:
- More complex resource consumption logic
- **Benefit**: Flexibility for disaster prep, commitment for long-term choices

---

## See Also

- **[<- Previous: Detailed Features](04_DetailedFeatureSpecifications.md)** - Feature implementations
- **[Next: Content & Balance ->](06_ContentBalance.md)** - All balance values
- **[Core Systems](03_CoreGameSystems.md)** - Game mechanics this implements
- **[Server README](../../../server/README.md)** - Detailed server documentation

---

**Navigation**: [<- Previous: Detailed Features](04_DetailedFeatureSpecifications.md) | [Table of Contents](../GDD-Table-of-Contents.md) | [Next: Content & Balance ->](06_ContentBalance.md)
