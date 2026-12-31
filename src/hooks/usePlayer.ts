import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SKILL_LEVELS, GOALS } from "@/pages/player-portal/constants";
import type { PlayerRow, PlayerStatsRow, PlayerProgressRow, CreatePlayerData, SaveCharacterData, AwardProgressData } from "@/pages/player-portal/types";

const STAT_KEYS = ["mentality", "strength", "reflexes", "skill", "consistency", "recovery"];

export function calcOvr(s: Record<string, number> | null): number {
  if (!s) return 0;
  const vals = STAT_KEYS.map(k => (s[k] as number) || 0);
  return Math.round(vals.reduce((a, b) => a + b, 0) / 6);
}

export function buildInitialStats(skillId: string, selectedGoals: string[]): Record<string, number> {
  const base = SKILL_LEVELS.find(s => s.id === skillId)?.rating || 50;
  const stats: Record<string, number> = { mentality: base, strength: base, reflexes: base, skill: base, consistency: base, recovery: base };
  selectedGoals.forEach(gid => {
    const g = GOALS.find(x => x.id === gid);
    if (g) stats[g.stat] = Math.min(99, stats[g.stat] + 8);
  });
  return stats;
}

export function usePlayer(userId: string | undefined) {
  const [player, setPlayer] = useState<PlayerRow | null>(null);
  const [stats, setStats] = useState<PlayerStatsRow | null>(null);
  const [progress, setProgress] = useState<PlayerProgressRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const [p, s, pr] = await Promise.all([
        supabase.from("players").select("*").eq("id", userId).single(),
        supabase.from("player_stats").select("*").eq("player_id", userId).single(),
        supabase.from("player_progress").select("*").eq("player_id", userId).single(),
      ]);
      if (p.error) throw new Error(p.error.message);
      if (s.error) throw new Error(s.error.message);
      if (pr.error) throw new Error(pr.error.message);
      setPlayer(p.data as unknown as PlayerRow);
      setStats(s.data as unknown as PlayerStatsRow);
      setProgress(pr.data as unknown as PlayerProgressRow);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  const createPlayer = async (data: CreatePlayerData) => {
    const [r1, r2, r3] = await Promise.all([
      supabase.from("players").insert({
        id: userId!,
        handle: data.name,
        sport: data.sport,
        position: data.position,
        age_group: data.ageGroup,
        skill_level: data.skillLevel,
        goals: data.goals,
        jersey_number: data.jersey,
        jersey_color: data.jColor,
        skin_tone: data.skin,
        hair_color: data.hair,
        onboarding_complete: true,
      } as any),
      supabase.from("player_stats").insert({
        player_id: userId!,
        ...data.stats,
      } as any),
      supabase.from("player_progress").insert({
        player_id: userId!,
        credits: 150,
        xp: 0,
        level: 1,
        tournament_wins: 0,
      } as any),
    ]);
    const err = r1.error || r2.error || r3.error;
    if (!err) await load();
    return err ? { error: err.message } : { success: true };
  };

  const saveCharacter = async ({ jerseyNumber, jerseyColor, skinTone, hairColor }: SaveCharacterData) => {
    const { error } = await supabase.from("players").update({
      jersey_number: jerseyNumber,
      jersey_color: jerseyColor,
      skin_tone: skinTone,
      hair_color: hairColor,
    } as any).eq("id", userId!);
    if (!error) await load();
    return error ? { error: error.message } : { success: true };
  };

  const upgradeStat = async (statKey: string) => {
    if (!progress || progress.credits < 10) return { error: "Not enough credits" };
    if (!stats || (stats[statKey] as number) >= 99) return { error: "Already maxed" };
    await Promise.all([
      supabase.from("player_progress").update({ credits: progress.credits - 10 } as any).eq("player_id", userId!),
      supabase.from("player_stats").update({ [statKey]: (stats[statKey] as number) + 1 } as any).eq("player_id", userId!),
    ]);
    await load();
    return { success: true };
  };

  const awardProgress = async ({ credits, xp, statKey }: AwardProgressData) => {
    const cur = progress?.xp || 0;
    const lvl = progress?.level || 1;
    const need = lvl * 120;
    const newXp = cur + xp;
    const newLvl = newXp >= need ? lvl + 1 : lvl;
    const p1 = supabase.from("player_progress").update({
      credits: (progress?.credits || 0) + credits,
      xp: newXp,
      level: newLvl,
    } as any).eq("player_id", userId!);
    
    if (statKey && stats) {
      const p2 = supabase.from("player_stats").update({
        [statKey]: Math.min(99, ((stats[statKey] as number) || 0) + 1),
      } as any).eq("player_id", userId!);
      await Promise.all([p1, p2]);
    } else {
      await p1;
    }
    await load();
    return { leveledUp: newLvl > lvl };
  };

  const recordWin = async (creditsAwarded: number) => {
    await supabase.from("player_progress").update({
      credits: (progress?.credits || 0) + creditsAwarded,
      tournament_wins: (progress?.tournament_wins || 0) + 1,
    } as any).eq("player_id", userId!);
    await load();
  };

  const spendCredits = async (amount: number) => {
    if ((progress?.credits || 0) < amount) return { error: "Insufficient credits" };
    await supabase.from("player_progress").update({
      credits: progress!.credits - amount,
    } as any).eq("player_id", userId!);
    await load();
    return { success: true };
  };

  return {
    player, stats, progress, loading, error,
    ovr: calcOvr(stats as unknown as Record<string, number>),
    createPlayer, saveCharacter, upgradeStat,
    awardProgress, recordWin, spendCredits,
    reload: load,
  };
}
