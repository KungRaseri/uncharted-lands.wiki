# Server Architecture

This document describes the architecture of the Uncharted Lands game server.

---

## Overview

The server is responsible for:

- Real-time game state management
- WebSocket communication with clients
- Settlement resource processing
- Player synchronization
- Game tick/loop execution

---

## Technology Stack

- **Runtime**: Node.js 22.x
- **Language**: TypeScript
- **WebSockets**: Socket.IO
- **Build**: Direct TypeScript execution via ts-node

---

## Directory Structure

```
server/
├── src/
│   ├── index.ts          # Server entry point
│   └── game/             # Game logic
├── docs/                 # Documentation
├── package.json
└── tsconfig.json
```

---

## Core Components

### WebSocket Server

Handles real-time bidirectional communication:

- Player connections
- Game state updates
- Event broadcasting
- Room management

### Game Loop

Server-side tick system:

- Resource generation
- Settlement updates
- World state changes
- Auto-save triggers

### State Management

Centralized game state:

- Player positions
- Settlement data
- Resource counts
- World modifications

---

## Communication Protocol

### Client → Server

```typescript
// Connect to server
socket.connect();

// Join game
socket.emit('join', { playerId, worldId });

// Player actions
socket.emit('action', { type, data });
```

### Server → Client

```typescript
// Game state updates
socket.emit('state-update', gameState);

// Resource updates
socket.emit('resource-update', { resources });

// Broadcasts to all players
io.emit('world-event', { event });
```

---

## REST API Endpoints

The server provides a RESTful API for CRUD operations alongside Socket.IO real-time communication.

### Authentication

All API endpoints require session-based authentication via HTTP-only cookies:

```http
Cookie: session=<session_token>
```

**Authorization Levels:**
- **MEMBER**: Standard player access
- **ADMINISTRATOR**: Full administrative access

---

### Structure Endpoints

#### POST /api/structures/create

**Description**: Create a new structure in a settlement with comprehensive validation.

**Authentication**: Required (MEMBER+)

**Authorization**: Player must own the settlement

**Request Body:**
```json
{
  "settlementId": "abc123xyz",
  "structureId": "structure-house",
  "name": "House #4",
  "description": "New housing for growing population"
}
```

**Validation Checks:**
1. Settlement exists and player owns it
2. Town Hall level meets minimum requirement (`structureType.minTownHallLevel <= settlement.townHallLevel`)
3. Unique building constraint (if `structureType.unique === true`, no duplicate exists)
4. Area availability (if not extractor: `settlement.areaUsed + structureType.areaCost <= areaCapacity`)
5. Resource availability (player has sufficient wood, stone, ore)

**Response (201 Created):**
```json
{
  "id": "building4",
  "name": "House #4",
  "level": 1,
  "category": "BUILDING",
  "buildingType": "HOUSE",
  "areaCost": 50,
  "unique": false
}
```

**Error Responses:**
- **400 Bad Request**: Validation failed
  ```json
  { "error": "Requires Town Hall Level 3" }
  { "error": "Unique building already exists in this settlement" }
  { "error": "Insufficient building area (need 100, have 50)" }
  { "error": "Insufficient resources" }
  ```
- **401 Unauthorized**: Not authenticated
- **403 Forbidden**: Player does not own settlement
- **404 Not Found**: Settlement or structure type not found

**Socket.IO Side Effect**: Emits `area:updated` event to all players in same world

---

#### POST /api/structures/demolish

**Description**: Demolish an existing structure and refund its area cost.

**Request Body:**
```json
{
  "structureId": "building4"
}
```

**Response (200 OK):**
```json
{
  "message": "Structure demolished successfully",
  "areaRefunded": 50
}
```

**Socket.IO Side Effect**: Emits `area:updated` event

---

### Settlement Area Endpoints

#### GET /api/settlement-area/:settlementId

**Description**: Retrieve current area usage statistics and building list for a settlement.

**Authentication**: Required (MEMBER+)

**Authorization**: Player must own the settlement

**Request:**
```http
GET /api/settlement-area/abc123xyz HTTP/1.1
Cookie: session=<session_token>
```

**Response (200 OK):**
```json
{
  "areaUsed": 650,
  "areaCapacity": 700,
  "buildings": [
    {
      "id": "building1",
      "name": "Town Hall",
      "type": "TOWN_HALL",
      "areaCost": 100
    },
    {
      "id": "building2",
      "name": "Workshop",
      "type": "WORKSHOP",
      "areaCost": 75
    },
    {
      "id": "building3",
      "name": "House #1",
      "type": "HOUSE",
      "areaCost": 50
    }
  ]
}
```

**Area Capacity Calculation:**
```typescript
areaCapacity = 500 + (townHallLevel * 100)
```

**Error Responses:**
- **401 Unauthorized**: Missing or invalid session token
- **403 Forbidden**: Player does not own settlement
- **404 Not Found**: Settlement does not exist

**Use Cases:**
- Initial page load (display current area usage)
- After structure built/demolished (verify backend updated)
- After Town Hall upgrade (show new capacity)

---

### Test Endpoints (Development Only)

#### POST /api/test/add-resources

**Description**: Add resources to settlement for testing (only available in test environment).

**Request Body:**
```json
{
  "settlementId": "abc123xyz",
  "resources": {
    "wood": 1000,
    "stone": 1000,
    "ore": 500,
    "food": 500
  }
}
```

**Response (200 OK):**
```json
{
  "message": "Resources added successfully"
}
```

**Note**: This endpoint is disabled in production (`NODE_ENV !== 'test'`)

---

## Socket.IO Events

Real-time event broadcasting for game state synchronization.

### Server → Client Events

#### `area:updated`

**Description**: Broadcast when settlement area changes (build, demolish, Town Hall upgrade).

**Emitted To**: All players in same world as the settlement

**Payload:**
```typescript
{
  settlementId: string;
  areaUsed: number;
  areaCapacity: number;
  buildings: Array<{
    id: string;
    name: string;
    type: string;
    areaCost: number;
  }>;
}
```

**Client Listener Example:**
```typescript
socket.on('area:updated', (data) => {
  if (data.settlementId === currentSettlementId) {
    settlementStore.updateAreaStats(data.areaUsed, data.areaCapacity);
    settlementStore.updateBuildings(data.buildings);
  }
});
```

**Triggered By:**
- POST /api/structures/create
- POST /api/structures/demolish
- POST /api/structures/upgrade (when upgrading Town Hall)

---

#### `structure:built`

**Description**: Broadcast when a structure is successfully built.

**Payload:**
```typescript
{
  settlementId: string;
  structure: {
    id: string;
    name: string;
    type: string;
    level: number;
    areaCost: number;
  };
}
```

---

#### `structure:demolished`

**Description**: Broadcast when a structure is demolished.

**Payload:**
```typescript
{
  settlementId: string;
  structureId: string;
  areaRefunded: number;
}
```

---

## Deployment

### Development

```bash
npm run dev
```

Runs with hot-reload via ts-node.

### Production

```bash
npm run build
npm start
```

Compiles TypeScript to JavaScript and runs the compiled code.

---

## Environment Configuration

```env
# Server port
PORT=5000

# Environment
NODE_ENV=production

# Database (if used by server)
DATABASE_URL=postgresql://...
```

---

## Scaling Considerations

### Horizontal Scaling

- Use Socket.IO Redis adapter for multi-instance support
- Share game state via Redis
- Load balance with sticky sessions

### Vertical Scaling

- Optimize game loop performance
- Use worker threads for intensive calculations
- Cache frequently accessed data

---

## Monitoring

### Metrics to Track

- Active connections
- Game tick performance
- Memory usage
- WebSocket errors

### Logging

- Connection events
- Game state changes
- Error tracking
- Performance metrics

---

## Best Practices

1. **Keep game logic deterministic**
2. **Validate all client input**
3. **Handle disconnections gracefully**
4. **Implement reconnection logic**
5. **Rate limit client actions**
6. **Log important events**
7. **Monitor server health**

---

## See Also

- [[WebSocket API]] - API reference for client-server communication
- [[Database Guide]] - Shared database with client
- [[Testing Guide]] - Testing server components
- [Socket.IO Documentation](https://socket.io/docs) - Official Socket.IO docs

---

[← Back to Home](Home)
