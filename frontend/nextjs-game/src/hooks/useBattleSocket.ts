"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface BattleEvent {
  type: string;
  turn: number;
  timestamp: number;
  payload: Record<string, unknown>;
}

/**
 * Hook to subscribe to battle events via polling.
 * Converts the per-turn logJson entries into granular events that
 * the BattleViewer / AgentPanel components can consume.
 */
export function useBattleSocket(battleId: string | null) {
  const [events, setEvents] = useState<BattleEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [battleStatus, setBattleStatus] = useState<string>("pending");
  const seenTurnsRef = useRef(0);

  const connect = useCallback(() => {
    if (!battleId) return;
    seenTurnsRef.current = 0;

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/battles/${battleId}`);
        if (!res.ok) return;
        const data = await res.json();
        setBattleStatus(data.status);

        if (data.logJson) {
          try {
            const log = JSON.parse(data.logJson);
            if (!Array.isArray(log)) return;

            // Only process new turns since last poll
            if (log.length > seenTurnsRef.current) {
              const newEntries = log.slice(seenTurnsRef.current);
              seenTurnsRef.current = log.length;
              const ts = Date.now();

              const newEvents: BattleEvent[] = [];

              for (const entry of newEntries) {
                const turn = entry.turn as number;
                const agentA = entry.agentA as Record<string, unknown> | undefined;
                const agentB = entry.agentB as Record<string, unknown> | undefined;

                // Emit reasoning events
                if (agentA) {
                  newEvents.push({
                    type: "battle.reasoning",
                    turn,
                    timestamp: ts,
                    payload: {
                      agentName: agentA.name || "Agent A",
                      reasoning: agentA.reasoning || "",
                      move: agentA.move || "",
                    },
                  });
                }
                if (agentB) {
                  newEvents.push({
                    type: "battle.reasoning",
                    turn,
                    timestamp: ts,
                    payload: {
                      agentName: agentB.name || "Agent B",
                      reasoning: agentB.reasoning || "",
                      move: agentB.move || "",
                    },
                  });
                }

                // Emit damage events
                if (agentA) {
                  newEvents.push({
                    type: "battle.damage",
                    turn,
                    timestamp: ts,
                    payload: {
                      attackerName: agentA.name || "Agent A",
                      defenderName: agentB?.name || "Agent B",
                      move: agentA.move,
                      damage: agentA.damage,
                      remainingHp: agentB?.hpAfter,
                    },
                  });
                }
                if (agentB) {
                  newEvents.push({
                    type: "battle.damage",
                    turn,
                    timestamp: ts,
                    payload: {
                      attackerName: agentB.name || "Agent B",
                      defenderName: agentA?.name || "Agent A",
                      move: agentB.move,
                      damage: agentB.damage,
                      remainingHp: agentA?.hpAfter,
                    },
                  });
                }

                // Emit a composite turn event too (for the log)
                newEvents.push({
                  type: "battle.turn",
                  turn,
                  timestamp: ts,
                  payload: entry as Record<string, unknown>,
                });
              }

              setEvents((prev) => [...prev, ...newEvents]);
            }
          } catch {
            // Ignore parse errors
          }
        }
        if (data.status === "completed" || data.status === "error") {
          clearInterval(pollInterval);
        }
      } catch {
        // Ignore fetch errors
      }
    }, 2000);

    setConnected(true);

    return () => {
      clearInterval(pollInterval);
      setConnected(false);
    };
  }, [battleId]);

  useEffect(() => {
    setEvents([]);
    seenTurnsRef.current = 0;
    const cleanup = connect();
    return () => cleanup?.();
  }, [connect]);

  return { events, connected, battleStatus };
}
