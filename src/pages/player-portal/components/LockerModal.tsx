import { useState } from "react";
import { B, SKIN_TONES, HAIR_COLORS, JERSEY_COLORS } from "../constants";
import { Character } from "./Character";
import type { PlayerRow, SaveCharacterData } from "../types";

const inputStyle: React.CSSProperties = {
  width: "100%", background: B.card, border: `2px solid ${B.border}`,
  borderRadius: 14, color: B.white, fontSize: 16, padding: "14px 16px",
  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
};

interface LockerModalProps {
  player: PlayerRow | null;
  onClose: () => void;
  onSave: (data: SaveCharacterData) => void;
}

export function LockerModal({ player, onClose, onSave }: LockerModalProps) {
  const [jersey, setJersey] = useState(player?.jersey_number || "00");
  const [jColor, setJColor] = useState(player?.jersey_color || B.orange);
  const [skin, setSkin] = useState(player?.skin_tone || SKIN_TONES[2]);
  const [hair, setHair] = useState(player?.hair_color || HAIR_COLORS[0]);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.94)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, overflowY: "auto" }}>
      <div style={{ background: B.dark, border: "2px solid #AAAAAA", borderRadius: 24, padding: 30, maxWidth: 430, width: "100%", maxHeight: "92vh", overflowY: "auto", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 18, background: "none", border: "none", color: B.muted, fontSize: 22, cursor: "pointer" }}>✕</button>
        <div style={{ fontSize: 50, marginBottom: 10 }}>👕</div>
        <h2 style={{ color: "#CCCCCC", margin: "0 0 5px", fontSize: 24, fontWeight: 900 }}>Locker Room</h2>
        <p style={{ color: B.dim, fontSize: 13, lineHeight: 1.6, marginBottom: 22 }}>Customize your fit, skin tone, hair and jersey.</p>
        <div style={{ textAlign: "center", padding: "16px 0 10px", background: `radial-gradient(ellipse at 50% 80%, ${jColor}18 0%, transparent 70%)`, borderRadius: 16, marginBottom: 22, border: `1px solid ${B.border}` }}>
          <Character w={120} jersey={jersey} jColor={jColor} skin={skin} hair={hair} />
        </div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 8 }}>JERSEY NUMBER</div>
          <input value={jersey} onChange={e => setJersey(e.target.value.replace(/\D/, "").slice(0, 2))} maxLength={2}
            style={{ ...inputStyle, fontSize: 24, fontWeight: 900, fontFamily: "Arial Black,Arial", letterSpacing: 4 }} placeholder="00" />
        </div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>JERSEY COLOR</div>
          <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
            {JERSEY_COLORS.map(c => (
              <div key={c} onClick={() => setJColor(c)} style={{ width: 40, height: 40, borderRadius: 10, background: c, cursor: "pointer", border: jColor === c ? "3px solid #fff" : `3px solid ${B.border}`, boxShadow: jColor === c ? `0 0 18px ${c}99` : undefined, transition: "all 0.2s" }} />
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>SKIN TONE</div>
          <div style={{ display: "flex", gap: 9 }}>
            {SKIN_TONES.map(c => (
              <div key={c} onClick={() => setSkin(c)} style={{ width: 44, height: 44, borderRadius: "50%", background: c, cursor: "pointer", border: skin === c ? "3px solid #fff" : `3px solid ${B.border}`, boxShadow: skin === c ? `0 0 14px ${c}88` : undefined, transition: "all 0.2s" }} />
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 10 }}>HAIR COLOR</div>
          <div style={{ display: "flex", gap: 9 }}>
            {HAIR_COLORS.map(c => (
              <div key={c} onClick={() => setHair(c)} style={{ width: 44, height: 44, borderRadius: "50%", background: c, cursor: "pointer", border: hair === c ? `3px solid ${B.orange}` : `3px solid ${B.border}`, boxShadow: hair === c ? `0 0 12px ${B.orange}66` : undefined, transition: "all 0.2s" }} />
            ))}
          </div>
        </div>
        <button onClick={() => onSave({ jerseyNumber: jersey, jerseyColor: jColor, skinTone: skin, hairColor: hair })}
          style={{ width: "100%", background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`, border: "none", borderRadius: 16, color: "#000", fontWeight: 900, padding: "15px", cursor: "pointer", fontSize: 15, boxShadow: `0 6px 24px ${B.orange}55` }}>
          Save Fit ✓
        </button>
      </div>
    </div>
  );
}
