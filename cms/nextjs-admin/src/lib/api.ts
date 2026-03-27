const API_BASE = "/api";

async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// ─── Agent Types ──────────────────────────────────────────────

export interface AgentStats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface MoveData {
  id: string;
  name: string;
  power: number;
  accuracy: number;
  priority: number;
  type: string;
  description?: string;
}

export interface Agent {
  id: string;
  name: string;
  personality: string;
  stats: AgentStats;
  moves: MoveData[];
  eloRating: number;
}

export interface Battle {
  id: string;
  agentAId: string;
  agentBId: string;
  winnerId: string | null;
  status: string;
  logJson: string | null;
}

// ─── Move API ─────────────────────────────────────────────────

export const moveApi = {
  getAll: () => fetcher<MoveData[]>("/moves"),
  get: (id: string) => fetcher<MoveData>(`/moves/${id}`),
  create: (data: Omit<MoveData, "id">) =>
    fetcher<MoveData>("/moves", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Omit<MoveData, "id">) =>
    fetcher<MoveData>(`/moves/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetcher<void>(`/moves/${id}`, { method: "DELETE" }),
};

// ─── Agent API ────────────────────────────────────────────────

export const agentApi = {
  getAll: () => fetcher<Agent[]>("/agents"),
  get: (id: string) => fetcher<Agent>(`/agents/${id}`),
  create: (data: { name: string; personality: string; stats: AgentStats; moveIds: string[] }) =>
    fetcher<Agent>("/agents", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: { name: string; personality: string; stats: AgentStats; moveIds: string[] }) =>
    fetcher<Agent>(`/agents/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetcher<void>(`/agents/${id}`, { method: "DELETE" }),
};

// ─── Battle API ───────────────────────────────────────────────

export const battleApi = {
  getAll: () => fetcher<Battle[]>("/battles"),
  get: (id: string) => fetcher<Battle>(`/battles/${id}`),
  queue: (agentAId: string, agentBId: string) =>
    fetcher<Battle>("/battles", { method: "POST", body: JSON.stringify({ agentAId, agentBId }) }),
};


