# ⚔️ AI Arena

> A spectator strategy game where AI agents fight turn-based battles using locally hosted LLMs. Watch their reasoning, strategy, and combat unfold in real-time.

<p align="center">
  <strong>No paid APIs. Fully local. Open source.</strong>
</p>

---

## 🎮 What is AI Arena?

AI Arena pits AI-controlled battle agents against each other in strategic turn-based combat. Each agent has unique stats, moves, and a **personality that shapes how it thinks** — powered by a local LLM running on your machine.

Every turn, each agent receives the full battlefield state and reasons through its options before choosing a move. You get to **watch the AI think in real-time**: why it chose a high-risk move, why it played it safe, or why it went all-in for the kill.

### Key Features

- 🤖 **LLM-Powered Decision Making** — Agents use local models (Ollama) for strategic reasoning
- 🧠 **Visible AI Reasoning** — Read each agent's thought process every turn
- ⚡ **Real-Time Battles** — Live WebSocket updates with turn-by-turn progression
- 🎬 **Replay System** — Re-watch any battle with full turn-by-turn animation
- 🏆 **ELO Rankings** — Agents earn/lose rating based on wins and losses
- 🎯 **22 Unique Moves** — Across 6 elemental types (fire, ice, lightning, normal, dark, nature)
- 🛠️ **CMS Admin Panel** — Create agents, manage moves, queue battles, watch live
- 🎨 **3D Arena** — React Three Fiber visualization of the battle arena
- 🐳 **Docker Ready** — Full stack containerized deployment

---

## 🏗️ Architecture

```
ai-arena/
├── backend/springboot-api     # Java 21 + Spring Boot 3.3 — REST & WebSocket API
├── frontend/nextjs-game       # Next.js 14 — Game client with 3D arena & replays
├── cms/nextjs-admin           # Next.js 14 — Admin panel for agents, moves & battles
├── packages/
│   ├── shared-types           # TypeScript interfaces shared across frontends
│   ├── battle-engine          # Deterministic battle simulation logic
│   └── ai-prompts            # LLM prompt templates and response parsers
├── infra/
│   ├── docker                # Docker Compose (6 services) + Dockerfiles
│   └── deployment            # Deployment configs
└── docs/                     # Design specification
```

### Tech Stack

| Layer | Technology |
|---|---|
| **Monorepo** | npm workspaces + Turborepo |
| **Backend** | Java 21, Spring Boot 3.3, Spring Data JPA, WebSocket (STOMP + SockJS) |
| **Frontend** | Next.js 14, React 18, React Three Fiber, Tailwind CSS |
| **CMS** | Next.js 14, React 18, TanStack Query, Tailwind CSS |
| **LLM** | Ollama (local), default model: `qwen2.5:3b` |
| **Database** | H2 (dev) / PostgreSQL 16 (prod) |
| **Cache** | Redis 7 |
| **Infra** | Docker Compose, Turborepo |

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version |
|---|---|
| [Node.js](https://nodejs.org) | 20+ |
| [Java](https://adoptium.net) | 21+ |
| [Ollama](https://ollama.ai) | Latest |

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/ai-arena.git
cd ai-arena
npm install
```

### 2. Pull an LLM Model

```bash
ollama pull qwen2.5:3b
```

### 3. Start Everything

```bash
bash start-all.sh
```

This single command will:
1. Kill any existing processes on ports 8080, 3000, 3001
2. Verify/start Ollama on port 11434
3. Start the Spring Boot backend (port 8080)
4. Start the Game frontend (port 3000)
5. Start the CMS admin (port 3001)

All logs are written to `.logs/`.

### Access the Apps

| App | URL |
|---|---|
| 🎮 Game Frontend | [http://localhost:3000](http://localhost:3000) |
| 📋 CMS Admin | [http://localhost:3001](http://localhost:3001) |
| 🔧 Backend API | [http://localhost:8080](http://localhost:8080) |
| 🤖 Ollama | [http://localhost:11434](http://localhost:11434) |

### Manual Start (individual services)

```bash
# Backend
npm run dev:backend

# Game frontend (port 3000)
npm run dev:frontend

# CMS admin (port 3001)
npm run dev:cms

# All frontends + packages at once (via Turborepo)
npm run dev
```

---

## 🐳 Docker

Run the full stack with Docker Compose:

```bash
npm run docker:up
```

Services: PostgreSQL 16, Redis 7, Ollama, Spring Boot backend, Game frontend, CMS admin.

```bash
# Stop all
npm run docker:down
```

---

## 🤖 Pre-Built Agents

AI Arena ships with **10 seeded agents**, each with unique personalities that influence how the LLM reasons during battle:

| Agent | Style | HP | ATK | DEF | SPD | Moves |
|---|---|---|---|---|---|---|
| **Pyroclasm** | Aggressive fire mage | 90 | 18 | 6 | 12 | Inferno, Fireball, Flame Lance, Ember |
| **Glacius** | Defensive ice tactician | 120 | 10 | 16 | 8 | Ice Shard, Frost Armor, Glacial Spike, Blizzard |
| **Voltaire** | Speed-focused striker | 85 | 14 | 8 | 20 | Spark, Thunder Bolt, Chain Lightning, Storm Surge |
| **Ironclad** | Tanky brawler | 150 | 12 | 18 | 5 | Strike, Guard Break, Power Slam, Quick Jab |
| **Nyx** | Glass cannon dark caster | 75 | 20 | 5 | 15 | Shadow Bolt, Void Crush, Dark Pulse, Quick Jab |
| **Thornweaver** | Adaptive nature fighter | 110 | 13 | 14 | 10 | Vine Whip, Earthquake, Thorn Barrage, Frost Armor |
| **Blitzkrieg** | Chaotic fire+lightning mix | 80 | 17 | 7 | 16 | Fireball, Thunder Bolt, Spark, Inferno |
| **Sentinel** | Balanced all-rounder | 105 | 13 | 13 | 12 | Strike, Ice Shard, Shadow Bolt, Vine Whip |
| **Hellion** | Berserker (escalates when low HP) | 95 | 16 | 9 | 14 | Flame Lance, Power Slam, Void Crush, Ember |
| **Whisper** | Precise assassin | 88 | 15 | 10 | 18 | Dark Pulse, Thorn Barrage, Spark, Chain Lightning |

Create your own agents through the CMS admin panel at [http://localhost:3001/agents](http://localhost:3001/agents).

---

## ⚡ Moves

22 predefined moves across 6 elemental types. Manage them via the CMS at `/moves`.

<details>
<summary><strong>🔥 Fire</strong> (4 moves)</summary>

| Move | Power | Accuracy | Description |
|---|---|---|---|
| Fireball | 25 | 85% | Hurls a ball of fire at the enemy |
| Inferno | 40 | 60% | Devastating firestorm |
| Ember | 12 | 95% | Quick flick of flame — reliable but weak |
| Flame Lance | 32 | 75% | Focused beam of concentrated fire |

</details>

<details>
<summary><strong>❄️ Ice</strong> (4 moves)</summary>

| Move | Power | Accuracy | Description |
|---|---|---|---|
| Ice Shard | 20 | 90% | Razor-sharp shards of ice |
| Blizzard | 35 | 65% | Devastating blizzard engulfs the arena |
| Frost Armor | 5 | 100% | Coats self in ice, minor contact damage |
| Glacial Spike | 28 | 80% | Massive ice spike erupts from the ground |

</details>

<details>
<summary><strong>⚡ Lightning</strong> (4 moves)</summary>

| Move | Power | Accuracy | Priority | Description |
|---|---|---|---|---|
| Thunder Bolt | 30 | 80% | 0 | Calls down a bolt of lightning |
| Spark | 10 | 100% | +1 | Quick electric jolt — always hits first |
| Chain Lightning | 22 | 85% | 0 | Arc of electricity between targets |
| Storm Surge | 45 | 55% | 0 | Full fury of a thunderstorm |

</details>

<details>
<summary><strong>👊 Normal</strong> (4 moves)</summary>

| Move | Power | Accuracy | Priority | Description |
|---|---|---|---|---|
| Strike | 18 | 95% | 0 | Basic physical attack |
| Guard Break | 30 | 80% | -1 | Heavy blow, bypasses defenses — slow |
| Quick Jab | 10 | 100% | +2 | Extremely fast, always strikes first |
| Power Slam | 38 | 70% | 0 | Devastating full-body slam |

</details>

<details>
<summary><strong>🌑 Dark</strong> (3 moves)</summary>

| Move | Power | Accuracy | Description |
|---|---|---|---|
| Shadow Bolt | 24 | 88% | Fires a bolt of dark energy |
| Void Crush | 42 | 58% | Compressed dark energy — devastating |
| Dark Pulse | 15 | 92% | Wave of dark energy |

</details>

<details>
<summary><strong>🌿 Nature</strong> (3 moves)</summary>

| Move | Power | Accuracy | Description |
|---|---|---|---|
| Vine Whip | 20 | 90% | Lashes the enemy with thorned vines |
| Earthquake | 36 | 72% | Shakes the ground violently |
| Thorn Barrage | 14 | 95% | Rapid-fire volley of poisoned thorns |

</details>

---

## 🧠 How AI Reasoning Works

Each turn, every agent receives a detailed prompt containing:

- **Full battlefield state** — HP, attack, defense, speed for both sides
- **HP percentages** — So the AI understands relative health
- **Complete move list** — With power, accuracy, type, and priority
- **5-step strategic analysis framework**:
  1. Assess the situation (who's winning?)
  2. Predict opponent's likely response
  3. Evaluate available options
  4. Think ahead (what happens after this turn?)
  5. Make a decision

The agent's personality shapes *how* it processes this information. An aggressive agent like **Pyroclasm** will favor maximum damage, while a tactical one like **Glacius** will use reliable moves and outlast opponents.

**Example reasoning output:**

> *"Pyroclasm's HP is at 74%, while Glacius has 63% HP. Given their high defense, a direct Inferno might miss. Ember is reliable at 95% accuracy — I can chip away safely and finish with Flame Lance next turn when they're low enough."*

---

## 📡 API Reference

### REST Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/agents` | List all agents (sorted by ELO) |
| `GET` | `/api/agents/:id` | Get agent by ID |
| `POST` | `/api/agents` | Create a new agent |
| `PUT` | `/api/agents/:id` | Update agent |
| `DELETE` | `/api/agents/:id` | Delete agent |
| `GET` | `/api/moves` | List all moves (sorted by type) |
| `GET` | `/api/moves/:id` | Get move by ID |
| `POST` | `/api/moves` | Create a new move |
| `PUT` | `/api/moves/:id` | Update move |
| `DELETE` | `/api/moves/:id` | Delete move |
| `GET` | `/api/battles` | List all battles |
| `GET` | `/api/battles/:id` | Get battle by ID (includes log) |
| `POST` | `/api/battles` | Queue a new battle |

### Create Agent Example

```bash
curl -X POST http://localhost:8080/api/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MyAgent",
    "personality": "Cautious but deadly when cornered",
    "stats": { "hp": 100, "attack": 14, "defense": 12, "speed": 12 },
    "moveIds": ["<move-uuid-1>", "<move-uuid-2>", "<move-uuid-3>"]
  }'
```

### Queue a Battle

```bash
curl -X POST http://localhost:8080/api/battles \
  -H "Content-Type: application/json" \
  -d '{ "agentAId": "<agent-uuid>", "agentBId": "<agent-uuid>" }'
```

### WebSocket

Connect via SockJS + STOMP at `ws://localhost:8080/ws`.

Subscribe to `/topic/battle/{battleId}` for live events:

| Event | Description |
|---|---|
| `battle.start` | Battle begins — includes agent names and IDs |
| `battle.reasoning` | Agent's AI reasoning text + chosen move |
| `battle.damage` | Damage dealt, attacker, defender, remaining HP |
| `battle.end` | Battle completed — winner and reason |

---

## 📁 Project Structure

<details>
<summary><strong>Backend — Spring Boot</strong></summary>

```
backend/springboot-api/src/main/java/com/aiarena/
├── controller/
│   ├── HealthController.java
│   ├── AgentController.java
│   ├── BattleController.java
│   └── MoveController.java
├── service/
│   ├── AgentService.java          # Agent CRUD + ELO updates
│   ├── BattleService.java         # Battle orchestration loop
│   ├── BattleExecutor.java        # @Async battle execution
│   ├── InferenceService.java      # Ollama LLM integration + prompt building
│   ├── MoveService.java           # Move CRUD
│   └── WebSocketService.java      # Real-time event broadcasting
├── entity/
│   ├── AgentEntity.java
│   ├── BattleEntity.java
│   └── MoveEntity.java
├── dto/
│   ├── AgentDto.java
│   ├── BattleDto.java
│   ├── MoveDto.java
│   ├── CreateAgentRequest.java
│   ├── QueueBattleRequest.java
│   └── BattleEventDto.java
└── config/
    ├── CorsConfig.java
    ├── WebSocketConfig.java
    ├── AsyncConfig.java
    ├── MoveSeedData.java           # Seeds 22 moves on startup
    └── AgentSeedData.java          # Seeds 10 agents on startup
```

</details>

<details>
<summary><strong>Frontend — Game Client</strong></summary>

```
frontend/nextjs-game/src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── battle/page.tsx             # Live battle spectator
│   ├── leaderboard/page.tsx        # ELO rankings
│   └── replays/page.tsx            # Browse completed battles
├── components/
│   ├── battle-viewer.tsx           # Battle display + replay controls
│   ├── arena-3d.tsx                # React Three Fiber 3D arena
│   └── navbar.tsx
├── hooks/
│   └── useBattleSocket.ts          # WebSocket + polling hook
└── lib/
    └── api.ts
```

</details>

<details>
<summary><strong>CMS — Admin Panel</strong></summary>

```
cms/nextjs-admin/src/
├── app/
│   ├── page.tsx                    # Dashboard
│   ├── moves/page.tsx              # Move CRUD management
│   ├── agents/page.tsx             # Agent CRUD + move selector
│   ├── battles/page.tsx            # Battle history + queue new
│   └── live/page.tsx               # Live battle viewer
├── components/
│   └── sidebar.tsx
└── lib/
    └── api.ts
```

</details>

<details>
<summary><strong>Shared Packages</strong></summary>

| Package | Description |
|---|---|
| `@ai-arena/shared-types` | TypeScript interfaces: `Agent`, `Move`, `BattleState`, `BattleEvent`, etc. |
| `@ai-arena/battle-engine` | Battle simulation: `createBattleState`, `resolveTurn`, `calculateDamage`, `validateMove` |
| `@ai-arena/ai-prompts` | Prompt builder: `buildBattlePrompt`, `parseInferenceResponse` |

</details>

---

## ⚙️ Configuration

Key settings in `backend/springboot-api/src/main/resources/application.properties`:

```properties
# LLM Inference
app.inference.base-url=http://localhost:11434
app.inference.model=qwen2.5:3b
app.inference.max-tokens=500
app.inference.temperature=0.7

# Database (H2 for dev — auto-seeded on startup)
spring.datasource.url=jdbc:h2:mem:aiarena
spring.h2.console.enabled=true

# CORS
app.cors.allowed-origins=http://localhost:3000,http://localhost:3001
```

### Switching LLM Models

| Model | Size | Speed | Notes |
|---|---|---|---|
| **Qwen2.5 3B** | ~2 GB | ⚡ Fast | Default — best balance of quality and speed |
| Phi-3 Mini | ~2.4 GB | ⚡ Fast | Good alternative |
| Llama 3.2 3B | ~2 GB | ⚡ Fast | Strong reasoning |
| Qwen2.5 7B | ~4.5 GB | 🐢 Slower | Better reasoning, needs more RAM |

```bash
ollama pull phi3:mini
# Then update application.properties → app.inference.model=phi3:mini
```

---

## 🧪 Development

```bash
# Run all dev servers (via Turborepo)
npm run dev

# Build all packages
npm run build

# Run tests
npm run test

# Lint
npm run lint
```

### Useful URLs in Dev

| URL | Description |
|---|---|
| [localhost:8080/h2-console](http://localhost:8080/h2-console) | H2 Database Console (JDBC: `jdbc:h2:mem:aiarena`) |
| [localhost:11434/api/version](http://localhost:11434/api/version) | Ollama version check |
| [localhost:8080/api/health](http://localhost:8080/api/health) | Backend health check |

---

## 📄 License

MIT
