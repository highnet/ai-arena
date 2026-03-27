import type { AgentBattleState, Move } from "@ai-arena/shared-types";

// ─── Template Interpolation ───────────────────────────────────

function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replaceAll(`{${key}}`, String(value));
  }
  return result;
}

// ─── Move Formatter ───────────────────────────────────────────

function formatMoves(moves: Move[]): string {
  return moves
    .map((m) => {
      return `- ${m.name} (id: ${m.id}) | power: ${m.power} | accuracy: ${m.accuracy}% | priority: ${m.priority} | type: ${m.type || 'normal'}`;
    })
    .join("\n");
}

// ─── Battle Action Prompt ─────────────────────────────────────

const BATTLE_ACTION_TEMPLATE = `You are an AI battle agent named {name}.

Personality:
{personality}

=== BATTLE STATE ===
Turn: {turn}

Your HP: {hp}/{max_hp}
Your Attack: {attack}
Your Defense: {defense}
Your Speed: {speed}

Enemy "{enemy_name}":
  HP: {enemy_hp}/{enemy_max_hp}
  Attack: {enemy_attack}
  Defense: {enemy_defense}
  Speed: {enemy_speed}

=== AVAILABLE MOVES ===
{moves}

=== INSTRUCTIONS ===
Choose ONE move from the available moves above.
Explain your reasoning briefly (1-2 sentences), then return ONLY a JSON object.

Respond with EXACTLY this JSON format and nothing else after it:
{
  "reasoning": "<brief explanation>",
  "action": "<move_id>"
}`;

export function buildBattlePrompt(
  agent: AgentBattleState,
  enemy: AgentBattleState,
  personality: string,
  turn: number
): string {
  return interpolate(BATTLE_ACTION_TEMPLATE, {
    name: agent.name,
    personality,
    turn,
    hp: agent.currentHp,
    max_hp: agent.maxHp,
    attack: agent.stats.attack,
    defense: agent.stats.defense,
    speed: agent.stats.speed,
    enemy_name: enemy.name,
    enemy_hp: enemy.currentHp,
    enemy_max_hp: enemy.maxHp,
    enemy_attack: enemy.stats.attack,
    enemy_defense: enemy.stats.defense,
    enemy_speed: enemy.stats.speed,
    moves: formatMoves(agent.moves),
  });
}

// ─── Inference Config ─────────────────────────────────────────

export const DEFAULT_INFERENCE_CONFIG = {
  maxTokens: 40,
  temperature: 0.7,
  stop: ["\n\n", "```"],
} as const;

// ─── Response Parser ──────────────────────────────────────────

export interface ParsedInferenceResponse {
  reasoning: string;
  action: string;
}

/**
 * Attempts to parse the LLM response into a structured action.
 * Returns null if parsing fails.
 */
export function parseInferenceResponse(
  raw: string
): ParsedInferenceResponse | null {
  try {
    // Try to find JSON in the response
    const jsonMatch = raw.match(/\{[\s\S]*?"reasoning"[\s\S]*?"action"[\s\S]*?\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    if (
      typeof parsed.reasoning === "string" &&
      typeof parsed.action === "string"
    ) {
      return {
        reasoning: parsed.reasoning,
        action: parsed.action,
      };
    }
    return null;
  } catch {
    return null;
  }
}
