"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { moveApi, type MoveData } from "@/lib/api";
import { useState } from "react";
import { Plus, Trash2, Edit2, Zap } from "lucide-react";

const MOVE_TYPES = ["normal", "fire", "ice", "lightning", "dark", "nature"];

const TYPE_COLORS: Record<string, string> = {
  normal: "bg-gray-500/20 text-gray-300",
  fire: "bg-red-500/20 text-red-400",
  ice: "bg-cyan-500/20 text-cyan-400",
  lightning: "bg-yellow-500/20 text-yellow-400",
  dark: "bg-purple-500/20 text-purple-400",
  nature: "bg-green-500/20 text-green-400",
};

export default function MovesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editMove, setEditMove] = useState<MoveData | null>(null);
  const [formName, setFormName] = useState("");
  const [formPower, setFormPower] = useState(20);
  const [formAccuracy, setFormAccuracy] = useState(90);
  const [formPriority, setFormPriority] = useState(0);
  const [formType, setFormType] = useState("normal");
  const [formDescription, setFormDescription] = useState("");

  const { data: moves = [], isLoading } = useQuery({
    queryKey: ["moves"],
    queryFn: moveApi.getAll,
  });

  const createMutation = useMutation({
    mutationFn: (data: Omit<MoveData, "id">) => moveApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["moves"] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<MoveData, "id"> }) =>
      moveApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["moves"] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: moveApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["moves"] }),
  });

  function resetForm() {
    setShowForm(false);
    setEditMove(null);
    setFormName("");
    setFormPower(20);
    setFormAccuracy(90);
    setFormPriority(0);
    setFormType("normal");
    setFormDescription("");
  }

  function openEdit(move: MoveData) {
    setEditMove(move);
    setFormName(move.name);
    setFormPower(move.power);
    setFormAccuracy(move.accuracy);
    setFormPriority(move.priority);
    setFormType(move.type || "normal");
    setFormDescription(move.description || "");
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      name: formName,
      power: formPower,
      accuracy: formAccuracy,
      priority: formPriority,
      type: formType,
      description: formDescription || undefined,
    };
    if (editMove) {
      updateMutation.mutate({ id: editMove.id, data });
    } else {
      createMutation.mutate(data);
    }
  }

  // Group moves by type
  const grouped = moves.reduce<Record<string, MoveData[]>>((acc, m) => {
    const t = m.type || "normal";
    if (!acc[t]) acc[t] = [];
    acc[t].push(m);
    return acc;
  }, {});

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Moves</h1>
          <p className="text-gray-400 text-sm">
            Define the move pool that agents can pick from
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-arena-accent rounded-lg text-sm hover:bg-arena-accent-hover transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Move
        </button>
      </div>

      {/* Move Form */}
      {showForm && (
        <div className="bg-arena-card border border-arena-border rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">
            {editMove ? "Edit Move" : "Create Move"}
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
                <label className="block text-sm text-gray-400 mb-1">Type</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value)}
                  className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                >
                  {MOVE_TYPES.map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Power</label>
                <input
                  type="number"
                  value={formPower}
                  onChange={(e) => setFormPower(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                  min={0} max={100}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Accuracy %</label>
                <input
                  type="number"
                  value={formAccuracy}
                  onChange={(e) => setFormAccuracy(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                  min={0} max={100}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Priority</label>
                <input
                  type="number"
                  value={formPriority}
                  onChange={(e) => setFormPriority(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                  min={-5} max={5}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="w-full px-3 py-2 bg-arena-bg border border-arena-border rounded-lg text-sm"
                rows={2}
                placeholder="Optional flavor text..."
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="px-4 py-2 bg-arena-accent rounded-lg text-sm hover:bg-arena-accent-hover transition-colors disabled:opacity-50"
              >
                {isPending ? "Saving..." : editMove ? "Update Move" : "Create Move"}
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

      {/* Move List by Type */}
      {isLoading ? (
        <p className="text-gray-500">Loading moves...</p>
      ) : moves.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No moves defined yet. Create your first move!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([type, typeMoves]) => (
              <div key={type}>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5" />
                  {type} ({typeMoves.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {typeMoves.map((move) => (
                    <div
                      key={move.id}
                      className="bg-arena-card border border-arena-border rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{move.name}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded ${TYPE_COLORS[move.type] || TYPE_COLORS.normal}`}>
                          {move.type}
                        </span>
                      </div>
                      {move.description && (
                        <p className="text-xs text-gray-500 mb-3">{move.description}</p>
                      )}
                      <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                        <div className="text-center">
                          <div className="text-gray-500">POW</div>
                          <div className="font-medium">{move.power}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-gray-500">ACC</div>
                          <div className="font-medium">{move.accuracy}%</div>
                        </div>
                        <div className="text-center">
                          <div className="text-gray-500">PRI</div>
                          <div className="font-medium">{move.priority}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(move)}
                          className="flex items-center gap-1 text-xs text-gray-400 hover:text-white"
                        >
                          <Edit2 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${move.name}"?`)) deleteMutation.mutate(move.id);
                          }}
                          className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
