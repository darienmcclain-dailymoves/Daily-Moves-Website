import { Suspense, useState, useEffect } from "react";
import { Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/portal/ProtectedRoute";
import { PortalNav } from "@/components/portal/PortalNav";
import { PortalFooter } from "@/components/portal/PortalFooter";
import { NotificationBell } from "@/components/portal/NotificationBell";
import { PortalSlidingNav } from "@/components/portal/PortalSlidingNav";
import { useIsMobile } from "@/hooks/use-mobile";
import { useResourceNotifications } from "@/hooks/useResourceNotifications";
import { useAuth } from "@/contexts/AuthContext";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger,
  SheetTitle
} from "@/components/ui/sheet";
import { 
  Menu, 
  LayoutDashboard, 
  Flame, 
  Dumbbell, 
  Target, 
  TrendingUp, 
  MessageCircle, 
  Calendar, 
  PlayCircle, 
  Settings, 
  LogOut,
  User,
  Crown,
  Users,
  Gamepad2
} from "lucide-react";
import { UserAvatar } from "@/components/portal/UserAvatar";
import { usePushSubscription } from "@/hooks/usePushSubscription";
import fullLogo from "@/assets/logos/full-logo-new.png";

// Navigation items for the mobile drawer
const mobileNavItems: Array<{
  name: string;
  path: string;
  icon: typeof LayoutDashboard;
  requiresRole?: string[];
}> = [
  { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
  { name: "Team Huddle", path: "/portal/community", icon: Flame },
  { name: "Members", path: "/portal/users", icon: Users, requiresRole: ["admin"] },
  { name: "Playbook", path: "/portal/resources", icon: Dumbbell, requiresRole: ["admin", "coach", "member", "user"] },
  { name: "Season Goals", path: "/portal/targets", icon: Target },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Coach Talk", path: "/portal/messages", icon: MessageCircle, requiresRole: ["admin", "coach", "member"] },
  { name: "Training Calendar", path: "/portal/calendar", icon: Calendar, requiresRole: ["admin", "coach", "member"] },
  { name: "Film Study", path: "/portal/videos", icon: PlayCircle, requiresRole: ["admin", "coach", "member", "user"] },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
];

export default function PortalLayout() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, role, logout, needsOnboarding } = useAuth();
  const unreadCount = useUnreadMessages();
  
  const { subscribe: subscribePush } = usePushSubscription();
  
  // Enable real-time notifications for resource uploads (for admins)
  useResourceNotifications();

  // Auto-register push subscription if permission is already granted
  useEffect(() => {
    if (
      user?.id &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      subscribePush().then((ok) => {
        if (ok) console.log("[Push] Auto-registered push subscription");
      });
    }
  }, [user?.id, subscribePush]);

  // Redirect to onboarding if profile is incomplete
  useEffect(() => {
    if (needsOnboarding) {
      navigate("/portal/onboarding", { replace: true });
    }
  }, [needsOnboarding, navigate]);

  // Filter nav items based on role
  const filteredNavItems = mobileNavItems.filter(item => {
    if (!item.requiresRole) return true;
    return item.requiresRole.includes(role || "free");
  });

  const isActive = (path: string) => {
    if (path === "/portal") {
      return location.pathname === "/portal";
    }
    return location.pathname.startsWith(path);
  };

  const handleNavClick = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background flex flex-col">
        <PortalNav />
        
        {/* Mobile Header with Hamburger Menu */}
        {isMobile && (
          <header className="fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-xl border-b border-border/50 md:hidden">
            <div className="flex items-center justify-between h-14 px-4">
              {/* Hamburger Menu */}
              <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <SheetTrigger asChild>
                  <button className="p-2 -ml-2 hover:bg-accent rounded-lg transition-colors">
                    <Menu className="w-6 h-6" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0 flex flex-col">
                  <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                  
                  {/* Logo Header */}
                  <div className="p-4 border-b border-border/50">
                    <img src={fullLogo} alt="Daily Moves" className="h-12" />
                  </div>

                  {/* Navigation Items */}
                  <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {filteredNavItems.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.path);
                      const showBadge = item.path === "/portal/messages" && unreadCount > 0;
                      
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={handleNavClick}
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${
                            active 
                              ? "bg-primary text-primary-foreground font-medium" 
                              : "text-muted-foreground hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span>{item.name}</span>
                          {showBadge && (
                            <span className="absolute right-4 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                              {unreadCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}

                    {/* Upgrade Button for Free Users */}
                    {role === "free" && (
                      <Link
                        to="/portal/upgrade"
                        onClick={handleNavClick}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl mt-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-medium hover:opacity-90 transition-opacity"
                      >
                        <Crown className="w-5 h-5" />
                        <span>Upgrade Plan</span>
                      </Link>
                    )}
                  </nav>

                  {/* User Section */}
                  <div className="border-t border-border/50 p-4 space-y-3">
                    {/* User Profile */}
                    <div className="flex items-center gap-3 px-2 py-2">
                      <UserAvatar 
                        avatarUrl={user?.avatar_url}
                        avatarCrop={user?.avatar_crop}
                        fullName={user?.full_name}
                        size="md"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{user?.full_name || "User"}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                      </div>
                    </div>

                    {/* Settings Link */}
                    <Link
                      to="/portal/profile"
                      onClick={handleNavClick}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                        isActive("/portal/profile")
                          ? "bg-primary text-primary-foreground font-medium"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      }`}
                    >
                      <Settings className="w-5 h-5" />
                      <span>Settings</span>
                    </Link>

                    {/* Logout Button */}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all w-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </SheetContent>
              </Sheet>

              {/* Logo/Title */}
              <img src={fullLogo} alt="Daily Moves" className="h-8" />

              {/* Notification Bell */}
              <NotificationBell />
            </div>
          </header>
        )}
        
        {/* Sliding Navigation Bar - CSS handles mobile-only visibility */}
        <PortalSlidingNav />
        
        {/* Main content area - add top padding for mobile header + sliding nav */}
        <main className={`flex-1 ${isMobile ? "pb-20 pt-28" : "ml-64"}`}>
          <div className="p-4 md:p-6 lg:p-8">
            <Suspense fallback={null}><Outlet /></Suspense>
          </div>
        </main>
        
        {/* Inspirational Footer - hide on messages page */}
        {location.pathname !== "/portal/messages" && (
          <div className={isMobile ? "pb-20" : "ml-64"}>
            <PortalFooter />
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
