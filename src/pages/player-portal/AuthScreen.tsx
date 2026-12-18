import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { B } from "./constants";

const inputStyle: React.CSSProperties = {
  width: "100%", background: B.card, border: `2px solid ${B.border}`,
  borderRadius: 14, color: B.white, fontSize: 16, padding: "14px 16px",
  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
};
const linkBtn: React.CSSProperties = {
  background: "none", border: "none", color: B.dim, fontSize: 12,
  cursor: "pointer", textDecoration: "underline", fontFamily: "inherit",
};

interface AuthScreenProps {
  onSuccess: () => void;
}

export function AuthScreen({ onSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handle = async () => {
    setLoading(true);
    setErr("");
    try {
      let res;
      if (mode === "signup") {
        res = await supabase.auth.signUp({ email, password });
      } else {
        res = await supabase.auth.signInWithPassword({ email, password });
      }
      if (res?.error) setErr(res.error.message);
      else onSuccess?.();
    } catch (e: any) {
      setErr(e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: B.black, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 22px", maxWidth: 480, margin: "0 auto" }}>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(ellipse at 50% 0%, ${B.orange}12 0%, transparent 60%)`, pointerEvents: "none" }} />

      <div style={{ marginBottom: 40, textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12 }}>
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: B.orange, boxShadow: `0 0 10px ${B.orange}` }} />
          <div style={{ width: 9, height: 9, borderRadius: "50%", background: B.orange, opacity: 0.5 }} />
          <span style={{ color: B.orange, fontWeight: 900, fontSize: 10, letterSpacing: 3.5, marginLeft: 4 }}>DAILY MOVES</span>
        </div>
        <h1 style={{ color: B.white, fontSize: 28, fontWeight: 900, margin: "0 0 8px" }}>
          {mode === "signup" ? "Create your account" : "Welcome back"}
        </h1>
        <p style={{ color: B.dim, fontSize: 13 }}>
          {mode === "signup" ? "Join the arena." : "Pick up where you left off."}
        </p>
      </div>

      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address"
        type="email" style={inputStyle} />
      <input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password"
        type="password" style={{ ...inputStyle, marginTop: 10 }} />

      {err && <p style={{ color: "#FF3D3D", fontSize: 12, marginTop: 8, textAlign: "center" }}>{err}</p>}

      <button onClick={handle} disabled={loading} style={{
        width: "100%", marginTop: 20,
        background: `linear-gradient(135deg,${B.orange},${B.orangeHot})`,
        border: "none", borderRadius: 16, color: "#000", fontWeight: 900,
        padding: "16px", cursor: loading ? "not-allowed" : "pointer", fontSize: 15,
        boxShadow: `0 8px 28px ${B.orange}55`, opacity: loading ? 0.7 : 1,
      }}>
        {loading ? "..." : mode === "signup" ? "Create Account" : "Sign In"}
      </button>

      <div style={{ display: "flex", gap: 16, marginTop: 20, justifyContent: "center" }}>
        {mode !== "login" && <button onClick={() => { setMode("login"); setErr(""); }} style={linkBtn}>Sign in with email</button>}
        {mode !== "signup" && <button onClick={() => { setMode("signup"); setErr(""); }} style={linkBtn}>Create account</button>}
      </div>
    </div>
  );
}
