"use client";

import { useEffect, useRef, useState } from "react";
import { useBattleSocket, type BattleEvent } from "@/hooks/useBattleSocket";
import type { Agent, Battle } from "@/lib/api";
import { AgentPanel } from "./agent-panel";
import { BattleLog } from "./battle-log";
import { ArenaScene } from "./arena-scene";
import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";

interface BattleViewerProps {
  battle: Battle;
  agentA: Agent | null;
  agentB: Agent | null;
}

export function BattleViewer({ battle, agentA, agentB }: BattleViewerProps) {
  // --- Live polling for active / pending battles ---
  const isLive = battle.status === "active" || battle.status === "pending";
  const { events, connected, battleStatus } = useBattleSocket(
    isLive ? battle.id : null
  );

  // --- Parse full log from the persisted battle data ---
  let allLogEntries: Record<string, unknown>[] = [];
  if (battle.logJson) {
    try {
      allLogEntries = JSON.parse(battle.logJson);
    } catch {
      /* ignore */
    }
  }

  // For live battles, prefer the events stream (may be ahead of persisted data)
  const turnEvents = events.filter((e) => e.type === "battle.turn");
  const liveLog = turnEvents.length > 0 ? turnEvents.map((e) => e.payload) : allLogEntries;

  // --- Replay state (only for completed battles) ---
  const isCompleted = !isLive && battle.status === "completed";
  const [replayIndex, setReplayIndex] = useState(-1); // -1 = not started
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset replay when battle changes
  useEffect(() => {
    setReplayIndex(-1);
    setPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [battle.id]);

  // Auto-start replay when a completed battle is selected
  useEffect(() => {
    if (isCompleted && allLogEntries.length > 0 && replayIndex === -1) {
      setReplayIndex(0);
      setPlaying(true);
    }
  }, [isCompleted, allLogEntries.length, battle.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Replay timer
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!playing || !isCompleted) return;

    timerRef.current = setInterval(() => {
      setReplayIndex((prev) => {
        const next = prev + 1;
        if (next >= allLogEntries.length) {
          setPlaying(false);
          return allLogEntries.length; // stay at end
        }
        return next;
      });
    }, 1200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, isCompleted, allLogEntries.length]);

  // --- Determine the visible slice of log data ---
  let visibleLog: Record<string, unknown>[];
  let displayStatus: string;

  if (isLive) {
    visibleLog = liveLog;
    displayStatus = battleStatus || battle.status;
  } else if (isCompleted) {
    // During replay, only show turns up to replayIndex
    const idx = Math.max(0, Math.min(replayIndex, allLogEntries.length));
    visibleLog = allLogEntries.slice(0, idx + 1);
    displayStatus = replayIndex >= allLogEntries.length ? "completed" : "replaying";
  } else {
    visibleLog = allLogEntries;
    displayStatus = battle.status;
  }

  // --- Compute HP from the visible log ---
  const maxHpA = agentA?.stats.hp ?? 100;
  const maxHpB = agentB?.stats.hp ?? 100;
  let currentHpA = maxHpA;
  let currentHpB = maxHpB;

  if (visibleLog.length > 0) {
    const last = visibleLog[visibleLog.length - 1];
    const la = last.agentA as Record<string, unknown> | undefined;
    const lb = last.agentB as Record<string, unknown> | undefined;
    if (la && typeof la.hpAfter === "number") currentHpA = la.hpAfter;
    if (lb && typeof lb.hpAfter === "number") currentHpB = lb.hpAfter;
  }

  // If replay hasn't started yet (index -1) show full HP
  if (isCompleted && replayIndex < 0) {
    currentHpA = maxHpA;
    currentHpB = maxHpB;
  }

  const replayDone = isCompleted && replayIndex >= allLogEntries.length;

  return (
    <div className="flex-1 flex flex-col">
      {/* Battle status bar */}
      <div className="px-6 py-2 border-b border-arena-border flex items-center justify-between text-sm">
        <span className="text-gray-400">
          Battle: <span className="text-white font-mono">{battle.id.slice(0, 12)}</span>
        </span>

        <div className="flex items-center gap-3">
          {/* Replay controls for completed battles */}
          {isCompleted && allLogEntries.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500 mr-1">
                Turn {Math.min(Math.max(replayIndex + 1, 0), allLogEntries.length)}/{allLogEntries.length}
              </span>
              <button
                onClick={() => { setReplayIndex(-1); setPlaying(false); setTimeout(() => { setReplayIndex(0); setPlaying(true); }, 50); }}
                className="p-1 rounded hover:bg-arena-border text-gray-400 hover:text-white transition-colors"
                title="Restart replay"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="p-1 rounded hover:bg-arena-border text-gray-400 hover:text-white transition-colors"
                title={playing ? "Pause" : "Play"}
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => { setReplayIndex(allLogEntries.length); setPlaying(false); }}
                className="p-1 rounded hover:bg-arena-border text-gray-400 hover:text-white transition-colors"
                title="Skip to end"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <span className={`px-2 py-0.5 rounded text-xs ${
            displayStatus === "active" ? "bg-blue-500/10 text-blue-400 animate-pulse" :
            displayStatus === "replaying" ? "bg-purple-500/10 text-purple-400 animate-pulse" :
            displayStatus === "completed" ? "bg-green-500/10 text-green-400" :
            "bg-yellow-500/10 text-yellow-400"
          }`}>
            {displayStatus === "replaying" ? "▶ REPLAY" : displayStatus}
            {isLive && connected && " · LIVE"}
          </span>
        </div>
      </div>

      {/* Main battle area */}
      <div className="flex-1 flex">
        {/* Agent A Panel */}
        <div className="w-72 border-r border-arena-border">
          <AgentPanel
            agent={agentA}
            side="left"
            currentHp={currentHpA}
            maxHp={maxHpA}
            reasoning={getLatestAgentReasoning(visibleLog, "agentA")}
          />
        </div>

        {/* Center - 3D Arena */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 relative">
            <ArenaScene
              agentA={agentA}
              agentB={agentB}
              battleActive={displayStatus === "active" || displayStatus === "replaying"}
            />
          </div>

          {/* Battle Log */}
          <div className="h-48 border-t border-arena-border overflow-auto">
            <BattleLog
              entries={visibleLog as Record<string, unknown>[]}
              events={isLive ? events : []}
              winnerName={replayDone ? getWinnerName(battle, agentA, agentB) : undefined}
            />
          </div>
        </div>

        {/* Agent B Panel */}
        <div className="w-72 border-l border-arena-border">
          <AgentPanel
            agent={agentB}
            side="right"
            currentHp={currentHpB}
            maxHp={maxHpB}
            reasoning={getLatestAgentReasoning(visibleLog, "agentB")}
          />
        </div>
      </div>
    </div>
  );
}

function getLatestAgentReasoning(
  logEntries: Record<string, unknown>[],
  agentKey: "agentA" | "agentB"
): string {
  if (logEntries.length === 0) return "";
  const last = logEntries[logEntries.length - 1];
  const agentData = last[agentKey] as Record<string, unknown> | undefined;
  if (agentData && agentData.reasoning) {
    return String(agentData.reasoning);
  }
  return "Waiting for inference...";
}

function getWinnerName(
  battle: Battle,
  agentA: Agent | null,
  agentB: Agent | null
): string | undefined {
  if (!battle.winnerId) return "Draw";
  if (battle.winnerId === agentA?.id) return agentA?.name;
  if (battle.winnerId === agentB?.id) return agentB?.name;
  return undefined;
}
