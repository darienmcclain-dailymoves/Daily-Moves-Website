import { useState } from "react";
import { B, OPPONENTS } from "../constants";
import type { Opponent } from "../types";

interface TournamentModalProps {
  ovr: number;
  wins: number;
  onClose: () => void;
  onWin: (opp: Opponent) => void;
}

export function TournamentModal({ ovr, wins, onClose, onWin }: TournamentModalProps) {
  const [battling, setBattling] = useState<Opponent | null>(null);
  const [result, setResult] = useState<{ win: boolean; opp: Opponent } | null>(null);
  const [frame, setFrame] = useState(0);
  const FRAMES = ["🏀", "💨", "⚡", "🙌", "💥", "🏀"];

  const battle = (opp: Opponent) => {
    setBattling(opp);
    setResult(null);
    let f = 0;
    const iv = setInterval(() => setFrame(f++ % 6), 280);
    setTimeout(() => {
      clearInterval(iv);
      const win = ovr >= opp.rating - 4;
      setResult({ win, opp });
      if (win) onWin(opp);
    }, 2600);
  };

  const available = OPPONENTS.filter(o => ovr >= o.unlockAt);
  const locked = OPPONENTS.filter(o => ovr < o.unlockAt).slice(0, 3);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.96)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, overflowY: "auto" }}>
      <div style={{ background: B.dark, border: `2px solid ${B.orange}`, borderRadius: 24, padding: 30, maxWidth: 450, width: "100%", maxHeight: "92vh", overflowY: "auto", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 18, background: "none", border: "none", color: B.muted, fontSize: 22, cursor: "pointer" }}>✕</button>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 46, marginBottom: 6 }}>🏆</div>
          <h2 style={{ color: B.orange, margin: "0 0 6px", fontSize: 26, fontWeight: 900 }}>1v1 Tournament</h2>
          <div style={{ display: "inline-flex", gap: 20, background: B.card, borderRadius: 12, padding: "10px 22px", border: `1px solid ${B.border}` }}>
            <span style={{ color: B.orange, fontSize: 14, fontWeight: 800 }}>🏅 {wins} Wins</span>
            <span style={{ color: B.off, fontSize: 14, fontWeight: 800 }}>⭐ OVR {ovr}</span>
          </div>
        </div>
        {battling && !result && (
          <div style={{ textAlign: "center", padding: 34, background: B.card, borderRadius: 18, marginBottom: 20, border: `1px solid ${B.orange}44` }}>
            <div style={{ fontSize: 56, marginBottom: 12, filter: `drop-shadow(0 0 20px ${B.orange})` }}>{FRAMES[frame]}</div>
            <div style={{ color: B.orange, fontWeight: 900, fontSize: 20 }}>vs {battling.name}</div>
            <div style={{ color: B.muted, fontSize: 12, marginTop: 5 }}>Game in progress...</div>
          </div>
        )}
        {result && (
          <div style={{ padding: 24, borderRadius: 18, background: result.win ? "#071507" : "#150707", border: `1px solid ${result.win ? "#1A5A1A" : "#5A1A1A"}`, marginBottom: 20, textAlign: "center" }}>
            <div style={{ fontSize: 50, marginBottom: 8 }}>{result.win ? "🏆" : "😤"}</div>
            <div style={{ color: result.win ? "#4ABB4A" : "#BB4A4A", fontWeight: 900, fontSize: 20 }}>
              {result.win ? `W! You beat ${result.opp.name}` : "L. Keep grinding."}
            </div>
            {result.win && <div style={{ color: B.orange, fontSize: 14, marginTop: 8, fontWeight: 700 }}>Prize: {result.opp.prize} + 100 Credits 🎉</div>}
            <button onClick={() => { setBattling(null); setResult(null); }} style={{ marginTop: 16, background: B.surface, border: "none", borderRadius: 10, color: B.off, padding: "9px 20px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>← Back to Bracket</button>
          </div>
        )}
        {!battling && (
          <>
            <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 12 }}>AVAILABLE OPPONENTS</div>
            {available.map(opp => (
              <div key={opp.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "15px 16px", marginBottom: 10, borderRadius: 16, background: B.card, border: `1px solid ${B.border}` }}>
                <div style={{ fontSize: 36, minWidth: 44, textAlign: "center" }}>{opp.img}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: B.off, fontWeight: 800, fontSize: 15 }}>{opp.name}</div>
                  <div style={{ color: B.orange, fontSize: 11, marginTop: 3 }}>Rating {opp.rating} · {opp.prize}</div>
                </div>
                <button onClick={() => battle(opp)} style={{ background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`, border: "none", borderRadius: 12, color: "#000", fontWeight: 900, padding: "11px 15px", cursor: "pointer", fontSize: 13, boxShadow: `0 4px 18px ${B.orange}55` }}>BALL</button>
              </div>
            ))}
            {locked.length > 0 && (
              <>
                <div style={{ fontSize: 9, color: B.xdim, fontWeight: 800, letterSpacing: 1.5, margin: "16px 0 10px" }}>🔒 LOCKED</div>
                {locked.map(opp => (
                  <div key={opp.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 16px", marginBottom: 9, borderRadius: 16, background: "#0A0A0A", border: "1px solid #181818", opacity: 0.45 }}>
                    <div style={{ fontSize: 36, minWidth: 44, textAlign: "center" }}>{opp.img}</div>
                    <div>
                      <div style={{ color: B.muted, fontWeight: 800 }}>{opp.name}</div>
                      <div style={{ color: "#2A2A2A", fontSize: 11 }}>Reach OVR {opp.unlockAt} to unlock</div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
