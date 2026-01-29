const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://world.greenbanaanas.com';

export interface ConflictData {
  active: boolean;
  conflict?: {
    id: number;
    name: string;
    description: string;
    week_start: string;
    week_end: string;
    status: string;
    burner_completions: number;
    common_completions: number;
    territory_at_stake: string;
    territory_name: string;
  };
}

export interface TensionData {
  level: number;
  era: string;
  description: string;
  effects: {
    burner_advantage?: string;
    common_advantage?: string;
    economy?: string;
  };
  visual: {
    bar: string;
    percentage: number;
    label: string;
  };
  history: Array<{
    tension_before: number;
    tension_after: number;
    change_amount: number;
    change_reason: string;
    created_at: string;
  }>;
}

export interface Territory {
  id: number;
  zone_name: string;
  display_name: string;
  controlled_by: 'blob' | 'arb' | 'contested' | 'neutral';
  contested: boolean;
  times_changed_hands: number;
  description?: string;
}

export interface MapData {
  territories: Territory[];
  summary: {
    blob_controlled: number;
    arb_controlled: number;
    contested: number;
    neutral: number;
  };
  ascii: string;
}

export interface LiveStandings {
  active: boolean;
  conflict?: {
    id: number;
    name: string;
    week_start: string;
    week_end: string;
  };
  standings: {
    blob: {
      completions: number;
      weighted_votes: number;
      percentage: number;
    };
    arb: {
      completions: number;
      weighted_votes: number;
      percentage: number;
    };
    total_participants: number;
    leading: 'blob' | 'arb' | 'tied';
  };
}

export interface FactionStats {
  blob: {
    total_wins: number;
    total_losses: number;
    territories_controlled: number;
    current_win_streak: number;
  };
  arb: {
    total_wins: number;
    total_losses: number;
    territories_controlled: number;
    current_win_streak: number;
  };
}

export interface WarReport {
  id: number;
  type: string;
  headline: string;
  narrative: string;
  summary: string;
  perspective: string;
  published_at: string;
}

export async function fetchConflict(): Promise<ConflictData | null> {
  try {
    const res = await fetch(`${API_BASE}/api/conflict/active`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchTension(): Promise<TensionData | null> {
  try {
    const res = await fetch(`${API_BASE}/api/world/tension`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchMap(): Promise<MapData | null> {
  try {
    const res = await fetch(`${API_BASE}/api/world/map`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchLiveStandings(): Promise<LiveStandings | null> {
  try {
    const res = await fetch(`${API_BASE}/api/leaderboard/live`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchFactionStats(): Promise<FactionStats | null> {
  try {
    const res = await fetch(`${API_BASE}/api/leaderboard/faction-stats`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchWarReports(limit = 10): Promise<WarReport[]> {
  try {
    const res = await fetch(`${API_BASE}/api/gazette/war-reports?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.articles || [];
  } catch {
    return [];
  }
}

export async function fetchConflictHistory(limit = 10): Promise<any[]> {
  try {
    const res = await fetch(`${API_BASE}/api/conflict/history?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.conflicts || [];
  } catch {
    return [];
  }
}
