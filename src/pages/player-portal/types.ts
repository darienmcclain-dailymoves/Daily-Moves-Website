export interface PlayerRow {
  id: string;
  handle: string | null;
  sport: string | null;
  position: string | null;
  age_group: string | null;
  skill_level: string | null;
  goals: string[] | null;
  jersey_number: string | null;
  jersey_color: string | null;
  skin_tone: string | null;
  hair_color: string | null;
  onboarding_complete: boolean;
  created_at: string;
}

export interface PlayerStatsRow {
  id: string;
  player_id: string;
  mentality: number;
  strength: number;
  reflexes: number;
  skill: number;
  consistency: number;
  recovery: number;
  created_at: string;
  updated_at: string;
  [key: string]: string | number; // index signature for dynamic stat access
}

export interface PlayerProgressRow {
  id: string;
  player_id: string;
  credits: number;
  xp: number;
  level: number;
  tournament_wins: number;
  created_at: string;
  updated_at: string;
}

export interface CreatePlayerData {
  name: string;
  sport: string;
  position: string;
  ageGroup: string;
  skillLevel: string;
  goals: string[];
  jersey: string;
  jColor: string;
  skin: string;
  hair: string;
  stats: Record<string, number>;
}

export interface SaveCharacterData {
  jerseyNumber: string;
  jerseyColor: string;
  skinTone: string;
  hairColor: string;
}

export interface AwardProgressData {
  credits: number;
  xp: number;
  statKey?: string;
}

export interface Room {
  id: string;
  label: string;
  icon: string;
  color: string;
  x: number;
  y: number;
  boosts: string[];
  desc: string;
}

export interface Opponent {
  id: number;
  name: string;
  rating: number;
  img: string;
  prize: string;
  unlockAt: number;
}

export interface Daily {
  id: string;
  label: string;
  desc: string;
  xp: number;
  cr: number;
  stat: string;
  icon: string;
}

export interface StoreItem {
  id: string;
  name: string;
  cost: number;
  icon: string;
  desc: string;
  color: string;
}

export interface Notif {
  msg: string;
  color: string;
}
