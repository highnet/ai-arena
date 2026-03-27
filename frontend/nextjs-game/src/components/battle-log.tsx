"use client";

import type { BattleEvent } from "@/hooks/useBattleSocket";

interface BattleLogProps {
  entries: Record<string, unknown>[];
  events: BattleEvent[];
  winnerName?: string;
}

export function BattleLog({ entries, events, winnerName }: BattleLogProps) {
  // Show turn-level log entries (from polled logJson or persisted data)
  const turnItems = entries.map((e, i) => ({
    key: `log-${i}`,
    turn: (e.turn as number) || i + 1,
    content: formatLogEntry(e),
  }));

  // Also show any live reasoning/damage events that aren't from turns
  const extraEvents = events
    .filter((e) => e.type === "battle.start" || e.type === "battle.end")
    .map((e, i) => ({
      key: `event-${i}`,
      turn: e.turn,
      content: formatEvent(e),
    }));

  const allItems = [...extraEvents.filter(e => e.turn === 0), ...turnItems, ...extraEvents.filter(e => e.turn !== 0)];

  // Append winner line at the end of replay
  if (winnerName) {
    allItems.push({
      key: "winner",
      turn: 0,
      content: `🏆 Battle ended! Winner: ${winnerName}`,
    });
  }

  return (
    <div className="p-4">
      <h3 className="text-xs text-gray-500 font-semibold mb-2">BATTLE LOG</h3>
      {allItems.length === 0 ? (
        <p className="text-xs text-gray-600">No events yet...</p>
      ) : (
        <div className="space-y-1">
          {allItems.map((item) => (
            <div key={item.key} className="text-xs flex gap-2 animate-slide-up">
              <span className="text-gray-600 font-mono w-8 shrink-0">T{item.turn}</span>
              <span className="text-gray-300">{item.content}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatLogEntry(entry: Record<string, unknown>): string {
  const agentA = entry.agentA as Record<string, unknown> | undefined;
  const agentB = entry.agentB as Record<string, unknown> | undefined;
  const parts: string[] = [];

  if (agentA) {
    const name = (agentA.name as string) || "Agent A";
    parts.push(`${name}: ${agentA.move} (${agentA.damage} dmg) — "${agentA.reasoning}"`);
  }
  if (agentB) {
    const name = (agentB.name as string) || "Agent B";
    parts.push(`${name}: ${agentB.move} (${agentB.damage} dmg) — "${agentB.reasoning}"`);
  }

  return parts.join(" | ");
}

function formatEvent(event: BattleEvent): string {
  switch (event.type) {
    case "battle.start":
      return `⚔️ Battle started!`;
    case "battle.end":
      return `🏆 Battle ended! Winner: ${event.payload.winnerName || "Draw"}`;
    default:
      return JSON.stringify(event.payload);
  }
}
