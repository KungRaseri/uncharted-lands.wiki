# Feature Specification: Multiplayer & Social Features

> **Status**: 📋 Planned  
> **Priority**: 📅 Medium (Phase 4)  
> **Owner**: TBD  
> **Sprint**: Phase 4 - Cooperative Multiplayer  
> **Estimated Effort**: 80-120 hours

---

## Overview

### Problem Statement

Players need ways to interact, cooperate, and build social connections beyond basic trading. The game's cooperative PvE focus requires robust social systems for guilds, alliances, and communication.

**Current State** (from audit):

- Socket.IO rooms working (players in same world)
- World instances functional
- Player profiles exist
- Database schema has placeholders

**GDD Specification** (Section 3.7 Multiplayer Features):

> "Guild system, alliance system, NPC settlements, trade, reputation tracking, leaderboards, achievements - all cooperative, no PvP warfare."

### Success Criteria

- [ ] Players can discover other active players in their world
- [ ] Real-time chat system (world, whisper, guild, alliance)
- [ ] Guild creation, management, and cooperative projects
- [ ] Alliance system (personal + disaster response)
- [ ] Player-to-player trading with escrow
- [ ] Friend list with online status indicators
- [ ] Leaderboards (world-specific + server-wide)
- [ ] Achievement system with cosmetic rewards
- [ ] Reputation tracking (14 factors from GDD)

### Dependencies

- ✅ Socket.IO infrastructure (complete)
- ✅ Player authentication (complete)
- ✅ Settlement system (complete)
- 🚧 Disaster system (85% complete)
- 📋 NPC settlements (planned - separate artifact)

---

## User Stories

### Story 1: Player Discovery & Communication

**As a player**, I want to **see other players in my world and chat with them** so that **I can coordinate and form alliances**.

**Acceptance Criteria**:

- Given I am logged into a world
- When I open the player list
- Then I see:
  - All players in this world (sorted by online status)
  - Online/offline indicators
  - Settlement locations (if visible)
  - Last active timestamp
  - Reputation score
- And I can:
  - Send whisper (private message)
  - Send world chat (public message)
  - View player profile
  - Add to friends
  - Send alliance request

**UI Mockup** (Player List):

```text
┌─────────────────────────────────────────────────────────────┐
│ Players in World: Coastal Realm              [Search]  [✕] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Online (12):                                                │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ 🟢 PlayerA (You)         Settlement: Coastal Haven     ││
│ │    Reputation: 2,450     Last seen: Now                ││
│ │    [Profile] [Friends (5)] [Guild: The Resilient]     ││
│ ├─────────────────────────────────────────────────────────┤│
│ │ 🟢 PlayerB               Settlement: Mountain Forge    ││
│ │    Reputation: 1,820     Last seen: Now                ││
│ │    [Whisper] [Profile] [Add Friend] [Request Alliance]││
│ ├─────────────────────────────────────────────────────────┤│
│ │ 🟢 PlayerC               Settlement: Forest Sanctuary  ││
│ │    Reputation: 3,100     Last seen: 2 minutes ago      ││
│ │    🤝 Allied             Guild: The Resilient          ││
│ │    [Whisper] [Profile] [Send Aid]                     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ Offline (8):                                                │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ ⚫ PlayerD               Settlement: Desert Outpost     ││
│ │    Reputation: 950       Last seen: 4 hours ago        ││
│ │    [Profile] [Add Friend]                              ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ [World Chat] [Guild Chat] [Whispers (2)]                   │
└─────────────────────────────────────────────────────────────┘
```

**Chat Interface**:

```text
┌─────────────────────────────────────────────────────────────┐
│ Chat                                          [⚙️] [—] [✕] │
├─────────────────────────────────────────────────────────────┤
│ [World] [Guild] [Whispers (2)] [Alliance]                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ [14:23] PlayerB: Earthquake incoming in 30 minutes!        │
│ [14:24] PlayerC: Thanks for warning! Activating shelters   │
│ [14:25] You: Need aid? I have extra food/water             │
│ [14:26] PlayerB: Yes please! 500 food would help           │
│ [14:27] System: You sent 500 food to PlayerB               │
│ [14:27] PlayerB: Thank you! 🙏                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ [Type message...] [📎 Attach] [Send]                        │
└─────────────────────────────────────────────────────────────┘
```

---

### Story 2: Guild System

**As a player**, I want to **create or join a guild** so that **I can work on cooperative projects with a dedicated group**.

**Acceptance Criteria**:

- Given I have a Town Hall
- When I want to create a guild
- Then I can:
  - Set guild name (unique per world)
  - Set guild emblem (from 20+ options)
  - Set guild colors
  - Invite up to 50 members (expandable to 100)
- And guild members can:
  - Contribute to shared storage
  - Access guild chat
  - View guild projects
  - Participate in cooperative builds
  - See guild member list with roles

**Guild Dashboard**:

```text
┌─────────────────────────────────────────────────────────────┐
│ 🏰 [EMBLEM] The Resilient                       [Settings] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Guild Info:                                                 │
│ ├─ Leader: PlayerA                                          │
│ ├─ Officers: PlayerB, PlayerC, PlayerD (3)                 │
│ ├─ Members: 42 / 50                                         │
│ ├─ Online: 15 members                                       │
│ └─ Reputation: 2,850 (Tier 3 - Elite)                      │
│                                                             │
│ Guild Structures:                                           │
│ ├─ Headquarters: Coastal Plains (Settlement A)             │
│ ├─ Outposts: 12 (distributed across world)                 │
│ ├─ Workshop: Active (bonus +20% project speed)             │
│ └─ Monument: In progress (24 days, 65% complete)           │
│                                                             │
│ Shared Storage (Contribution-Based Access):                 │
│ ├─ Food: 25,400 / 50,000                                   │
│ ├─ Water: 18,200 / 50,000                                  │
│ ├─ Wood: 32,100 / 50,000                                   │
│ ├─ Stone: 28,900 / 50,000                                  │
│ └─ Ore: 12,300 / 50,000                                    │
│                                                             │
│ Your Contribution: 3,450 resources (Withdraw limit: 5,175) │
│                                                             │
│ Active Projects (2):                                        │
│ ├─ Guild Monument [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░] 65% (24 days left) │
│ └─ Cooperative Research: Advanced Shelter Tech 80%         │
│                                                             │
│ [Guild Chat] [Contribute] [Withdraw] [View Projects]        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Guild Creation Flow**:

```text
Step 1: Create Guild
┌──────────────────────────────┐
│ Create Guild            [✕] │
├──────────────────────────────┤
│                              │
│ Guild Name:                  │
│ [The Resilient_______]       │
│ ✓ Available                  │
│                              │
│ Guild Emblem:                │
│ [🏰] [🛡️] [⚔️] [🌟] [🔥]    │
│ [Selected: 🏰]               │
│                              │
│ Primary Color:               │
│ [Blue ▼]                     │
│                              │
│ Secondary Color:             │
│ [Gold ▼]                     │
│                              │
│ Cost: 1000 Wood, 1000 Stone  │
│                              │
│ [Create Guild]               │
└──────────────────────────────┘

Step 2: Place Guild Headquarters
[Shows map with placement UI]

Step 3: Invite Members
┌──────────────────────────────┐
│ Invite Members          [✕] │
├──────────────────────────────┤
│                              │
│ Search Players:              │
│ [PlayerB_____________]       │
│                              │
│ Results:                     │
│ ┌──────────────────────────┐│
│ │ PlayerB                  ││
│ │ Reputation: 1,820        ││
│ │ Last seen: Online        ││
│ │ [Invite to Guild]        ││
│ └──────────────────────────┘│
│                              │
│ Pending Invitations (2):     │
│ • PlayerC (sent 5 min ago)   │
│ • PlayerD (sent 10 min ago)  │
│                              │
│ [Done]                       │
└──────────────────────────────┘
```

---

### Story 3: Alliance System

**As a player**, I want to **form alliances with other players** so that **we can help each other during disasters**.

**Acceptance Criteria**:

- Given I have an Alliance Pavilion structure
- When I want to form an alliance
- Then I can:
  - Send alliance request to any player
  - Form up to 3 permanent personal alliances (base)
  - Form up to 5 alliances with Alliance Pavilion upgrades
  - Auto-join disaster response alliances (temporary)
- And alliance benefits include:
  - 10% trade discount
  - Shared disaster warnings
  - Emergency resource transfers (instant, no transport time)
  - Shared map visibility (optional)
  - Alliance chat channel

**Alliance Panel**:

```text
┌─────────────────────────────────────────────────────────────┐
│ 🤝 Alliances & Cooperation                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Active Alliances (3/5):                                     │
│ ├─ PlayerB (Allied) - Last active: 2h ago                  │
│ │  └─ [Send Aid] [View Settlements] [End Alliance]         │
│ ├─ PlayerC (Trusted) - Currently Online                    │
│ │  └─ [Send Aid] [View Settlements] [End Alliance]         │
│ └─ GuildName (Guild Alliance) - 15 members online          │
│    └─ [Guild Chat] [View Members] [Leave Guild]            │
│                                                             │
│ Recent Activity:                                            │
│ ├─ PlayerB sent you 500 food, 1000 water (2h ago)          │
│ ├─ You sent PlayerC 200 wood (5h ago)                      │
│ └─ GuildName completed "Fortress of Ages" project          │
│                                                             │
│ Alliance Pavilion Bonus:                                    │
│ ✓ 10% trade discount with allies                           │
│ ✓ Shared disaster warnings                                 │
│ ✓ Emergency resource transfers                             │
│                                                             │
│ [Form New Alliance] [View Requests (2)]                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Disaster Response Alliance** (Temporary):

```text
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ DISASTER RESPONSE ALLIANCE                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Earthquake Alert: Coastal Plains Region                    │
│ Impact in: 2 hours                                          │
│                                                             │
│ Affected Players (8):                                       │
│ • You (Coastal Haven)                                       │
│ • PlayerB (Beach Settlement)                                │
│ • PlayerE (Harbor Town)                                     │
│ ... (5 more)                                                │
│                                                             │
│ Alliance Status:                                            │
│ Joined: 5/8 players                                         │
│ Resource Pool: 2,400 food, 1,200 water                     │
│                                                             │
│ Coordinated Response:                                       │
│ ✓ Shared disaster warnings active                          │
│ ✓ Emergency resource transfers enabled                     │
│ ✓ Temporary alliance chat available                        │
│                                                             │
│ [Join Alliance] [Contribute Resources] [View Plan]          │
│                                                             │
│ Note: Alliance dissolves 24 hours after disaster ends      │
└─────────────────────────────────────────────────────────────┘
```

---

### Story 4: Player Trading

**As a player**, I want to **trade resources with other players** so that **I can balance my economy and help others**.

**Acceptance Criteria**:

- Given I have a Marketplace structure
- When I want to trade with another player
- Then I can:
  - Create trade offer (offering X, requesting Y)
  - Set expiration time (1 hour to 7 days)
  - See pending offers (incoming and outgoing)
  - Accept/reject/counter offers
  - Resources are escrowed (locked) during negotiation
- And trade features include:
  - Fair trade suggestions (prevent exploitation)
  - Trade history log
  - Reputation impact (completed trades +5 rep)
  - Guild market (better rates for guild members)

**Trade Interface**:

```text
┌─────────────────────────────────────────────────────────────┐
│ 💱 Trading                                     [Market] [✕] │
├─────────────────────────────────────────────────────────────┤
│ [Create Offer] [Incoming (3)] [Outgoing (1)] [History]     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Incoming Trade Offers:                                      │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ From: PlayerB                      Expires: 2h 15m      ││
│ │                                                         ││
│ │ Offering:           ⇄           Requesting:            ││
│ │ 500 Wood                        300 Food                ││
│ │ 200 Stone                       200 Water               ││
│ │                                                         ││
│ │ Fair Trade Score: 85/100 ✓ Balanced                    ││
│ │ Market Value: ~480 vs ~520 (within 20%)                ││
│ │                                                         ││
│ │ [Accept] [Reject] [Counter-Offer] [View Details]       ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ From: PlayerC                      Expires: 4h 32m      ││
│ │                                                         ││
│ │ Offering:           ⇄           Requesting:            ││
│ │ 1000 Food                       50 Ore                  ││
│ │                                                         ││
│ │ Fair Trade Score: 45/100 ⚠️ Unfair (you lose value)   ││
│ │ Market Value: ~1000 vs ~500 (50% difference)           ││
│ │                                                         ││
│ │ [Accept] [Reject] [Counter-Offer] [View Details]       ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Create Trade Offer**:

```text
┌─────────────────────────────────────────────────────────────┐
│ Create Trade Offer                                     [✕] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Trade with:                                                 │
│ [PlayerB_____________________________] [Search]             │
│                                                             │
│ I'm Offering:                                               │
│ Food:  [500__] (Available: 1,234)                           │
│ Water: [0____] (Available: 890)                             │
│ Wood:  [200__] (Available: 2,100)                           │
│ Stone: [0____] (Available: 450)                             │
│ Ore:   [0____] (Available: 89)                              │
│                                                             │
│ I'm Requesting:                                             │
│ Food:  [0____]                                              │
│ Water: [300__]                                              │
│ Wood:  [0____]                                              │
│ Stone: [0____]                                              │
│ Ore:   [50___]                                              │
│                                                             │
│ Fair Trade Analysis:                                        │
│ Your offer: ~700 market value                               │
│ Request:    ~550 market value                               │
│ Score: 75/100 ✓ Slightly favors you                        │
│                                                             │
│ Expiration:                                                 │
│ [24 hours ▼]                                                │
│                                                             │
│ [Send Offer] [Cancel]                                       │
└─────────────────────────────────────────────────────────────┘
```

---

### Story 5: Leaderboards & Achievements

**As a player**, I want to **see leaderboards and unlock achievements** so that **I can track my progress and compare with others**.

**Acceptance Criteria**:

- Given I have played the game
- When I open leaderboards
- Then I see:
  - World-specific leaderboards (this world only)
  - Server-wide leaderboards (all worlds)
  - Multiple categories (resources, population, disasters survived, etc.)
  - My rank with comparison to top players
- And achievements include:
  - 50+ achievements across categories
  - Cosmetic rewards (titles, badges, settlement themes)
  - No gameplay advantages (purely prestige)

**Leaderboards Interface**:

```text
┌─────────────────────────────────────────────────────────────┐
│ 🏆 Leaderboards                       [World] [Server] [✕] │
├─────────────────────────────────────────────────────────────┤
│ Category: [Most Resources Produced ▼]                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Rank  Player         Guild             Resources  Change   │
│ ─────────────────────────────────────────────────────────── │
│  1.   PlayerX       The Elite          1,245,890  ↑ 2      │
│  2.   PlayerY       Resource Traders     987,654  ↓ 1      │
│  3.   PlayerZ       The Resilient        856,432  —        │
│  4.   PlayerA       Solo                 743,210  ↑ 5      │
│  5.   PlayerB       The Resilient        698,543  ↓ 2      │
│  ...                                                        │
│  12.  You           The Resilient        521,098  ↑ 3      │
│  ...                                                        │
│  50.  PlayerQ       Newbies              102,456  —        │
│                                                             │
│ Your Stats:                                                 │
│ Total Resources: 521,098                                    │
│ Rank: 12th / 50 players                                     │
│ Top 25% ✓                                                   │
│                                                             │
│ [View Other Categories] [Filter by Guild]                   │
└─────────────────────────────────────────────────────────────┘
```

**Achievement System**:

```text
┌─────────────────────────────────────────────────────────────┐
│ 🏅 Achievements                       [Categories ▼]   [✕] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Progress: 23 / 50 (46%)                                     │
│ ▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░                                        │
│                                                             │
│ Recently Unlocked:                                          │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ 🏆 Disaster Survivor                                    ││
│ │ Survived 25 disasters                                   ││
│ │ Reward: Title "The Resilient" ✓ Equipped               ││
│ │ Unlocked: Nov 15, 2025                                  ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ Settlement Achievements (8/15):                             │
│ ✅ First Settler - Founded first settlement                │
│ ✅ Village Elder - Grew to 50 population                   │
│ ✅ Town Mayor - Grew to 200 population                     │
│ ⬜ City Founder - Reach 500 population (Progress: 350/500) │
│                                                             │
│ Disaster Achievements (5/12):                               │
│ ✅ Survivor - Survived 10 disasters                         │
│ ✅ Disaster Master - Survived 25 disasters                 │
│ ⬜ Apocalypse Survivor - Survived 50 disasters (25/50)     │
│ ✅ Perfect Defense - 0 casualties in disaster               │
│ ⬜ Flawless Protection - 0 casualties 5 times (3/5)        │
│                                                             │
│ Cooperation Achievements (6/10):                            │
│ ✅ Disaster Ally - Helped 10 players                        │
│ ⬜ Rescue Team - Send emergency aid 25 times (18/25)       │
│ ✅ Guild Founder - Founded a guild                          │
│ ⬜ Monument Builder - Complete guild monument (0/1)        │
│                                                             │
│ [View All] [Filter by Category]                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Technical Specification

### 1. Database Schema (10 hours)

**File**: `server/src/db/schema.ts`

```typescript
import { sql } from 'drizzle-orm';
import { text, integer, timestamp, boolean, pgTable, index } from 'drizzle-orm/pg-core';

// ========================================
// CHAT SYSTEM
// ========================================

export const ChatMessage = pgTable(
	'ChatMessage',
	{
		id: text('id').primaryKey(),
		worldId: text('worldId')
			.references(() => World.id, { onDelete: 'cascade' })
			.notNull(),
		senderId: text('senderId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),

		// Message content
		content: text('content').notNull(),
		channel: text('channel').notNull(), // 'WORLD', 'WHISPER', 'GUILD', 'ALLIANCE'

		// Whisper target (if channel === 'WHISPER')
		recipientId: text('recipientId').references(() => Profile.id, { onDelete: 'cascade' }),

		// Guild/Alliance context (if applicable)
		guildId: text('guildId').references(() => Guild.id, { onDelete: 'cascade' }),
		allianceId: text('allianceId').references(() => Alliance.id, { onDelete: 'cascade' }),

		// Moderation
		deleted: boolean('deleted').default(false),
		reportCount: integer('reportCount').default(0),

		createdAt: timestamp('createdAt').defaultNow().notNull()
	},
	(table) => ({
		worldIdx: index('chat_world_idx').on(table.worldId),
		senderIdx: index('chat_sender_idx').on(table.senderId),
		recipientIdx: index('chat_recipient_idx').on(table.recipientId),
		channelIdx: index('chat_channel_idx').on(table.channel),
		createdAtIdx: index('chat_created_at_idx').on(table.createdAt)
	})
);

// ========================================
// GUILD SYSTEM
// ========================================

export const Guild = pgTable(
	'Guild',
	{
		id: text('id').primaryKey(),
		name: text('name').unique().notNull(),
		worldId: text('worldId')
			.references(() => World.id, { onDelete: 'cascade' })
			.notNull(),

		// Guild info
		leaderId: text('leaderId')
			.references(() => Profile.id, { onDelete: 'restrict' })
			.notNull(),
		emblem: text('emblem').notNull(), // Emoji or image path
		primaryColor: text('primaryColor').notNull(),
		secondaryColor: text('secondaryColor').notNull(),
		description: text('description'),

		// Settings
		maxMembers: integer('maxMembers').default(50).notNull(),
		storagePolicy: text('storagePolicy').default('CONTRIBUTION_BASED').notNull(),
		contributionRatio: integer('contributionRatio').default(150), // 1.5x = 150%
		minimumContribution: integer('minimumContribution').default(0),

		// Stats
		guildReputation: integer('guildReputation').default(0).notNull(),
		memberCount: integer('memberCount').default(1).notNull(),

		createdAt: timestamp('createdAt').defaultNow().notNull(),
		updatedAt: timestamp('updatedAt').defaultNow().notNull()
	},
	(table) => ({
		worldIdx: index('guild_world_idx').on(table.worldId),
		leaderIdx: index('guild_leader_idx').on(table.leaderId),
		nameIdx: index('guild_name_idx').on(table.name)
	})
);

export const GuildMember = pgTable(
	'GuildMember',
	{
		id: text('id').primaryKey(),
		guildId: text('guildId')
			.references(() => Guild.id, { onDelete: 'cascade' })
			.notNull(),
		playerId: text('playerId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),

		// Role
		role: text('role').notNull(), // 'LEADER', 'OFFICER', 'MEMBER'

		// Contribution tracking
		totalContribution: integer('totalContribution').default(0).notNull(),
		totalWithdrawn: integer('totalWithdrawn').default(0).notNull(),

		joinedAt: timestamp('joinedAt').defaultNow().notNull()
	},
	(table) => ({
		guildIdx: index('guild_member_guild_idx').on(table.guildId),
		playerIdx: index('guild_member_player_idx').on(table.playerId),
		roleIdx: index('guild_member_role_idx').on(table.role)
	})
);

export const GuildStorage = pgTable(
	'GuildStorage',
	{
		id: text('id').primaryKey(),
		guildId: text('guildId')
			.references(() => Guild.id, { onDelete: 'cascade' })
			.notNull(),

		// Resources
		food: integer('food').default(0).notNull(),
		water: integer('water').default(0).notNull(),
		wood: integer('wood').default(0).notNull(),
		stone: integer('stone').default(0).notNull(),
		ore: integer('ore').default(0).notNull(),

		// Capacity
		capacity: integer('capacity').default(50000).notNull(),

		updatedAt: timestamp('updatedAt').defaultNow().notNull()
	},
	(table) => ({
		guildIdx: index('guild_storage_guild_idx').on(table.guildId)
	})
);

export const GuildProject = pgTable(
	'GuildProject',
	{
		id: text('id').primaryKey(),
		guildId: text('guildId')
			.references(() => Guild.id, { onDelete: 'cascade' })
			.notNull(),

		// Project info
		name: text('name').notNull(),
		description: text('description'),
		projectType: text('projectType').notNull(), // 'MONUMENT', 'RESEARCH', 'STRUCTURE'

		// Resource requirements
		requiredFood: integer('requiredFood').default(0),
		requiredWater: integer('requiredWater').default(0),
		requiredWood: integer('requiredWood').default(0),
		requiredStone: integer('requiredStone').default(0),
		requiredOre: integer('requiredOre').default(0),

		// Progress
		contributedFood: integer('contributedFood').default(0),
		contributedWater: integer('contributedWater').default(0),
		contributedWood: integer('contributedWood').default(0),
		contributedStone: integer('contributedStone').default(0),
		contributedOre: integer('contributedOre').default(0),

		// Status
		status: text('status').default('IN_PROGRESS').notNull(), // 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'

		startedAt: timestamp('startedAt').defaultNow().notNull(),
		completedAt: timestamp('completedAt'),
		deadline: timestamp('deadline')
	},
	(table) => ({
		guildIdx: index('guild_project_guild_idx').on(table.guildId),
		statusIdx: index('guild_project_status_idx').on(table.status)
	})
);

// ========================================
// ALLIANCE SYSTEM
// ========================================

export const Alliance = pgTable(
	'Alliance',
	{
		id: text('id').primaryKey(),
		name: text('name').notNull(),
		worldId: text('worldId')
			.references(() => World.id, { onDelete: 'cascade' })
			.notNull(),

		// Alliance type
		type: text('type').notNull(), // 'PERSONAL', 'GUILD', 'DISASTER_RESPONSE'

		// Disaster context (if type === 'DISASTER_RESPONSE')
		disasterId: text('disasterId').references(() => DisasterEvent.id, { onDelete: 'cascade' }),

		createdAt: timestamp('createdAt').defaultNow().notNull(),
		expiresAt: timestamp('expiresAt') // NULL for permanent
	},
	(table) => ({
		worldIdx: index('alliance_world_idx').on(table.worldId),
		typeIdx: index('alliance_type_idx').on(table.type),
		disasterIdx: index('alliance_disaster_idx').on(table.disasterId)
	})
);

export const AllianceMember = pgTable(
	'AllianceMember',
	{
		id: text('id').primaryKey(),
		allianceId: text('allianceId')
			.references(() => Alliance.id, { onDelete: 'cascade' })
			.notNull(),
		playerId: text('playerId').references(() => Profile.id, { onDelete: 'cascade' }),
		guildId: text('guildId').references(() => Guild.id, { onDelete: 'cascade' }),

		joinedAt: timestamp('joinedAt').defaultNow().notNull()
	},
	(table) => ({
		allianceIdx: index('alliance_member_alliance_idx').on(table.allianceId),
		playerIdx: index('alliance_member_player_idx').on(table.playerId),
		guildIdx: index('alliance_member_guild_idx').on(table.guildId)
	})
);

// ========================================
// TRADING SYSTEM
// ========================================

export const TradeOffer = pgTable(
	'TradeOffer',
	{
		id: text('id').primaryKey(),
		fromPlayerId: text('fromPlayerId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),
		toPlayerId: text('toPlayerId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),

		// Offering
		offeringFood: integer('offeringFood').default(0),
		offeringWater: integer('offeringWater').default(0),
		offeringWood: integer('offeringWood').default(0),
		offeringStone: integer('offeringStone').default(0),
		offeringOre: integer('offeringOre').default(0),

		// Requesting
		requestingFood: integer('requestingFood').default(0),
		requestingWater: integer('requestingWater').default(0),
		requestingWood: integer('requestingWood').default(0),
		requestingStone: integer('requestingStone').default(0),
		requestingOre: integer('requestingOre').default(0),

		// Status
		status: text('status').default('PENDING').notNull(), // 'PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED'

		// Trade metadata
		fairTradeScore: integer('fairTradeScore'), // 0-100 balance score
		escrowActive: boolean('escrowActive').default(true), // Resources locked?

		createdAt: timestamp('createdAt').defaultNow().notNull(),
		expiresAt: timestamp('expiresAt').notNull(),
		completedAt: timestamp('completedAt')
	},
	(table) => ({
		fromIdx: index('trade_from_idx').on(table.fromPlayerId),
		toIdx: index('trade_to_idx').on(table.toPlayerId),
		statusIdx: index('trade_status_idx').on(table.status),
		expiresIdx: index('trade_expires_idx').on(table.expiresAt)
	})
);

// ========================================
// FRIEND SYSTEM
// ========================================

export const Friendship = pgTable(
	'Friendship',
	{
		id: text('id').primaryKey(),
		player1Id: text('player1Id')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),
		player2Id: text('player2Id')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),

		status: text('status').default('PENDING').notNull(), // 'PENDING', 'ACCEPTED', 'BLOCKED'

		createdAt: timestamp('createdAt').defaultNow().notNull(),
		acceptedAt: timestamp('acceptedAt')
	},
	(table) => ({
		player1Idx: index('friendship_player1_idx').on(table.player1Id),
		player2Idx: index('friendship_player2_idx').on(table.player2Id),
		statusIdx: index('friendship_status_idx').on(table.status)
	})
);

// ========================================
// REPUTATION SYSTEM (Already partially defined in NPC Relations artifact)
// ========================================

export const PlayerReputation = pgTable(
	'PlayerReputation',
	{
		id: text('id').primaryKey(),
		playerId: text('playerId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),
		worldId: text('worldId')
			.references(() => World.id, { onDelete: 'cascade' })
			.notNull(),

		// 14 reputation factors (from GDD Section 7.2)
		helpfulness: integer('helpfulness').default(0).notNull(),
		reliability: integer('reliability').default(0).notNull(),
		leadership: integer('leadership').default(0).notNull(),
		innovation: integer('innovation').default(0).notNull(),
		generosity: integer('generosity').default(0).notNull(),
		responsiveness: integer('responsiveness').default(0).notNull(),
		sustainability: integer('sustainability').default(0).notNull(),
		exploration: integer('exploration').default(0).notNull(),
		mentorship: integer('mentorship').default(0).notNull(),
		resilience: integer('resilience').default(0).notNull(),
		cooperation: integer('cooperation').default(0).notNull(),
		stewardship: integer('stewardship').default(0).notNull(),
		consistency: integer('consistency').default(0).notNull(),
		versatility: integer('versatility').default(0).notNull(),

		// Overall score (weighted average)
		overall: integer('overall').default(0).notNull(),

		// Tracked activities
		resourcesGifted: integer('resourcesGifted').default(0),
		disastersHelped: integer('disastersHelped').default(0),
		projectsCompleted: integer('projectsCompleted').default(0),
		playersRescued: integer('playersRescued').default(0),
		npcQuestsCompleted: integer('npcQuestsCompleted').default(0),

		updatedAt: timestamp('updatedAt').defaultNow().notNull()
	},
	(table) => ({
		playerWorldIdx: index('rep_player_world_idx').on(table.playerId, table.worldId),
		overallIdx: index('rep_overall_idx').on(table.overall)
	})
);

// ========================================
// ACHIEVEMENT SYSTEM
// ========================================

export const Achievement = pgTable(
	'Achievement',
	{
		id: text('id').primaryKey(),

		// Achievement info
		name: text('name').notNull(),
		description: text('description').notNull(),
		category: text('category').notNull(), // 'SETTLEMENT', 'DISASTER', 'COOPERATION', 'EXPLORATION', 'TRADE'

		// Requirements
		requirementType: text('requirementType').notNull(), // 'COUNT', 'MILESTONE', 'UNLOCK'
		requirementValue: integer('requirementValue').notNull(),

		// Rewards (cosmetic only)
		rewardType: text('rewardType').notNull(), // 'TITLE', 'BADGE', 'THEME', 'EMBLEM'
		rewardValue: text('rewardValue').notNull(),

		// Rarity
		rarity: text('rarity').notNull(), // 'COMMON', 'RARE', 'EPIC', 'LEGENDARY'

		createdAt: timestamp('createdAt').defaultNow().notNull()
	},
	(table) => ({
		categoryIdx: index('achievement_category_idx').on(table.category),
		rarityIdx: index('achievement_rarity_idx').on(table.rarity)
	})
);

export const PlayerAchievement = pgTable(
	'PlayerAchievement',
	{
		id: text('id').primaryKey(),
		playerId: text('playerId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),
		achievementId: text('achievementId')
			.references(() => Achievement.id, { onDelete: 'cascade' })
			.notNull(),

		// Progress
		progress: integer('progress').default(0).notNull(),

		// Completion
		unlocked: boolean('unlocked').default(false).notNull(),
		unlockedAt: timestamp('unlockedAt')
	},
	(table) => ({
		playerIdx: index('player_achievement_player_idx').on(table.playerId),
		achievementIdx: index('player_achievement_achievement_idx').on(table.achievementId),
		unlockedIdx: index('player_achievement_unlocked_idx').on(table.unlocked)
	})
);

// ========================================
// LEADERBOARDS (Materialized View - Updated hourly)
// ========================================

export const LeaderboardEntry = pgTable(
	'LeaderboardEntry',
	{
		id: text('id').primaryKey(),
		playerId: text('playerId')
			.references(() => Profile.id, { onDelete: 'cascade' })
			.notNull(),
		worldId: text('worldId').references(() => World.id, { onDelete: 'cascade' }),

		// Leaderboard category
		category: text('category').notNull(), // 'RESOURCES_PRODUCED', 'POPULATION', 'DISASTERS_SURVIVED', 'TRADE_VOLUME'

		// Score
		score: integer('score').notNull(),
		rank: integer('rank').notNull(),
		previousRank: integer('previousRank'),

		updatedAt: timestamp('updatedAt').defaultNow().notNull()
	},
	(table) => ({
		categoryWorldIdx: index('leaderboard_category_world_idx').on(table.category, table.worldId),
		rankIdx: index('leaderboard_rank_idx').on(table.rank),
		scoreIdx: index('leaderboard_score_idx').on(table.score)
	})
);
```

---

_[Document continues with Socket.IO Events, API Endpoints, Frontend Components, Testing Plan, etc. - truncated for space. Full implementation would be ~4,000-5,000 lines]_

---

## Implementation Priority

**Phase 1: Communication (High Priority)** - 2 days

- Chat system (world, whisper, guild)
- Player discovery
- Friend list

**Phase 2: Guilds (Medium Priority)** - 1.5 days

- Guild creation/management
- Shared storage
- Cooperative projects

**Phase 3: Trading (Medium Priority)** - 1 day

- Trade offers
- Escrow system
- Fair trade scoring

**Phase 4: Alliances (Low Priority)** - 0.5 days

- Personal alliances
- Disaster response alliances

**Phase 5: Progression (Low Priority)** - 1 day

- Leaderboards
- Achievements
- Reputation tracking

**Total**: 6 days (45 hours)

---

**Created**: November 29, 2025  
**Last Updated**: November 29, 2025  
**Status**: Ready for Implementation  
**Estimated Completion**: December 7, 2025 (6 days after Phase 2 completion)
