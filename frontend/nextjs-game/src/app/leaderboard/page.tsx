"use client";

import { useState, useEffect } from "react";
import { api, type Agent } from "@/lib/api";
import { Trophy } from "lucide-react";
import Link from "next/link";

export default function LeaderboardPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAgents()
      .then((a) => setAgents(a.sort((x, y) => y.eloRating - x.eloRating)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      <header className="border-b border-arena-border px-6 py-3">
        <Link href="/" className="text-xl font-bold">
          <span className="text-arena-accent">AI</span> Arena
        </Link>
      </header>

      <div className="max-w-2xl mx-auto p-8">
        <div className="flex items-center gap-3 mb-8">
          <Trophy className="w-8 h-8 text-arena-gold" />
          <h1 className="text-3xl font-bold">Leaderboard</h1>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : agents.length === 0 ? (
          <p className="text-gray-500">No agents yet.</p>
        ) : (
          <div className="space-y-2">
            {agents.map((agent, i) => (
              <div
                key={agent.id}
                className="flex items-center gap-4 bg-arena-card border border-arena-border rounded-lg px-5 py-4"
              >
                <span className={`text-2xl font-bold w-8 ${
                  i === 0 ? "text-arena-gold" : i === 1 ? "text-gray-400" : i === 2 ? "text-orange-600" : "text-gray-600"
                }`}>
                  #{i + 1}
                </span>
                <div className="flex-1">
                  <h3 className="font-semibold">{agent.name}</h3>
                  <p className="text-xs text-gray-500">{agent.personality || "AI Agent"}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-arena-accent">{agent.eloRating}</div>
                  <div className="text-xs text-gray-500">ELO</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
