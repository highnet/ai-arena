"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { api, type Agent, type Battle } from "@/lib/api";
import { BattleViewer } from "@/components/battle-viewer";
import { Swords } from "lucide-react";
import Link from "next/link";

export default function BattlePage() {
  const searchParams = useSearchParams();
  const replayId = searchParams.get("id");

  const [battles, setBattles] = useState<Battle[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedBattle, setSelectedBattle] = useState<Battle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [b, a] = await Promise.all([api.getBattles(), api.getAgents()]);
        setBattles(b);
        setAgents(a);

        // Update selectedBattle with fresh data (to get latest logJson / status)
        setSelectedBattle((prev) => {
          // If deep-linked from replays page via ?id=, select that battle
          if (replayId && !prev) {
            const linked = b.find((x) => x.id === replayId);
            if (linked) return linked;
          }
          if (prev) {
            // Keep refreshing the currently selected battle (even if it completed)
            const updated = b.find((x) => x.id === prev.id);
            if (updated) return updated;
          }
          // Only auto-select live battles — never default to a completed one
          const live = b.find((x) => x.status === "active" || x.status === "pending");
          return live || null;
        });
      } catch (e) {
        console.error("Failed to load data:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  function getAgent(id: string) {
    return agents.find((a) => a.id === id);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 animate-pulse">Loading battles...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-arena-border px-6 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          <span className="text-arena-accent">AI</span> Arena
        </Link>
        <div className="flex items-center gap-4">
          <select
            value={selectedBattle?.id || ""}
            onChange={(e) => {
              const b = battles.find((x) => x.id === e.target.value);
              setSelectedBattle(b || null);
            }}
            className="px-3 py-1.5 bg-arena-card border border-arena-border rounded text-sm"
          >
            <option value="">Select battle...</option>
            {battles.map((b) => {
              const aName = getAgent(b.agentAId)?.name || "?";
              const bName = getAgent(b.agentBId)?.name || "?";
              return (
                <option key={b.id} value={b.id}>
                  {aName} vs {bName} ({b.status})
                </option>
              );
            })}
          </select>
        </div>
      </header>

      {/* Battle Content */}
      {selectedBattle ? (
        <BattleViewer
          battle={selectedBattle}
          agentA={getAgent(selectedBattle.agentAId) || null}
          agentB={getAgent(selectedBattle.agentBId) || null}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <Swords className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p>No battles available. Queue one from the CMS.</p>
          </div>
        </div>
      )}
    </div>
  );
}
