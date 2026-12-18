import { useState, useEffect } from "react";
import { B, SPORTS, POSITIONS, SKILL_LEVELS, GOALS, STATS_LIST, SKIN_TONES, HAIR_COLORS, JERSEY_COLORS } from "./constants";
import { Character } from "./components/Character";
import { OvrRing } from "./components/OvrRing";
import { ProgressBar } from "./components/ProgressBar";
import { calcOvr, buildInitialStats } from "@/hooks/usePlayer";
import type { CreatePlayerData } from "./types";

const inputStyle: React.CSSProperties = {
  width: "100%", background: B.card, border: `2px solid ${B.border}`,
  borderRadius: 14, color: B.white, fontSize: 16, padding: "14px 16px",
  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
};

const ctaBtn = (active: boolean): React.CSSProperties => ({
  flex: 2, background: active ? `linear-gradient(135deg,${B.orange},${B.orangeHot})` : "#1D1D1D",
  border: "none", borderRadius: 16, color: active ? "#000" : "#383838", fontWeight: 900,
  padding: "16px", cursor: active ? "pointer" : "not-allowed", fontSize: 15,
  transition: "all 0.2s", boxShadow: active ? `0 6px 24px ${B.orange}55` : undefined,
  marginTop: 16,
});

const backBtn: React.CSSProperties = {
  flex: 1, background: B.card, border: `1px solid ${B.border}`, borderRadius: 16,
  color: B.dim, fontWeight: 800, padding: "16px", cursor: "pointer", fontSize: 14, marginTop: 16,
};

interface OnboardingProps {
  onComplete: (data: CreatePlayerData) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingProps) {
  const [screen, setScreen] = useState("s1");
  const [animating, setAnimating] = useState(false);
  const [dir, setDir] = useState(1);

  const [name, setName] = useState("");
  const [sport, setSport] = useState("");
  const [position, setPosition] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [jersey, setJersey] = useState("00");
  const [jColor, setJColor] = useState(B.orange);
  const [skin, setSkin] = useState(SKIN_TONES[2]);
  const [hair, setHair] = useState(HAIR_COLORS[0]);

  const SCREENS = ["s1", "s2", "s3", "s4", "s5", "card"];

  const go = (to: string) => {
    if (animating) return;
    setDir(SCREENS.indexOf(to) > SCREENS.indexOf(screen) ? 1 : -1);
    setAnimating(true);
    setTimeout(() => { setScreen(to); setAnimating(false); }, 240);
  };

  const toggleGoal = (id: string) => {
    setGoals(g => g.includes(id) ? g.filter(x => x !== id) : g.length < 3 ? [...g, id] : g);
  };

  const finalStats = buildInitialStats(skillLevel, goals);
  const ovr = calcOvr(finalStats);

  const slideStyle: React.CSSProperties = {
    opacity: animating ? 0 : 1,
    transform: animating ? `translateX(${dir * 30}px)` : "translateX(0)",
    transition: "all 0.24s ease",
  };

  const screenShell = (children: React.ReactNode) => (
    <div style={{ minHeight: "100vh", background: B.black, padding: "48px 22px 36px", maxWidth: 480, margin: "0 auto", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(ellipse at 50% 0%, ${B.orange}12 0%, transparent 60%)`, pointerEvents: "none" }} />
      <div style={slideStyle}>{children}</div>
    </div>
  );

  // OVR Card
  if (screen === "card") {
    return <OvrCard ovr={ovr} stats={finalStats} player={{ name, sport, position, skillLevel, goals, jersey, jColor, skin, hair }}
      onEnter={() => onComplete({ name, sport, position, ageGroup, skillLevel, goals, jersey, jColor, skin, hair, stats: finalStats })} />;
  }

  // Screen 1: Name
  if (screen === "s1") return screenShell(
    <>
      <ProgressBar step={1} total={5} />
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 11, color: B.orange, fontWeight: 800, letterSpacing: 3, marginBottom: 14 }}>STEP 1 OF 5</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: B.white, margin: "0 0 10px", lineHeight: 1.1, letterSpacing: -1 }}>What do they<br />call you?</h1>
        <p style={{ color: B.dim, fontSize: 13, lineHeight: 1.6 }}>This is your handle in the Daily Moves arena.</p>
      </div>
      <input value={name} onChange={e => setName(e.target.value.toUpperCase())} maxLength={14}
        placeholder="ENTER YOUR NAME" autoFocus
        style={{ ...inputStyle, fontSize: 26, fontWeight: 900, fontFamily: "Arial Black,Arial", letterSpacing: 1, border: `2px solid ${name ? B.orange : B.border}`, boxShadow: name ? `0 0 20px ${B.orange}33` : undefined }} />
      {name && (
        <div style={{ marginTop: 20, padding: "14px 18px", background: `${B.orange}12`, border: `1px solid ${B.orange}44`, borderRadius: 12, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: B.orange, flexShrink: 0 }} />
          <span style={{ color: B.off, fontWeight: 700, fontSize: 14 }}>Welcome, <span style={{ color: B.orange }}>{name}</span></span>
        </div>
      )}
      <button onClick={() => go("s2")} disabled={!name.trim()} style={ctaBtn(!!name.trim())}>Continue →</button>
    </>
  );

  // Screen 2: Sport + Position
  if (screen === "s2") return screenShell(
    <>
      <ProgressBar step={2} total={5} />
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: B.orange, fontWeight: 800, letterSpacing: 3, marginBottom: 14 }}>STEP 2 OF 5</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: B.white, margin: "0 0 8px", lineHeight: 1.1, letterSpacing: -1 }}>What's your<br />sport?</h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9, marginBottom: 20 }}>
        {SPORTS.map(s => (
          <div key={s.id} onClick={() => { setSport(s.id); setPosition(""); }}
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "13px 14px", borderRadius: 14, cursor: "pointer", background: sport === s.id ? `${B.orange}18` : B.card, border: `2px solid ${sport === s.id ? B.orange : B.border}`, boxShadow: sport === s.id ? `0 0 18px ${B.orange}33` : undefined, transition: "all 0.18s" }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <span style={{ color: sport === s.id ? B.off : "#aaa", fontWeight: 700, fontSize: 13 }}>{s.label}</span>
          </div>
        ))}
      </div>
      {sport && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>SELECT YOUR POSITION</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {(POSITIONS[sport] || []).map(p => (
              <div key={p} onClick={() => setPosition(p)} style={{ padding: "8px 14px", borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: "pointer", background: position === p ? B.orange : B.card, color: position === p ? "#000" : B.dim, border: `1px solid ${position === p ? B.orange : B.border}`, transition: "all 0.18s" }}>{p}</div>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => go("s1")} style={backBtn}>← Back</button>
        <button onClick={() => go("s3")} disabled={!sport || !position} style={ctaBtn(!!(sport && position))}>Continue →</button>
      </div>
    </>
  );

  // Screen 3: Age + Skill
  if (screen === "s3") return screenShell(
    <>
      <ProgressBar step={3} total={5} />
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: B.orange, fontWeight: 800, letterSpacing: 3, marginBottom: 14 }}>STEP 3 OF 5</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: B.white, margin: "0 0 8px", lineHeight: 1.1, letterSpacing: -1 }}>Where are<br />you right now?</h1>
        <p style={{ color: B.dim, fontSize: 13 }}>Be honest — this sets your starting OVR.</p>
      </div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>YOUR AGE GROUP</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {["Under 13", "13–17", "18–22", "23–29", "30–39", "40+"].map(a => (
            <div key={a} onClick={() => setAgeGroup(a)} style={{ padding: "11px 8px", textAlign: "center", borderRadius: 12, cursor: "pointer", background: ageGroup === a ? `${B.orange}20` : B.card, border: `2px solid ${ageGroup === a ? B.orange : B.border}`, color: ageGroup === a ? B.off : B.dim, fontSize: 12, fontWeight: 700, transition: "all 0.18s" }}>{a}</div>
          ))}
        </div>
      </div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>YOUR CURRENT LEVEL</div>
        {SKILL_LEVELS.map(s => (
          <div key={s.id} onClick={() => setSkillLevel(s.id)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px", marginBottom: 8, borderRadius: 14, cursor: "pointer", background: skillLevel === s.id ? `${B.orange}18` : B.card, border: `2px solid ${skillLevel === s.id ? B.orange : B.border}`, transition: "all 0.2s" }}>
            <div>
              <div style={{ color: skillLevel === s.id ? B.off : "#aaa", fontWeight: 800, fontSize: 14 }}>{s.label}</div>
              <div style={{ color: B.dim, fontSize: 11, marginTop: 1 }}>{s.sub}</div>
            </div>
            <div style={{ background: skillLevel === s.id ? B.orange : B.xdim, color: skillLevel === s.id ? "#000" : B.dim, borderRadius: 8, padding: "4px 10px", fontWeight: 900, fontSize: 13, transition: "all 0.2s" }}>{s.rating}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => go("s2")} style={backBtn}>← Back</button>
        <button onClick={() => go("s4")} disabled={!skillLevel || !ageGroup} style={ctaBtn(!!(skillLevel && ageGroup))}>Continue →</button>
      </div>
    </>
  );

  // Screen 4: Goals
  if (screen === "s4") return screenShell(
    <>
      <ProgressBar step={4} total={5} />
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: B.orange, fontWeight: 800, letterSpacing: 3, marginBottom: 14 }}>STEP 4 OF 5</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: B.white, margin: "0 0 8px", lineHeight: 1.1, letterSpacing: -1 }}>What are you<br />training for?</h1>
        <p style={{ color: B.dim, fontSize: 13, lineHeight: 1.6 }}>Pick up to 3. These boost your starting stats.</p>
      </div>
      {GOALS.map(g => {
        const sel = goals.includes(g.id);
        const maxed = goals.length >= 3 && !sel;
        return (
          <div key={g.id} onClick={() => !maxed && toggleGoal(g.id)} style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", marginBottom: 9, borderRadius: 16, cursor: maxed ? "not-allowed" : "pointer", opacity: maxed ? 0.4 : 1, background: sel ? `${g.color}15` : B.card, border: `2px solid ${sel ? g.color : B.border}`, transition: "all 0.22s", boxShadow: sel ? `0 0 20px ${g.color}33` : undefined }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: sel ? `${g.color}25` : "#0E0E0E", border: `2px solid ${sel ? g.color + "66" : "#252525"}`, fontSize: 22 }}>{g.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ color: sel ? B.off : "#bbb", fontWeight: 800, fontSize: 14 }}>{g.label}</div>
              <div style={{ color: sel ? g.color : B.dim, fontSize: 11, marginTop: 2 }}>{sel ? "✓ Selected" : "Tap to select"}</div>
            </div>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: sel ? g.color : "#1E1E1E", border: `2px solid ${sel ? g.color : B.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, color: sel ? "#000" : "#383838", transition: "all 0.2s" }}>{sel ? "✓" : "+"}</div>
          </div>
        );
      })}
      {goals.length > 0 && (
        <div style={{ padding: "11px 16px", background: `${B.orange}10`, border: `1px solid ${B.orange}33`, borderRadius: 12, marginBottom: 16, fontSize: 11, color: B.orange, fontWeight: 700 }}>
          🎯 {3 - goals.length > 0 ? `${3 - goals.length} more available` : "All 3 selected"}
        </div>
      )}
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => go("s3")} style={backBtn}>← Back</button>
        <button onClick={() => go("s5")} disabled={goals.length === 0} style={ctaBtn(goals.length > 0)}>Continue →</button>
      </div>
    </>
  );

  // Screen 5: Character
  if (screen === "s5") return screenShell(
    <>
      <ProgressBar step={5} total={5} />
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: B.orange, fontWeight: 800, letterSpacing: 3, marginBottom: 14 }}>STEP 5 OF 5</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: B.white, margin: "0 0 8px", lineHeight: 1.1, letterSpacing: -1 }}>Build your<br />player</h1>
      </div>
      <div style={{ textAlign: "center", background: `radial-gradient(ellipse at 50% 80%, ${jColor}22 0%, transparent 70%)`, borderRadius: 20, padding: "16px 0 10px", marginBottom: 20, border: `1px solid ${B.border}` }}>
        <Character w={130} jersey={jersey} jColor={jColor} skin={skin} hair={hair} animate />
        <div style={{ color: B.off, fontWeight: 900, fontSize: 16, marginTop: 8 }}>{name || "ROOKIE"}</div>
        <div style={{ color: B.dim, fontSize: 11 }}>{SPORTS.find(s => s.id === sport)?.icon} {position}</div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 8 }}>JERSEY NUMBER</div>
        <input value={jersey} onChange={e => setJersey(e.target.value.replace(/\D/, "").slice(0, 2))} maxLength={2}
          style={{ ...inputStyle, fontSize: 24, fontWeight: 900, fontFamily: "Arial Black,Arial", letterSpacing: 4 }} placeholder="00" />
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>JERSEY COLOR</div>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          {JERSEY_COLORS.map(c => (
            <div key={c} onClick={() => setJColor(c)} style={{ width: 40, height: 40, borderRadius: 11, background: c, cursor: "pointer", border: jColor === c ? "3px solid #fff" : `3px solid ${B.border}`, boxShadow: jColor === c ? `0 0 18px ${c}99` : undefined, transition: "all 0.18s" }} />
          ))}
        </div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>SKIN TONE</div>
        <div style={{ display: "flex", gap: 9 }}>
          {SKIN_TONES.map(c => (
            <div key={c} onClick={() => setSkin(c)} style={{ width: 42, height: 42, borderRadius: "50%", background: c, cursor: "pointer", border: skin === c ? "3px solid #fff" : `3px solid ${B.border}`, boxShadow: skin === c ? `0 0 14px ${c}88` : undefined, transition: "all 0.18s" }} />
          ))}
        </div>
      </div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>HAIR COLOR</div>
        <div style={{ display: "flex", gap: 9 }}>
          {HAIR_COLORS.map(c => (
            <div key={c} onClick={() => setHair(c)} style={{ width: 42, height: 42, borderRadius: "50%", background: c, cursor: "pointer", border: hair === c ? `3px solid ${B.orange}` : `3px solid ${B.border}`, boxShadow: hair === c ? `0 0 12px ${B.orange}66` : undefined, transition: "all 0.18s" }} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => go("s4")} style={backBtn}>← Back</button>
        <button onClick={() => go("card")} style={ctaBtn(true)}>Reveal My Rating →</button>
      </div>
    </>
  );

  return null;
}

// OVR Reveal Card
function OvrCard({ ovr, stats, player, onEnter }: {
  ovr: number;
  stats: Record<string, number>;
  player: { name: string; sport: string; position: string; skillLevel: string; goals: string[]; jersey: string; jColor: string; skin: string; hair: string };
  onEnter: () => void;
}) {
  const [show, setShow] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showBtn, setShowBtn] = useState(false);
  const [countVal, setCountVal] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setShow(true), 300);
    const t2 = setTimeout(() => {
      let v = 0;
      const iv = setInterval(() => { v += 1; setCountVal(v); if (v >= ovr) clearInterval(iv); }, 18);
    }, 900);
    const t3 = setTimeout(() => setShowStats(true), 1900);
    const t4 = setTimeout(() => setShowBtn(true), 2700);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, []);

  const sportData = SPORTS.find(s => s.id === player.sport);

  return (
    <div style={{ minHeight: "100vh", background: B.black, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${B.orange}18 0%, transparent 65%)`, pointerEvents: "none" }} />
      <div style={{ opacity: show ? 1 : 0, transform: show ? "translateY(0) scale(1)" : "translateY(40px) scale(0.92)", transition: "all 0.7s cubic-bezier(.34,1.2,.64,1)", width: "100%", maxWidth: 360 }}>
        <div style={{ background: "linear-gradient(145deg, #1A0800 0%, #0E0E0E 40%, #0A0A14 100%)", border: `2px solid ${B.orange}`, borderRadius: 28, padding: "30px 26px 26px", boxShadow: `0 0 80px ${B.orange}44, 0 0 200px ${B.orange}18`, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: `${B.orange}22`, pointerEvents: "none" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: B.orange }} />
                <span style={{ color: B.orange, fontSize: 9, fontWeight: 900, letterSpacing: 3.5 }}>DAILY MOVES</span>
              </div>
              <div style={{ color: B.dim, fontSize: 9, letterSpacing: 1 }}>{sportData?.icon} {player.sport?.toUpperCase()} · {player.position?.toUpperCase()}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 72, fontWeight: 900, lineHeight: 1, fontFamily: "Arial Black,Arial", color: B.orange, textShadow: `0 0 40px ${B.orange}88`, fontVariantNumeric: "tabular-nums" }}>{countVal}</div>
              <div style={{ color: B.dim, fontSize: 9, fontWeight: 800, letterSpacing: 2 }}>OVERALL</div>
            </div>
          </div>
          <div style={{ textAlign: "center", background: `radial-gradient(ellipse at 50% 80%, ${player.jColor}22 0%, transparent 70%)`, borderRadius: 16, padding: "10px 0 0", marginBottom: 20 }}>
            <Character w={130} jersey={player.jersey} jColor={player.jColor} skin={player.skin} hair={player.hair} animate={show} />
          </div>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ color: B.white, fontWeight: 900, fontSize: 24, letterSpacing: -0.5 }}>{player.name}</div>
            <div style={{ color: B.orange, fontSize: 12, fontWeight: 700, marginTop: 3 }}>{SKILL_LEVELS.find(s => s.id === player.skillLevel)?.label} Athlete</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 18, opacity: showStats ? 1 : 0, transform: showStats ? "translateY(0)" : "translateY(16px)", transition: "all 0.5s" }}>
            {STATS_LIST.map(s => (
              <div key={s.key} style={{ background: "rgba(0,0,0,0.4)", border: `1px solid ${s.color}33`, borderRadius: 10, padding: "10px 8px", textAlign: "center" }}>
                <div style={{ color: s.color, fontWeight: 900, fontSize: 22, lineHeight: 1 }}>{stats[s.key]}</div>
                <div style={{ color: B.dim, fontSize: 8.5, fontWeight: 800, marginTop: 3, letterSpacing: 1 }}>{s.label.slice(0, 3).toUpperCase()}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: `linear-gradient(90deg,transparent,${B.orange}55,transparent)`, marginBottom: 20 }} />
          <div style={{ opacity: showBtn ? 1 : 0, transform: showBtn ? "translateY(0)" : "translateY(10px)", transition: "all 0.4s cubic-bezier(.34,1.56,.64,1)" }}>
            <button onClick={onEnter} style={{ width: "100%", background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`, border: "none", borderRadius: 16, color: "#000", fontWeight: 900, padding: "16px", cursor: "pointer", fontSize: 16, boxShadow: `0 8px 30px ${B.orange}66` }}>Enter the Arena →</button>
            <p style={{ color: B.dim, fontSize: 11, textAlign: "center", marginTop: 12 }}>Your journey starts now.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
