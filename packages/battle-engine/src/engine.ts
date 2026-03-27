import type {
    Agent,
    AgentBattleState,
    BattleState,
    BattleEvent,
    BattleLogEntry,
    Move,
} from "@ai-arena/shared-types";

// ─── Random Utilities ─────────────────────────────────────────

/**
 * Returns a random float between min (inclusive) and max (exclusive).
 */
export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// ─── Battle Factory ───────────────────────────────────────────

let battleCounter = 0;

export function createBattleState(
  agentA: Agent,
  agentB: Agent
): BattleState {
  battleCounter++;
  return {
    id: `battle_${Date.now()}_${battleCounter}`,
    turn: 0,
    status: "active",
    agentA: agentToBattleState(agentA),
    agentB: agentToBattleState(agentB),
    winner: null,
  };
}

function agentToBattleState(agent: Agent): AgentBattleState {
  return {
    agentId: agent.id,
    name: agent.name,
    currentHp: agent.stats.hp,
    maxHp: agent.stats.hp,
    stats: { ...agent.stats, maxHp: agent.stats.hp },
    moves: agent.moves.map((m) => ({ ...m })),
  };
}

// ─── Move Validation ──────────────────────────────────────────

export function getAvailableMoves(agent: AgentBattleState): Move[] {
  return agent.moves;
}

export function validateMove(
  agent: AgentBattleState,
  moveId: string
): Move | null {
  const move = agent.moves.find((m) => m.id === moveId);
  if (!move) return null;
  return move;
}

export function fallbackMove(agent: AgentBattleState): Move {
  const available = getAvailableMoves(agent);
  return available[Math.floor(Math.random() * available.length)];
}

// ─── Damage Calculation ───────────────────────────────────────

export function calculateDamage(
  move: Move,
  attackerAttack: number,
  defenderDefense: number
): number {
  const defenseFactor = defenderDefense * randomBetween(0.8, 1.2);
  const raw = move.power + attackerAttack - defenseFactor;
  return Math.max(1, Math.round(raw)); // Minimum 1 damage
}

// ─── Turn Resolution ──────────────────────────────────────────

export interface TurnAction {
  agentId: string;
  moveId: string;
}

export interface TurnResult {
  battleState: BattleState;
  events: BattleEvent[];
  logEntries: BattleLogEntry[];
}

/**
 * Determines turn order based on speed + move priority.
 */
function resolveTurnOrder(
  stateA: AgentBattleState,
  moveA: Move,
  stateB: AgentBattleState,
  moveB: Move
): ["A" | "B", "A" | "B"] {
  const priorityA = stateA.stats.speed + moveA.priority;
  const priorityB = stateB.stats.speed + moveB.priority;

  if (priorityA > priorityB) return ["A", "B"];
  if (priorityB > priorityA) return ["B", "A"];
  // Tie-break: random
  return Math.random() > 0.5 ? ["A", "B"] : ["B", "A"];
}

/**
 * Resolves a full turn given two agent actions.
 * This is the core deterministic simulation step.
 */
export function resolveTurn(
  state: BattleState,
  actionA: TurnAction,
  actionB: TurnAction,
  reasoningA: string = "",
  reasoningB: string = ""
): TurnResult {
  const events: BattleEvent[] = [];
  const logEntries: BattleLogEntry[] = [];
  const now = Date.now();

  // Advance turn
  state.turn += 1;
  const turn = state.turn;

  // Validate moves (fallback if invalid)
  let moveA = validateMove(state.agentA, actionA.moveId);
  if (!moveA) moveA = fallbackMove(state.agentA);

  let moveB = validateMove(state.agentB, actionB.moveId);
  if (!moveB) moveB = fallbackMove(state.agentB);

  // Turn event
  events.push({
    type: "battle.turn",
    turn,
    timestamp: now,
    payload: { turn },
  });

  // Reasoning events
  events.push({
    type: "battle.reasoning",
    turn,
    timestamp: now,
    payload: {
      agentId: state.agentA.agentId,
      agentName: state.agentA.name,
      reasoning: reasoningA,
    },
  });
  events.push({
    type: "battle.reasoning",
    turn,
    timestamp: now + 1,
    payload: {
      agentId: state.agentB.agentId,
      agentName: state.agentB.name,
      reasoning: reasoningB,
    },
  });

  // Determine turn order
  const [first, second] = resolveTurnOrder(
    state.agentA,
    moveA,
    state.agentB,
    moveB
  );

  const order: Array<{
    attacker: AgentBattleState;
    defender: AgentBattleState;
    move: Move;
    reasoning: string;
  }> =
    first === "A"
      ? [
          { attacker: state.agentA, defender: state.agentB, move: moveA, reasoning: reasoningA },
          { attacker: state.agentB, defender: state.agentA, move: moveB, reasoning: reasoningB },
        ]
      : [
          { attacker: state.agentB, defender: state.agentA, move: moveB, reasoning: reasoningB },
          { attacker: state.agentA, defender: state.agentB, move: moveA, reasoning: reasoningA },
        ];

  for (const { attacker, defender, move, reasoning } of order) {
    // Skip if attacker is already KO
    if (attacker.currentHp <= 0) continue;

    // Move event
    events.push({
      type: "battle.move",
      turn,
      timestamp: Date.now(),
      payload: {
        agentId: attacker.agentId,
        agentName: attacker.name,
        move: { ...move },
      },
    });

    // Calculate and apply damage
    const damage = calculateDamage(
      move,
      attacker.stats.attack,
      defender.stats.defense
    );
    defender.currentHp = Math.max(0, defender.currentHp - damage);

    // Damage event
    events.push({
      type: "battle.damage",
      turn,
      timestamp: Date.now(),
      payload: {
        attackerId: attacker.agentId,
        defenderId: defender.agentId,
        damage,
        remainingHp: defender.currentHp,
      },
    });

    // Log entry
    logEntries.push({
      turn,
      agentId: attacker.agentId,
      agentName: attacker.name,
      reasoning,
      moveId: move.id,
      moveName: move.name,
      damage,
    });

    // Check if defender is KO after this action
    if (defender.currentHp <= 0) break;
  }

  // Check victory
  const victory = checkVictory(state);
  if (victory) {
    state.status = "completed";
    state.winner = victory.winnerId;
    events.push({
      type: "battle.end",
      turn,
      timestamp: Date.now(),
      payload: {
        winnerId: victory.winnerId,
        winnerName: victory.winnerName,
        reason: victory.reason,
      },
    });
  }

  return { battleState: state, events, logEntries };
}

// ─── Victory Check ────────────────────────────────────────────

interface VictoryResult {
  winnerId: string | null;
  winnerName: string | null;
  reason: string;
}

export function checkVictory(state: BattleState): VictoryResult | null {
  if (state.agentA.currentHp <= 0 && state.agentB.currentHp <= 0) {
    return { winnerId: null, winnerName: null, reason: "Double KO" };
  }
  if (state.agentA.currentHp <= 0) {
    return {
      winnerId: state.agentB.agentId,
      winnerName: state.agentB.name,
      reason: `${state.agentA.name} was defeated`,
    };
  }
  if (state.agentB.currentHp <= 0) {
    return {
      winnerId: state.agentA.agentId,
      winnerName: state.agentA.name,
      reason: `${state.agentB.name} was defeated`,
    };
  }
  return null;
}

// ─── Max Turns Safety ─────────────────────────────────────────

export const MAX_TURNS = 50;

export function isBattleOver(state: BattleState): boolean {
  if (state.status === "completed") return true;
  if (state.turn >= MAX_TURNS) return true;
  return false;
}
