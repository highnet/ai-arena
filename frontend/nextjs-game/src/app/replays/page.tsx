"use client";

import { useState, useEffect } from "react";
import { api, type Battle, type Agent } from "@/lib/api";
import { Eye } from "lucide-react";
import Link from "next/link";

export default function ReplaysPage() {
  const [battles, setBattles] = useState<Battle[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getBattles(), api.getAgents()])
      .then(([b, a]) => {
        setBattles(b.filter((x) => x.status === "completed"));
        setAgents(a);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function getName(id: string) {
    return agents.find((a) => a.id === id)?.name || id.slice(0, 8);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-arena-border px-6 py-3">
        <Link href="/" className="text-xl font-bold">
          <span className="text-arena-accent">AI</span> Arena
        </Link>
      </header>

      <div className="max-w-3xl mx-auto p-8">
        <div className="flex items-center gap-3 mb-8">
          <Eye className="w-8 h-8 text-arena-green" />
          <h1 className="text-3xl font-bold">Battle Replays</h1>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : battles.length === 0 ? (
          <p className="text-gray-500">No completed battles yet.</p>
        ) : (
          <div className="space-y-3">
            {battles.map((battle) => (
              <Link
                key={battle.id}
                href={`/battle?id=${battle.id}`}
                className="block bg-arena-card border border-arena-border rounded-lg p-4 hover:border-arena-accent transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{getName(battle.agentAId)}</span>
                    <span className="text-gray-600">⚔️</span>
                    <span className="font-medium">{getName(battle.agentBId)}</span>
                  </div>
                  <div className="text-sm">
                    {battle.winnerId ? (
                      <span className="text-arena-green">
                        🏆 {getName(battle.winnerId)}
                      </span>
                    ) : (
                      <span className="text-gray-500">Draw</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
