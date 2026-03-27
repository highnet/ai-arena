export {
  createBattleState,
  getAvailableMoves,
  validateMove,
  fallbackMove,
  calculateDamage,
  resolveTurn,
  checkVictory,
  isBattleOver,
  randomBetween,
  MAX_TURNS,
} from "./engine.js";

export type { TurnAction, TurnResult } from "./engine.js";
