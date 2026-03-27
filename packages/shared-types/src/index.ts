// ─── Core Stats ───────────────────────────────────────────────

export interface Stats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
}

// ─── Moves ────────────────────────────────────────────────────

export interface Move {
  id: string;
  name: string;
  power: number;
  accuracy: number;
  priority: number;
  type?: string;
  description?: string;
}

// ─── Agents ───────────────────────────────────────────────────

export interface Agent {
  id: string;
  name: string;
  personality: string;
  stats: Stats;
  moves: Move[];
  eloRating: number;
}

// ─── Battle Types ─────────────────────────────────────────────

export type BattleStatus = "pending" | "active" | "completed";

export interface BattleState {
  id: string;
  turn: number;
  status: BattleStatus;
  agentA: AgentBattleState;
  agentB: AgentBattleState;
  winner: string | null;
}

export interface AgentBattleState {
  agentId: string;
  name: string;
  currentHp: number;
  maxHp: number;
  stats: Stats;
  moves: Move[];
}

// ─── Battle Events ────────────────────────────────────────────

export type BattleEventType =
  | "battle.start"
  | "battle.turn"
  | "battle.reasoning"
  | "battle.move"
  | "battle.damage"
  | "battle.end";

export interface BattleEvent {
  type: BattleEventType;
  turn: number;
  timestamp: number;
  payload: Record<string, unknown>;
}

export interface BattleStartEvent extends BattleEvent {
  type: "battle.start";
  payload: {
    battleId: string;
    agentA: { id: string; name: string };
    agentB: { id: string; name: string };
  };
}

export interface BattleReasoningEvent extends BattleEvent {
  type: "battle.reasoning";
  payload: {
    agentId: string;
    agentName: string;
    reasoning: string;
  };
}

export interface BattleMoveEvent extends BattleEvent {
  type: "battle.move";
  payload: {
    agentId: string;
    agentName: string;
    move: Move;
  };
}

export interface BattleDamageEvent extends BattleEvent {
  type: "battle.damage";
  payload: {
    attackerId: string;
    defenderId: string;
    damage: number;
    remainingHp: number;
  };
}

export interface BattleEndEvent extends BattleEvent {
  type: "battle.end";
  payload: {
    winnerId: string | null;
    winnerName: string | null;
    reason: string;
  };
}

// ─── Battle Log ───────────────────────────────────────────────

export interface BattleLogEntry {
  turn: number;
  agentId: string;
  agentName: string;
  reasoning: string;
  moveId: string;
  moveName: string;
  damage: number;
}

export interface BattleLog {
  battleId: string;
  entries: BattleLogEntry[];
  startedAt: number;
  endedAt: number | null;
}

// ─── Inference ────────────────────────────────────────────────

export interface InferenceRequest {
  prompt: string;
  maxTokens: number;
  temperature: number;
}

export interface InferenceResponse {
  reasoning: string;
  action: string;
}

// ─── API Types ────────────────────────────────────────────────

export interface CreateAgentRequest {
  name: string;
  personality: string;
  stats: Omit<Stats, "maxHp">;
  moveIds: string[];
}

export interface QueueBattleRequest {
  agentAId: string;
  agentBId: string;
}

// ─── WebSocket Messages ───────────────────────────────────────

export type WSMessageType =
  | "subscribe"
  | "unsubscribe"
  | "battle_event"
  | "error";

export interface WSMessage {
  type: WSMessageType;
  payload: Record<string, unknown>;
}
