import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { B, SPORTS, STATS_LIST, ROOMS, DAILIES, OPPONENTS, STORE_ITEMS, TABS, SKIN_TONES, HAIR_COLORS } from "./constants";
import { calcOvr } from "@/hooks/usePlayer";
import { Character } from "./components/Character";
import { OvrRing } from "./components/OvrRing";
import { PlayerToast } from "./components/Toast";
import { LockerModal } from "./components/LockerModal";
import { TournamentModal } from "./components/TournamentModal";
import { RoomModal } from "./components/RoomModal";
import type { PlayerRow, PlayerStatsRow, PlayerProgressRow, Notif, Room } from "./types";

interface PortalScreenProps {
  db: {
    player: PlayerRow | null;
    stats: PlayerStatsRow | null;
    progress: PlayerProgressRow | null;
    ovr: number;
    upgradeStat: (key: string) => Promise<any>;
    awardProgress: (data: { credits: number; xp: number; statKey?: string }) => Promise<any>;
    recordWin: (credits: number) => Promise<void>;
    spendCredits: (amount: number) => Promise<any>;
    saveCharacter: (data: any) => Promise<any>;
    reload: () => Promise<void>;
  };
  onSignOut: () => void;
}

export function PortalScreen({ db, onSignOut }: PortalScreenProps) {
  const [tab, setTab] = useState("arena");
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [showLocker, setShowLocker] = useState(false);
  const [showTourney, setShowTourney] = useState(false);
  const [notif, setNotif] = useState<Notif | null>(null);
  const [dailyDone, setDailyDone] = useState<string[]>([]);
  const [editName, setEditName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [bounce, setBounce] = useState(false);

  const [localStats, setLocalStats] = useState(db.stats);
  const [localProg, setLocalProg] = useState(db.progress);
  const [localPlayer, setLocalPlayer] = useState(db.player);

  useEffect(() => {
    setLocalStats(db.stats);
    setLocalProg(db.progress);
    setLocalPlayer(db.player);
  }, [db.stats, db.progress, db.player]);

  const ovr = calcOvr(localStats as unknown as Record<string, number>);
  const xpNeeded = (localProg?.level || 1) * 120;
  const xpPct = (((localProg?.xp || 0) % xpNeeded) / xpNeeded) * 100;
  const nextOpp = OPPONENTS.find(o => ovr < o.rating) || OPPONENTS[9];

  const notify = (msg: string, color = B.orange) => {
    setNotif({ msg, color });
    setTimeout(() => setNotif(null), 3200);
  };

  const walkTo = (room: Room) => {
    setPos({ x: room.x, y: room.y });
    setBounce(true);
    setTimeout(() => setBounce(false), 500);
    if (room.id === "locker") { setTimeout(() => setShowLocker(true), 680); return; }
    setTimeout(() => setActiveRoom(room), 700);
  };

  const handleChallengeDone = async (boosts: string[], cr: number, xpAmt: number) => {
    const result = await db.awardProgress({ credits: cr, xp: xpAmt, statKey: boosts[0] });
    if (boosts.length > 1) {
      await db.awardProgress({ credits: 0, xp: 0, statKey: boosts[1] });
    }
    notify(`+${cr} Credits  +${xpAmt} XP 🔥`);
    if (result?.leveledUp) notify("🎉 LEVEL UP!", B.orangeHot);
  };

  const handleUpgrade = async (key: string) => {
    const result = await db.upgradeStat(key);
    if (result?.error) { notify(result.error, "#FF3D3D"); return; }
    const s = STATS_LIST.find(x => x.key === key);
    if (s) notify(`${s.icon} ${s.label} upgraded!`, s.color);
  };

  const completeDaily = async (ch: typeof DAILIES[0]) => {
    if (dailyDone.includes(ch.id)) return;
    setDailyDone(d => [...d, ch.id]);
    const result = await db.awardProgress({ credits: ch.cr, xp: ch.xp, statKey: ch.stat });
    notify(`✅ ${ch.label}! +${ch.cr}cr +${ch.xp}xp`, "#00D4A0");
    if (result?.leveledUp) setTimeout(() => notify("🎉 LEVEL UP!", B.orangeHot), 400);
  };

  const handleWin = async (opp: any) => {
    await db.recordWin(100);
    notify(`🏆 Beat ${opp.name}! +100 Credits`);
  };

  const handleStoreBuy = async (item: typeof STORE_ITEMS[0]) => {
    const result = await db.spendCredits(item.cost);
    if (result?.error) { notify(result.error, "#FF3D3D"); return; }
    notify(`${item.icon} ${item.name} unlocked!`, item.color);
  };

  const handleSaveName = async () => {
    setEditName(false);
    if (!nameInput.trim()) return;
    await supabase.from("players").update({ handle: nameInput } as any).eq("id", localPlayer?.id!);
    await db.reload();
  };

  const playerName = localPlayer?.handle || "ROOKIE";

  return (
    <div style={{ minHeight: "100vh", background: B.black, color: B.white, fontFamily: "'Segoe UI',system-ui,sans-serif", maxWidth: 480, margin: "0 auto", paddingBottom: 88 }}>
      <PlayerToast notif={notif} />

      {/* HEADER */}
      <div style={{ background: `linear-gradient(180deg,#130800 0%,${B.dark} 100%)`, padding: "20px 20px 17px", borderBottom: "1px solid #1E0A00", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: B.orange, boxShadow: `0 0 10px ${B.orange}` }} />
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: B.orange, opacity: 0.4 }} />
              <span style={{ color: B.orange, fontSize: 10, fontWeight: 900, letterSpacing: 3.5, marginLeft: 2 }}>DAILY MOVES</span>
            </div>
            {editName
              ? <input value={nameInput} onChange={e => setNameInput(e.target.value.toUpperCase())}
                  onBlur={handleSaveName} onKeyDown={e => e.key === "Enter" && handleSaveName()}
                  autoFocus maxLength={12}
                  style={{ background: "none", border: "none", borderBottom: `2px solid ${B.orange}`, color: "#fff", fontWeight: 900, fontSize: 22, outline: "none", fontFamily: "inherit", caretColor: B.orange, width: 180 }} />
              : <div style={{ color: "#fff", fontWeight: 900, fontSize: 22, letterSpacing: -0.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}
                  onClick={() => { setNameInput(playerName); setEditName(true); }}>
                  {playerName}<span style={{ fontSize: 10, color: B.muted }}>✎</span>
                </div>
            }
            <div style={{ color: B.muted, fontSize: 11, marginTop: 1 }}>
              {SPORTS.find(s => s.id === localPlayer?.sport)?.icon} {localPlayer?.position} · Lv {localProg?.level || 1} · {localProg?.tournament_wins || 0} Wins
            </div>
          </div>
          <OvrRing val={ovr} />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <div style={{ flex: 1, background: B.card, borderRadius: 11, padding: "9px 13px", border: "1px solid #2A1000" }}>
            <div style={{ color: B.orange, fontSize: 9, fontWeight: 800, letterSpacing: 1.8, marginBottom: 2 }}>CREDITS</div>
            <div style={{ color: "#fff", fontWeight: 900, fontSize: 22, fontVariantNumeric: "tabular-nums" }}>{(localProg?.credits || 0).toLocaleString()}</div>
          </div>
          <div style={{ flex: 2.5, background: B.card, borderRadius: 11, padding: "9px 13px", border: "1px solid #2A1000" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ color: "#8B6FFF", fontSize: 9, fontWeight: 800, letterSpacing: 1 }}>XP · LEVEL {localProg?.level || 1}</span>
              <span style={{ color: B.muted, fontSize: 9 }}>{(localProg?.xp || 0) % xpNeeded}/{xpNeeded}</span>
            </div>
            <div style={{ background: B.xdim, borderRadius: 20, height: 9, overflow: "hidden" }}>
              <div style={{ width: `${xpPct}%`, height: "100%", borderRadius: 20, background: "linear-gradient(90deg,#8B6FFF,#B09FFF)", boxShadow: "0 0 12px #8B6FFF55", transition: "width 0.6s" }} />
            </div>
          </div>
        </div>
      </div>

      {/* TAB BAR */}
      <div style={{ display: "flex", background: B.dark, borderBottom: `1px solid ${B.border}`, position: "sticky", top: 132, zIndex: 40 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ flex: 1, padding: "9px 0 7px", background: "none", border: "none", color: tab === t.key ? B.orange : B.xdim, fontWeight: 800, fontSize: 8.5, cursor: "pointer", letterSpacing: 0.8, textTransform: "uppercase", borderBottom: tab === t.key ? `2.5px solid ${B.orange}` : "2.5px solid transparent", transition: "all 0.2s" }}>
            <div style={{ fontSize: 18, marginBottom: 1 }}>{t.icon}</div>{t.label}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      <div style={{ padding: 16 }}>
        {/* ARENA TAB */}
        {tab === "arena" && (
          <>
            <p style={{ color: B.muted, fontSize: 12, marginBottom: 13, lineHeight: 1.5 }}>Tap a room to enter and unlock daily challenges.</p>
            <div style={{ position: "relative", width: "100%", paddingBottom: "68%", background: "radial-gradient(ellipse at 50% 40%, #1A0700 0%, #0A0400 55%, #050505 100%)", borderRadius: 20, overflow: "hidden", border: "1px solid #2A1000", marginBottom: 14 }}>
              <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} viewBox="0 0 100 68" preserveAspectRatio="none">
                <rect x="6" y="5" width="88" height="58" rx="3" fill="none" stroke="#2A1000" strokeWidth="0.55" />
                <line x1="50" y1="5" x2="50" y2="63" stroke="#2A1000" strokeWidth="0.35" />
                <circle cx="50" cy="34" r="9" fill="none" stroke="#2A1000" strokeWidth="0.35" />
                <circle cx="50" cy="34" r="2.5" fill={`${B.orange}1A`} />
                <rect x="6" y="23" width="20" height="22" fill="none" stroke="#2A1000" strokeWidth="0.35" />
                <rect x="74" y="23" width="20" height="22" fill="none" stroke="#2A1000" strokeWidth="0.35" />
                <ellipse cx="50" cy="34" rx="18" ry="12" fill={`${B.orange}07`} />
              </svg>
              {ROOMS.map(rm => (
                <div key={rm.id} onClick={() => walkTo(rm)} style={{ position: "absolute", left: `${rm.x}%`, top: `${rm.y}%`, transform: "translate(-50%,-50%)", cursor: "pointer", zIndex: 10, textAlign: "center", userSelect: "none" }}>
                  <div style={{ width: 50, height: 50, borderRadius: 14, background: activeRoom?.id === rm.id ? rm.color : "#0E0E0E", border: `2px solid ${activeRoom?.id === rm.id ? rm.color : rm.color + "50"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, margin: "0 auto", boxShadow: activeRoom?.id === rm.id ? `0 0 26px ${rm.color}AA` : `0 0 12px ${rm.color}18`, transition: "all 0.3s" }}>{rm.icon}</div>
                  <div style={{ color: activeRoom?.id === rm.id ? rm.color : `${rm.color}99`, fontSize: 7.5, fontWeight: 800, marginTop: 4, textShadow: "0 2px 8px #000", whiteSpace: "nowrap", letterSpacing: 1 }}>{rm.label.toUpperCase()}</div>
                </div>
              ))}
              <div style={{ position: "absolute", left: `${pos.x}%`, top: `${pos.y}%`, transform: "translate(-50%,-50%)", zIndex: 20, transition: "left 0.75s cubic-bezier(.4,0,.2,1),top 0.75s cubic-bezier(.4,0,.2,1)" }}>
                <div style={{ position: "relative", width: 22, height: 22 }}>
                  <div style={{ position: "absolute", inset: -4, borderRadius: "50%", background: `radial-gradient(circle,${B.orange}33,transparent)`, animation: "dotPing 1.8s ease-out infinite" }} />
                  <div style={{ width: 22, height: 22, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%,${B.orangeHot},${B.orange})`, border: "2.5px solid #fff", boxShadow: `0 0 18px ${B.orange},0 0 6px #fff` }} />
                </div>
              </div>
            </div>
            <div style={{ background: B.card, borderRadius: 18, padding: "16px 18px", border: "1px solid #2A1000", marginBottom: 16 }}>
              <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>NEXT OPPONENT</div>
              <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                <div style={{ fontSize: 40 }}>{nextOpp.img}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: B.off, fontWeight: 900, fontSize: 16 }}>{nextOpp.name}</div>
                  <div style={{ background: B.xdim, borderRadius: 20, height: 7, marginTop: 8 }}>
                    <div style={{ width: `${Math.min(100, Math.round(ovr / nextOpp.rating * 100))}%`, height: "100%", borderRadius: 20, background: `linear-gradient(90deg,${B.orange},${B.orangeHot})`, transition: "width 0.7s" }} />
                  </div>
                  <div style={{ color: B.muted, fontSize: 10, marginTop: 3 }}>OVR {ovr} / {nextOpp.rating} · {nextOpp.prize}</div>
                </div>
                <button onClick={() => setShowTourney(true)} style={{ background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`, border: "none", borderRadius: 14, color: "#000", fontWeight: 900, padding: "13px 15px", cursor: "pointer", fontSize: 13, boxShadow: `0 6px 20px ${B.orange}55` }}>▶ BALL</button>
              </div>
            </div>
            <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 11 }}>ENTER A ROOM</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 9 }}>
              {ROOMS.map(r => (
                <div key={r.id} onClick={() => walkTo(r)} style={{ background: B.card, border: `1px solid ${r.color}33`, borderRadius: 15, padding: "14px 6px", textAlign: "center", cursor: "pointer", userSelect: "none", transition: "border-color 0.2s" }}>
                  <div style={{ fontSize: 26 }}>{r.icon}</div>
                  <div style={{ color: r.color, fontSize: 9, fontWeight: 800, marginTop: 5, letterSpacing: 0.8 }}>{r.label.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* PLAYER TAB */}
        {tab === "player" && (
          <>
            <div style={{ textAlign: "center", padding: "22px 0 14px", background: `radial-gradient(ellipse at 50% 70%,${localPlayer?.jersey_color || B.orange}22 0%,transparent 70%)`, borderRadius: 20, marginBottom: 20 }}>
              <Character w={160} jersey={localPlayer?.jersey_number || "00"} jColor={localPlayer?.jersey_color || B.orange} skin={localPlayer?.skin_tone || SKIN_TONES[2]} hair={localPlayer?.hair_color || HAIR_COLORS[0]} animate={bounce} />
              <div style={{ color: B.white, fontWeight: 900, fontSize: 24, marginTop: 12 }}>{playerName}</div>
              <div style={{ color: B.dim, fontSize: 12, marginTop: 2 }}>{SPORTS.find(s => s.id === localPlayer?.sport)?.icon} {localPlayer?.position} · Level {localProg?.level || 1}</div>
              <button onClick={() => setShowLocker(true)} style={{ marginTop: 14, background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`, border: "none", borderRadius: 12, color: "#000", fontWeight: 900, padding: "11px 24px", cursor: "pointer", fontSize: 13, boxShadow: `0 4px 18px ${B.orange}55` }}>👕 Open Locker Room</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 9 }}>
              {STATS_LIST.map(s => (
                <div key={s.key} style={{ background: B.card, borderRadius: 14, padding: "12px 8px", textAlign: "center", border: `1px solid ${s.color}22` }}>
                  <div style={{ fontSize: 20 }}>{s.icon}</div>
                  <div style={{ color: s.color, fontWeight: 900, fontSize: 24, margin: "5px 0 3px" }}>{(localStats as any)?.[s.key] || 0}</div>
                  <div style={{ color: B.muted, fontSize: 8.5, fontWeight: 800, letterSpacing: 0.8 }}>{s.label.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* STATS TAB */}
        {tab === "stats" && (
          <>
            <div style={{ background: B.card, borderRadius: 18, padding: 20, marginBottom: 20, border: "1px solid #2A1000", display: "flex", alignItems: "center", gap: 18 }}>
              <OvrRing val={ovr} />
              <div>
                <div style={{ color: B.off, fontWeight: 900, fontSize: 20 }}>{playerName}</div>
                <div style={{ color: B.dim, fontSize: 12, marginBottom: 6 }}>Level {localProg?.level || 1}</div>
                <div style={{ color: B.orange, fontSize: 13, fontWeight: 700 }}>💰 {(localProg?.credits || 0).toLocaleString()} Credits</div>
              </div>
            </div>
            <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 15 }}>ATTRIBUTES — 10 credits per upgrade</div>
            {STATS_LIST.map(s => (
              <div key={s.key} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{s.icon}</span>
                    <span style={{ color: B.off, fontSize: 12, fontWeight: 700 }}>{s.label}</span>
                    <span style={{ color: B.muted, fontSize: 10 }}>/ {s.sub}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <span style={{ color: s.color, fontWeight: 900, fontSize: 16 }}>{(localStats as any)?.[s.key] || 0}</span>
                    <button onClick={() => handleUpgrade(s.key)}
                      disabled={(localProg?.credits || 0) < 10 || ((localStats as any)?.[s.key] || 0) >= 99}
                      style={{
                        background: (localProg?.credits || 0) >= 10 && ((localStats as any)?.[s.key] || 0) < 99 ? `linear-gradient(135deg,${s.color},${s.color}bb)` : "#1D1D1D",
                        border: "none", borderRadius: 6,
                        color: (localProg?.credits || 0) >= 10 && ((localStats as any)?.[s.key] || 0) < 99 ? "#000" : "#383838",
                        fontSize: 9, padding: "4px 10px", cursor: (localProg?.credits || 0) >= 10 && ((localStats as any)?.[s.key] || 0) < 99 ? "pointer" : "not-allowed",
                        fontWeight: 900, letterSpacing: 0.5,
                      }}>▲ 10cr</button>
                  </div>
                </div>
                <div style={{ background: B.xdim, borderRadius: 20, height: 7, overflow: "hidden", border: `1px solid ${B.border}` }}>
                  <div style={{ width: `${(localStats as any)?.[s.key] || 0}%`, height: "100%", borderRadius: 20, background: `linear-gradient(90deg,${s.color}55,${s.color})`, boxShadow: `0 0 10px ${s.color}55`, transition: "width 0.7s" }} />
                </div>
              </div>
            ))}
          </>
        )}

        {/* DAILY TAB */}
        {tab === "daily" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ color: B.off, fontWeight: 900, fontSize: 22 }}>Daily Challenges</div>
                <div style={{ color: B.muted, fontSize: 12, marginTop: 2 }}>{dailyDone.length} of {DAILIES.length} complete</div>
              </div>
              <div style={{ background: B.card, borderRadius: 13, padding: "9px 18px", border: "1px solid #2A1000", textAlign: "center" }}>
                <div style={{ color: B.orange, fontWeight: 900, fontSize: 22 }}>{dailyDone.length * 25}</div>
                <div style={{ color: B.muted, fontSize: 8.5, letterSpacing: 1.2 }}>CR EARNED</div>
              </div>
            </div>
            <div style={{ background: B.card, borderRadius: 14, padding: "12px 16px", marginBottom: 18, border: "1px solid #2A1000" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                <span style={{ color: B.dim, fontSize: 11 }}>Today's Progress</span>
                <span style={{ color: B.orange, fontSize: 11, fontWeight: 800 }}>{Math.round(dailyDone.length / DAILIES.length * 100)}%</span>
              </div>
              <div style={{ background: B.xdim, borderRadius: 20, height: 9, overflow: "hidden" }}>
                <div style={{ width: `${(dailyDone.length / DAILIES.length) * 100}%`, height: "100%", borderRadius: 20, background: `linear-gradient(90deg,${B.orange},${B.orangeHot})`, transition: "width 0.6s" }} />
              </div>
            </div>
            {DAILIES.map(ch => {
              const done = dailyDone.includes(ch.id);
              const st = STATS_LIST.find(s => s.key === ch.stat);
              return (
                <div key={ch.id} onClick={() => !done && completeDaily(ch)} style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 16px", marginBottom: 10, borderRadius: 18, background: done ? "#071507" : B.card, border: `1px solid ${done ? "#1A5A1A" : B.border}`, cursor: done ? "default" : "pointer", transition: "all 0.25s" }}>
                  <div style={{ width: 50, height: 50, borderRadius: 14, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: done ? "#102010" : `${st?.color}15`, border: `2px solid ${done ? "#1e5a1e" : (st?.color || B.orange) + "40"}`, fontSize: 26 }}>{ch.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: done ? "#4ABB4A" : B.off, fontWeight: 800, fontSize: 14 }}>{ch.label}</div>
                    <div style={{ color: done ? "#2A7A2A" : B.dim, fontSize: 12, marginTop: 2 }}>{ch.desc}</div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    {done
                      ? <div style={{ color: "#4ABB4A", fontSize: 24 }}>✓</div>
                      : <div>
                          <div style={{ color: B.orange, fontSize: 13, fontWeight: 800 }}>+{ch.cr}cr</div>
                          <div style={{ color: "#8B6FFF", fontSize: 10 }}>+{ch.xp}xp</div>
                          <div style={{ color: st?.color, fontSize: 10 }}>{st?.icon}+1</div>
                        </div>
                    }
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* STORE TAB */}
        {tab === "store" && (
          <>
            <div style={{ color: B.dim, fontSize: 12, marginBottom: 16, lineHeight: 1.6 }}>Spend credits on gear from the Daily Moves store.</div>
            {STORE_ITEMS.map(item => {
              const can = (localProg?.credits || 0) >= item.cost;
              return (
                <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "15px 16px", marginBottom: 10, borderRadius: 18, background: B.card, border: `1px solid ${item.color}22` }}>
                  <div style={{ fontSize: 38, minWidth: 46, textAlign: "center" }}>{item.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: B.off, fontWeight: 800, fontSize: 14 }}>{item.name}</div>
                    <div style={{ color: B.dim, fontSize: 11, marginTop: 2 }}>{item.desc}</div>
                  </div>
                  <button onClick={() => can && handleStoreBuy(item)} disabled={!can} style={{
                    background: can ? `linear-gradient(135deg,${item.color},${item.color}CC)` : "#181818",
                    border: "none", borderRadius: 12,
                    color: can ? (item.color === "#FFFFFF" || item.color === "#FFD700" ? "#000" : "#000") : "#383838",
                    fontWeight: 900, padding: "11px 14px", cursor: can ? "pointer" : "not-allowed",
                    fontSize: 11, whiteSpace: "nowrap",
                    boxShadow: can ? `0 4px 16px ${item.color}44` : undefined, transition: "all 0.2s",
                  }}>{item.cost}cr</button>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* BOTTOM NAV */}
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: B.dark, borderTop: `1px solid ${B.border}`, display: "flex", zIndex: 100 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{ flex: 1, padding: "9px 0 10px", background: "none", border: "none", color: tab === t.key ? B.orange : "#252525", cursor: "pointer", fontSize: 8, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase", borderTop: tab === t.key ? `2.5px solid ${B.orange}` : "2.5px solid transparent", transition: "all 0.2s" }}>
            <div style={{ fontSize: 20, marginBottom: 1 }}>{t.icon}</div>{t.label}
          </button>
        ))}
      </div>

      {/* ROOM MODAL */}
      {activeRoom && activeRoom.id !== "locker" && (
        <RoomModal room={activeRoom} onClose={() => setActiveRoom(null)} onChallengeDone={handleChallengeDone} />
      )}

      {/* LOCKER ROOM MODAL */}
      {showLocker && (
        <LockerModal player={localPlayer} onClose={() => setShowLocker(false)}
          onSave={async (data) => { await db.saveCharacter(data); setShowLocker(false); notify("👕 Fit saved!", "#AAAAAA"); }} />
      )}

      {/* TOURNAMENT MODAL */}
      {showTourney && (
        <TournamentModal ovr={ovr} wins={localProg?.tournament_wins || 0} onClose={() => setShowTourney(false)} onWin={handleWin} />
      )}

      <style>{`
        @keyframes slideDown { from { opacity:0; transform:translateX(-50%) translateY(-16px) } to { opacity:1; transform:translateX(-50%) translateY(0) } }
        @keyframes dotPing   { 0% { opacity:0.8; transform:scale(1) } 80% { opacity:0; transform:scale(2.5) } 100% { opacity:0 } }
        * { box-sizing: border-box }
      `}</style>
    </div>
  );
}
