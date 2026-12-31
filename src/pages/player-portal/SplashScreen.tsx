import { useState, useEffect } from "react";
import { B, SKIN_TONES, HAIR_COLORS } from "./constants";
import { Character } from "./components/Character";

interface SplashProps {
  onStart: () => void;
}

export function SplashScreen({ onStart }: SplashProps) {
  const [loaded, setLoaded] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLoaded(true), 200);
    const t2 = setTimeout(() => setPulse(true), 900);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: B.black, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(ellipse at 50% 50%, ${B.orange}20 0%, transparent 65%)`, pointerEvents: "none" }} />
      <svg style={{ position: "fixed", inset: 0, width: "100%", height: "100%", opacity: 0.04 }} viewBox="0 0 100 100" preserveAspectRatio="none">
        <circle cx="50" cy="50" r="30" fill="none" stroke={B.orange} strokeWidth="0.5" />
        <circle cx="50" cy="50" r="8" fill="none" stroke={B.orange} strokeWidth="0.5" />
        <line x1="50" y1="0" x2="50" y2="100" stroke={B.orange} strokeWidth="0.3" />
        <line x1="0" y1="50" x2="100" y2="50" stroke={B.orange} strokeWidth="0.3" />
        <rect x="5" y="25" width="25" height="50" fill="none" stroke={B.orange} strokeWidth="0.4" />
        <rect x="70" y="25" width="25" height="50" fill="none" stroke={B.orange} strokeWidth="0.4" />
      </svg>

      <div style={{ opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(-20px)", transition: "all 0.7s cubic-bezier(.34,1.2,.64,1)", marginBottom: 48 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: B.orange, boxShadow: `0 0 16px ${B.orange}` }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: B.orange, opacity: 0.5 }} />
        </div>
        <div style={{ color: B.orange, fontSize: 13, fontWeight: 900, letterSpacing: 6, textTransform: "uppercase", marginBottom: 2 }}>Daily Moves</div>
        <div style={{ color: "#333", fontSize: 11, letterSpacing: 3 }}>PLAYER PORTAL</div>
      </div>

      <div style={{ opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0) scale(1)" : "translateY(20px) scale(0.9)", transition: "all 0.8s cubic-bezier(.34,1.2,.64,1) 0.2s", marginBottom: 40 }}>
        <Character w={160} jersey="00" jColor={B.orange} skin={SKIN_TONES[2]} hair={HAIR_COLORS[0]} animate={pulse} />
      </div>

      <div style={{ opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(16px)", transition: "all 0.7s ease 0.5s", marginBottom: 44 }}>
        <h1 style={{ fontSize: 30, fontWeight: 900, margin: "0 0 12px", lineHeight: 1.15, letterSpacing: -0.8, color: B.white }}>
          Life is a<br />basketball game.
        </h1>
        <p style={{ color: B.dim, fontSize: 14, lineHeight: 1.7, maxWidth: 300, margin: "0 auto" }}>
          Level up your mentality, strength, and skill. Beat every opponent on the way to your 99.
        </p>
      </div>

      <div style={{ opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(10px)", transition: "all 0.5s ease 0.8s", width: "100%", maxWidth: 340 }}>
        <button onClick={onStart} style={{
          width: "100%", background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`,
          border: "none", borderRadius: 18, color: "#000", fontWeight: 900,
          padding: "18px", cursor: "pointer", fontSize: 17, letterSpacing: 0.5,
          boxShadow: `0 10px 36px ${B.orange}66`,
        }}>Start Your Journey →</button>
        <p style={{ color: "#2A2A2A", fontSize: 11, marginTop: 16 }}>Free to play · Unlimited levels · Daily Moves Store</p>
      </div>
    </div>
  );
}
