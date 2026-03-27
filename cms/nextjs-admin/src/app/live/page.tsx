"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agentApi, battleApi } from "@/lib/api";
import { useState } from "react";
import { Swords } from "lucide-react";

export default function LivePage() {
  const queryClient = useQueryClient();
  const [agentAId, setAgentAId] = useState("");
  const [agentBId, setAgentBId] = useState("");

  const { data: agents = [] } = useQuery({
    queryKey: ["agents"],
    queryFn: agentApi.getAll,
  });

  const { data: activeBattles = [] } = useQuery({
    queryKey: ["battles"],
    queryFn: battleApi.getAll,
    refetchInterval: 3000, // Poll for live updates
    select: (data) => data.filter((b) => b.status === "active" || b.status === "pending"),
  });

  const queueMutation = useMutation({
    mutationFn: () => battleApi.queue(agentAId, agentBId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["battles"] });
      setAgentAId("");
      setAgentBId("");
    },
  });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Live Battles</h1>
        <p className="text-gray-400 text-sm">Queue and watch battles in real-time</p>
      </div>

      {/* Queue a Battle */}
      <div className="bg-arena-card border border-arena-border rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Queue New Battle</h2>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-1">Agent A</label>
            <select
              value={agentAId}
              onChange={(e) => setAgentAId(e.target.value)}
              className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
            >
              <option value="">Select agent...</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (ELO: {a.eloRating})
                </option>
              ))}
            </select>
          </div>

          <Swords className="w-6 h-6 text-gray-600 mb-2" />

          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-1">Agent B</label>
            <select
              value={agentBId}
              onChange={(e) => setAgentBId(e.target.value)}
              className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
            >
              <option value="">Select agent...</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (ELO: {a.eloRating})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => queueMutation.mutate()}
            disabled={!agentAId || !agentBId || agentAId === agentBId || queueMutation.isPending}
            className="px-6 py-2 bg-arena-accent rounded-lg text-sm hover:bg-arena-accent-hover disabled:opacity-50 whitespace-nowrap"
          >
            {queueMutation.isPending ? "Queueing..." : "⚔️ Fight!"}
          </button>
        </div>
      </div>

      {/* Active Battles */}
      <h2 className="text-lg font-semibold mb-3">Active Battles</h2>
      {activeBattles.length === 0 ? (
        <p className="text-gray-500 text-sm">No active battles right now.</p>
      ) : (
        <div className="space-y-3">
          {activeBattles.map((battle) => {
            const nameA = agents.find((a) => a.id === battle.agentAId)?.name || "Agent A";
            const nameB = agents.find((a) => a.id === battle.agentBId)?.name || "Agent B";
            return (
              <div
                key={battle.id}
                className="bg-arena-card border border-arena-border rounded-lg p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <span className="font-medium">{nameA}</span>
                  <span className="text-gray-600">⚔️</span>
                  <span className="font-medium">{nameB}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 animate-pulse">
                  {battle.status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
