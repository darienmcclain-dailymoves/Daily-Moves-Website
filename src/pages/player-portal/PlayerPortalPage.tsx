import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePlayer } from "@/hooks/usePlayer";
import { B } from "./constants";
import { SplashScreen } from "./SplashScreen";
import { AuthScreen } from "./AuthScreen";
import { OnboardingScreen } from "./OnboardingScreen";
import { PortalScreen } from "./PortalScreen";
import type { CreatePlayerData } from "./types";
import type { User } from "@supabase/supabase-js";

export default function PlayerPortalPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const db = usePlayer(user?.id);

  const [appScreen, setAppScreen] = useState<"splash" | "auth" | "onboarding" | "portal">("splash");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { setAppScreen("splash"); return; }
    if (db.loading) return;
    if (db.error || !db.player) { setAppScreen("onboarding"); return; }
    if (!db.player.onboarding_complete) { setAppScreen("onboarding"); return; }
    setAppScreen("portal");
  }, [authLoading, user, db.loading, db.player, db.error]);

  const handleOnboardingComplete = async (data: CreatePlayerData) => {
    setSavingProfile(true);
    await db.createPlayer(data);
    setSavingProfile(false);
    setAppScreen("portal");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAppScreen("splash");
  };

  if (authLoading || (user && db.loading)) {
    return (
      <div style={{ minHeight: "100vh", background: B.black, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", border: `4px solid ${B.xdim}`, borderTop: `4px solid ${B.orange}`, animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
          <div style={{ color: B.dim, fontSize: 12, letterSpacing: 2 }}>LOADING</div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  if (savingProfile) {
    return (
      <div style={{ minHeight: "100vh", background: B.black, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16, animation: "bounce 0.6s ease infinite alternate" }}>🏀</div>
          <div style={{ color: B.orange, fontWeight: 900, fontSize: 18, letterSpacing: -0.5 }}>Building your player...</div>
          <div style={{ color: B.dim, fontSize: 12, marginTop: 8 }}>Setting up your arena</div>
        </div>
        <style>{`@keyframes bounce { to { transform: translateY(-12px) } }`}</style>
      </div>
    );
  }

  if (appScreen === "splash") return <SplashScreen onStart={() => setAppScreen("auth")} />;
  if (appScreen === "auth") return <AuthScreen onSuccess={() => setAppScreen(db.player?.onboarding_complete ? "portal" : "onboarding")} />;
  if (appScreen === "onboarding") return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  if (appScreen === "portal") return <PortalScreen db={db} onSignOut={handleSignOut} />;

  return null;
}
