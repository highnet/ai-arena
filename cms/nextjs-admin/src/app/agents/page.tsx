"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { agentApi, moveApi, type Agent, type AgentStats, type MoveData } from "@/lib/api";
import { useState } from "react";
import { Plus, Trash2, Edit2, Check } from "lucide-react";

const DEFAULT_STATS: AgentStats = { hp: 100, attack: 15, defense: 10, speed: 12 };

const TYPE_COLORS: Record<string, string> = {
  normal: "border-gray-600 bg-gray-500/10",
  fire: "border-red-600 bg-red-500/10",
  ice: "border-cyan-600 bg-cyan-500/10",
  lightning: "border-yellow-600 bg-yellow-500/10",
  dark: "border-purple-600 bg-purple-500/10",
  nature: "border-green-600 bg-green-500/10",
};

export default function AgentsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editAgent, setEditAgent] = useState<Agent | null>(null);
  const [formName, setFormName] = useState("");
  const [formPersonality, setFormPersonality] = useState("");
  const [formStats, setFormStats] = useState<AgentStats>(DEFAULT_STATS);
  const [selectedMoveIds, setSelectedMoveIds] = useState<string[]>([]);

  const { data: agents = [], isLoading } = useQuery({
    queryKey: ["agents"],
    queryFn: agentApi.getAll,
  });

  const { data: allMoves = [] } = useQuery({
    queryKey: ["moves"],
    queryFn: moveApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (data: { name: string; personality: string; stats: AgentStats; moveIds: string[] }) =>
      editAgent
        ? agentApi.update(editAgent.id, data)
        : agentApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: agentApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["agents"] }),
  });

  function resetForm() {
    setShowForm(false);
    setEditAgent(null);
    setFormName("");
    setFormPersonality("");
    setFormStats(DEFAULT_STATS);
    setSelectedMoveIds([]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedMoveIds.length === 0) {
      alert("Please select at least one move.");
      return;
    }
    createMutation.mutate({
      name: formName,
      personality: formPersonality,
      stats: formStats,
      moveIds: selectedMoveIds,
    });
  }

  function toggleMove(moveId: string) {
    setSelectedMoveIds((prev) =>
      prev.includes(moveId)
        ? prev.filter((id) => id !== moveId)
        : [...prev, moveId]
    );
  }

  function openEdit(agent: Agent) {
    setEditAgent(agent);
    setFormName(agent.name);
    setFormPersonality(agent.personality);
    setFormStats(agent.stats);
    setSelectedMoveIds(agent.moves.map((m) => m.id));
    setShowForm(true);
  }

  // Group moves by type for the selector
  const movesByType = allMoves.reduce<Record<string, MoveData[]>>((acc, m) => {
    const t = m.type || "normal";
    if (!acc[t]) acc[t] = [];
    acc[t].push(m);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Agents</h1>
          <p className="text-gray-400 text-sm">Create and manage AI battle agents</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-arena-accent rounded-lg text-sm hover:bg-arena-accent-hover transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Agent
        </button>
      </div>

      {/* Agent Form */}
      {showForm && (
        <div className="bg-arena-card border border-arena-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">
            {editAgent ? "Edit Agent" : "Create Agent"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Personality</label>
                <input
                  type="text"
                  value={formPersonality}
                  onChange={(e) => setFormPersonality(e.target.value)}
                  className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                  placeholder="Aggressive, cautious, strategic..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Stats</label>
              <div className="grid grid-cols-4 gap-3">
                {(Object.keys(formStats) as (keyof AgentStats)[]).map((key) => (
                  <div key={key}>
                    <label className="block text-xs text-gray-500 mb-1 capitalize">{key}</label>
                    <input
                      type="number"
                      value={formStats[key]}
                      onChange={(e) =>
                        setFormStats({ ...formStats, [key]: parseInt(e.target.value) || 0 })
                      }
                      className="w-full px-2 py-1 bg-arena-bg border border-arena-border rounded text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">
                Moves
                <span className="text-xs text-gray-600 ml-2">
                  ({selectedMoveIds.length} selected)
                </span>
              </label>
              {allMoves.length === 0 ? (
                <p className="text-xs text-yellow-500">
                  No moves defined yet. Go to the Moves page to create some first.
                </p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(movesByType)
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([type, typeMoves]) => (
                      <div key={type}>
                        <div className="text-xs text-gray-500 uppercase tracking-wider mb-1.5">{type}</div>
                        <div className="flex flex-wrap gap-2">
                          {typeMoves.map((move) => {
                            const selected = selectedMoveIds.includes(move.id);
                            return (
                              <button
                                key={move.id}
                                type="button"
                                onClick={() => toggleMove(move.id)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-all ${
                                  selected
                                    ? `${TYPE_COLORS[move.type] || TYPE_COLORS.normal} border-opacity-100 ring-1 ring-arena-accent`
                                    : "border-arena-border bg-arena-bg text-gray-400 hover:text-white hover:border-gray-500"
                                }`}
                                title={`${move.name} — POW:${move.power} ACC:${move.accuracy}%${move.description ? '\n' + move.description : ''}`}
                              >
                                {selected && <Check className="w-3 h-3 text-arena-accent" />}
                                <span className="font-medium">{move.name}</span>
                                <span className="text-gray-600">{move.power}pw</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-4 py-2 bg-arena-accent rounded-lg text-sm hover:bg-arena-accent-hover transition-colors disabled:opacity-50"
              >
                {createMutation.isPending ? "Saving..." : editAgent ? "Update Agent" : "Save Agent"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-arena-border rounded-lg text-sm text-gray-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Agent List */}
      {isLoading ? (
        <p className="text-gray-500">Loading agents...</p>
      ) : agents.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No agents yet. Create your first agent to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-arena-card border border-arena-border rounded-lg p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{agent.name}</h3>
                <span className="text-sm text-arena-accent">ELO: {agent.eloRating}</span>
              </div>
              <p className="text-xs text-gray-400 mb-3">{agent.personality || "No personality set"}</p>

              <div className="grid grid-cols-4 gap-2 text-xs mb-3">
                <div className="text-center">
                  <div className="text-gray-500">HP</div>
                  <div>{agent.stats.hp}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-500">ATK</div>
                  <div>{agent.stats.attack}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-500">DEF</div>
                  <div>{agent.stats.defense}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-500">SPD</div>
                  <div>{agent.stats.speed}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {agent.moves.map((m) => (
                  <span
                    key={m.id}
                    className={`text-xs px-2 py-0.5 rounded ${TYPE_COLORS[m.type] || TYPE_COLORS.normal}`}
                  >
                    {m.name}
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(agent)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-white"
                >
                  <Edit2 className="w-3 h-3" /> Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this agent?")) deleteMutation.mutate(agent.id);
                  }}
                  className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
