import { B, STATS_LIST, ROOM_TASKS } from "../constants";
import type { Room } from "../types";

interface RoomModalProps {
  room: Room;
  onClose: () => void;
  onChallengeDone: (boosts: string[], cr: number, xp: number) => void;
}

export function RoomModal({ room, onClose, onChallengeDone }: RoomModalProps) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.94)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: B.dark, border: `2px solid ${room.color}`, borderRadius: 24, padding: 30, maxWidth: 430, width: "100%", maxHeight: "88vh", overflowY: "auto", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 18, background: "none", border: "none", color: B.muted, fontSize: 22, cursor: "pointer" }}>✕</button>
        <div style={{ fontSize: 50, marginBottom: 10 }}>{room.icon}</div>
        <h2 style={{ color: room.color, margin: "0 0 5px", fontSize: 24, fontWeight: 900 }}>{room.label}</h2>
        <p style={{ color: B.dim, fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>{room.desc}</p>
        {room.boosts.length > 0 && (
          <div style={{ display: "flex", gap: 9, marginBottom: 20, flexWrap: "wrap" }}>
            {room.boosts.map(k => {
              const s = STATS_LIST.find(x => x.key === k);
              if (!s) return null;
              return (
                <div key={k} style={{ background: `${s.color}18`, border: `1px solid ${s.color}44`, color: s.color, borderRadius: 9, padding: "6px 14px", fontSize: 11, fontWeight: 800 }}>
                  {s.icon} {s.label} ▲
                </div>
              );
            })}
          </div>
        )}
        <div style={{ fontSize: 9, color: B.muted, fontWeight: 800, letterSpacing: 1.5, marginBottom: 12 }}>DAILY CHALLENGES</div>
        {(ROOM_TASKS[room.id] || []).map((task, i) => (
          <div key={i} onClick={() => onChallengeDone(room.boosts, 25, 8)} style={{ display: "flex", alignItems: "center", gap: 13, padding: "14px 16px", marginBottom: 9, borderRadius: 14, background: B.card, border: `1px solid ${B.border}`, cursor: "pointer" }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: B.surface, border: `2px solid ${B.muted}`, fontSize: 12, color: B.muted, flexShrink: 0 }}>○</div>
            <span style={{ color: B.off, fontSize: 13, flex: 1 }}>{task}</span>
            <span style={{ color: B.orange, fontSize: 11, fontWeight: 800 }}>+25cr</span>
          </div>
        ))}
      </div>
    </div>
  );
}
