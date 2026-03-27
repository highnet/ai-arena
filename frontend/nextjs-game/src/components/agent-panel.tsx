"use client";

import type { Agent } from "@/lib/api";

interface AgentPanelProps {
  agent: Agent | null;
  side: "left" | "right";
  currentHp: number;
  maxHp: number;
  reasoning: string;
}

export function AgentPanel({ agent, side, currentHp, maxHp, reasoning }: AgentPanelProps) {
  if (!agent) {
    return (
      <div className="p-4 text-gray-500 text-sm">
        No agent data
      </div>
    );
  }

  const hpPercent = Math.max(0, Math.min(100, (currentHp / maxHp) * 100));
  const hpColor = hpPercent > 60 ? "bg-arena-green" : hpPercent > 30 ? "bg-arena-gold" : "bg-arena-red";

  return (
    <div className="p-4 flex flex-col h-full">
      {/* Agent Header */}
      <div className={`mb-4 ${side === "right" ? "text-right" : ""}`}>
        <h2 className="text-lg font-bold">{agent.name}</h2>
        <p className="text-xs text-gray-500">{agent.personality || "AI Agent"}</p>
        <div className="text-xs text-arena-accent mt-1">ELO: {agent.eloRating}</div>
      </div>

      {/* HP Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>HP</span>
          <span>{currentHp}/{maxHp}</span>
        </div>
        <div className="h-3 bg-arena-bg rounded-full overflow-hidden border border-arena-border">
          <div
            className={`h-full ${hpColor} transition-all duration-500`}
            style={{ width: `${hpPercent}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 text-xs mb-4">
        <div className="bg-arena-bg rounded p-2">
          <span className="text-gray-500">ATK</span>
          <span className="float-right">{agent.stats.attack}</span>
        </div>
        <div className="bg-arena-bg rounded p-2">
          <span className="text-gray-500">DEF</span>
          <span className="float-right">{agent.stats.defense}</span>
        </div>
        <div className="bg-arena-bg rounded p-2">
          <span className="text-gray-500">SPD</span>
          <span className="float-right">{agent.stats.speed}</span>
        </div>
      </div>

      {/* Moves */}
      <div className="mb-4">
        <h3 className="text-xs text-gray-500 mb-2">MOVES</h3>
        <div className="space-y-1">
          {agent.moves.map((move) => (
            <div key={move.id} className="bg-arena-bg rounded px-2 py-1.5 text-xs flex justify-between">
              <span>{move.name}</span>
              <span className="text-gray-500">
                {move.power} pow · {move.accuracy}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reasoning */}
      <div className="flex-1">
        <h3 className="text-xs text-gray-500 mb-2">💭 REASONING</h3>
        <div className="bg-arena-bg rounded p-3 text-xs text-gray-300 leading-relaxed animate-slide-up">
          {reasoning || (
            <span className="text-gray-600 italic">Waiting...</span>
          )}
        </div>
      </div>
    </div>
  );
}
