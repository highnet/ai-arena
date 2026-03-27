const API_BASE = "/api";

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export interface Agent {
  id: string;
  name: string;
  personality: string;
  stats: Record<string, number>;
  moves: Array<{ id: string; name: string; power: number; accuracy: number; priority: number; type?: string }>;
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

export const api = {
  getAgents: () => fetcher<Agent[]>("/agents"),
  getAgent: (id: string) => fetcher<Agent>(`/agents/${id}`),
  getBattles: () => fetcher<Battle[]>("/battles"),
  getBattle: (id: string) => fetcher<Battle>(`/battles/${id}`),
};
