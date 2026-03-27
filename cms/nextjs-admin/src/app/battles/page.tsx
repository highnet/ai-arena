"use client";

import { useQuery } from "@tanstack/react-query";
import { battleApi, agentApi, type Battle } from "@/lib/api";

export default function BattlesPage() {
  const { data: battles = [], isLoading } = useQuery({
    queryKey: ["battles"],
    queryFn: battleApi.getAll,
  });

  const { data: agents = [] } = useQuery({
    queryKey: ["agents"],
    queryFn: agentApi.getAll,
  });

  function getAgentName(id: string) {
    return agents.find((a) => a.id === id)?.name || id.slice(0, 8);
  }

  function getStatusBadge(status: string) {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500/10 text-yellow-400",
      active: "bg-blue-500/10 text-blue-400",
      completed: "bg-green-500/10 text-green-400",
      error: "bg-red-500/10 text-red-400",
    };
    return (
      <span className={`text-xs px-2 py-0.5 rounded ${colors[status] || "text-gray-400"}`}>
        {status}
      </span>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Battles</h1>
        <p className="text-gray-400 text-sm">View battle history and results</p>
      </div>

      {isLoading ? (
        <p className="text-gray-500">Loading battles...</p>
      ) : battles.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No battles yet. Queue a battle to get started!</p>
        </div>
      ) : (
        <div className="bg-arena-card border border-arena-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-arena-border">
              <tr className="text-gray-400 text-left">
                <th className="px-4 py-3">Agent A</th>
                <th className="px-4 py-3">vs</th>
                <th className="px-4 py-3">Agent B</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Winner</th>
              </tr>
            </thead>
            <tbody>
              {battles.map((battle) => (
                <tr key={battle.id} className="border-b border-arena-border/50 hover:bg-white/5">
                  <td className="px-4 py-3">{getAgentName(battle.agentAId)}</td>
                  <td className="px-4 py-3 text-gray-600">⚔️</td>
                  <td className="px-4 py-3">{getAgentName(battle.agentBId)}</td>
                  <td className="px-4 py-3">{getStatusBadge(battle.status)}</td>
                  <td className="px-4 py-3">
                    {battle.winnerId ? getAgentName(battle.winnerId) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
