import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, AuthState, AppRole } from "@/types/portal";
import type { Session } from "@supabase/supabase-js";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  loginWithMagicLink: (email: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  signup: (email: string, password: string, fullName: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  refreshRole: () => Promise<void>;
  needsOnboarding: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    role: null,
    isLoading: true,
    isAuthenticated: false,
  });
  
  // Track if we're currently fetching user data to avoid duplicate calls
  const fetchingRef = useRef<string | null>(null);

  // Fetch user profile and role from database
  const fetchUserData = async (userId: string, email: string): Promise<{ user: User; role: AppRole } | null> => {
    // Prevent duplicate fetches for the same user
    if (fetchingRef.current === userId) {
      return null;
    }
    fetchingRef.current = userId;
    
    try {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError) {
        console.error("Error fetching profile:", profileError);
        // Profile fetch failed but session is valid - keep authenticated
        fetchingRef.current = null;
        return null;
      }

      // Fetch role using the security definer function
      const { data: roleData, error: roleError } = await supabase
        .rpc("get_user_role", { _user_id: userId });

      if (roleError) {
        console.error("Error fetching role:", roleError);
      }

      const user: User = {
        id: profile.id,
        email: profile.email || email,
        full_name: profile.full_name,
        handle: profile.handle,
        avatar_url: profile.avatar_url,
        avatar_crop: profile.avatar_crop || undefined,
        sport: profile.sport,
        goals: profile.goals,
        bio: profile.bio,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
      };

      fetchingRef.current = null;
      return { user, role: (roleData as AppRole) || "user" };
    } catch (error) {
      console.error("Error in fetchUserData:", error);
      fetchingRef.current = null;
      return null;
    }
  };

  // Handle session - called when we have a valid session
  const handleSession = async (session: Session | null) => {
    if (session?.user) {
      // Session exists - user IS authenticated even before we fetch profile
      setAuthState(prev => ({
        ...prev,
        isAuthenticated: true,
        isLoading: true,
      }));
      
      const userData = await fetchUserData(session.user.id, session.user.email || "");
      if (userData) {
        setAuthState({
          user: userData.user,
          role: userData.role,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        // Profile fetch failed but session is still valid
        // Keep authenticated but show minimal user info
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          isAuthenticated: true,
        }));
      }
    } else {
      // No session - not authenticated
      setAuthState({
        user: null,
        role: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  };

  // Set up auth state listener
  useEffect(() => {
    // Set up auth state change listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Auth event:", event);
        
        // Handle all relevant auth events
        if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") {
          if (session?.user) {
            // Use setTimeout to avoid blocking the auth callback
            setTimeout(() => {
              handleSession(session);
            }, 0);
          }
        } else if (event === "SIGNED_OUT") {
          setAuthState({
            user: null,
            role: null,
            isLoading: false,
            isAuthenticated: false,
          });
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      await handleSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Login error:", error);
      throw error;
    }

    return true;
  };

  const loginWithMagicLink = async (email: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin + "/portal",
      },
    });

    if (error) {
      console.error("Magic link error:", error);
      throw error;
    }

    return true;
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/portal",
      },
    });

    if (error) {
      console.error("Google login error:", error);
      throw error;
    }

    return true;
  };

  const signup = async (email: string, password: string, fullName: string): Promise<boolean> => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + "/portal",
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      console.error("Signup error:", error);
      throw error;
    }

    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setAuthState({
      user: null,
      role: null,
      isLoading: false,
      isAuthenticated: false,
    });
  };

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    if (!authState.user) return false;

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: updates.full_name,
        handle: updates.handle,
        avatar_url: updates.avatar_url,
        avatar_crop: updates.avatar_crop,
        sport: updates.sport,
        goals: updates.goals,
        bio: updates.bio,
      })
      .eq("id", authState.user.id);

    if (error) {
      console.error("Update profile error:", error);
      return false;
    }

    // Update local state
    setAuthState(prev => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...updates, updated_at: new Date().toISOString() } : null,
    }));

    return true;
  };

  // Refresh role from database (useful after checkout success)
  const refreshRole = async (): Promise<void> => {
    if (!authState.user) return;
    
    try {
      const { data: roleData, error } = await supabase.rpc("get_user_role", { 
        _user_id: authState.user.id 
      });
      
      if (error) {
        console.error("Error refreshing role:", error);
        return;
      }
      
      if (roleData && roleData !== authState.role) {
        console.log("Role updated:", roleData);
        setAuthState(prev => ({ ...prev, role: roleData as AppRole }));
      }
    } catch (error) {
      console.error("Error in refreshRole:", error);
    }
  };

  // Check if user needs onboarding (no sport or handle set)
  const needsOnboarding = authState.isAuthenticated && authState.user !== null && (!authState.user.sport || !authState.user.handle);

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        loginWithMagicLink,
        loginWithGoogle,
        signup,
        logout,
        updateProfile,
        refreshRole,
        needsOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
