import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useUnreadMessages } from "@/hooks/useUnreadMessages";
import { NotificationBell } from "@/components/portal/NotificationBell";
import { UserAvatar } from "@/components/portal/UserAvatar";
import { 
  LayoutDashboard, 
  Dumbbell, 
  TrendingUp, 
  MessageCircle, 
  PlayCircle,
  Users,
  LogOut,
  Settings,
  Target,
  Flame,
  Calendar,
  Crown,
  ClipboardList,
  Gamepad2
} from "lucide-react";
 import fullLogo from "@/assets/logos/full-logo-new.png";

// Free role nav items (limited access - no playbook/film study)
const freeNavItems = [
  { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
  { name: "Huddle", path: "/portal/community", icon: Flame },
  { name: "Season Goals", path: "/portal/targets", icon: Target },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
];

// User role nav items (no messages or calendar access)
const userNavItems = [
  { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
  { name: "Huddle", path: "/portal/community", icon: Flame },
  { name: "Playbook", path: "/portal/resources", icon: Dumbbell },
  { name: "Season Goals", path: "/portal/targets", icon: Target },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Film Study", path: "/portal/videos", icon: PlayCircle },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
];

// Member role nav items (has messages access)
const memberNavItems = [
  { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
  { name: "Huddle", path: "/portal/community", icon: Flame },
  { name: "Playbook", path: "/portal/resources", icon: Dumbbell },
  { name: "Season Goals", path: "/portal/targets", icon: Target },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Coach Talk", path: "/portal/messages", icon: MessageCircle },
  { name: "Training Calendar", path: "/portal/calendar", icon: Calendar },
  { name: "Film Study", path: "/portal/videos", icon: PlayCircle },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
];

// Coach role nav items (same as member but different label display)
const coachNavItems = [
  { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
  { name: "Huddle", path: "/portal/community", icon: Flame },
  { name: "Playbook", path: "/portal/resources", icon: Dumbbell },
  { name: "Season Goals", path: "/portal/targets", icon: Target },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Coach Talk", path: "/portal/messages", icon: MessageCircle },
  { name: "Training Calendar", path: "/portal/calendar", icon: Calendar },
  { name: "Film Study", path: "/portal/videos", icon: PlayCircle },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
];

// Admin role nav items
const adminNavItems = [
  { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
  { name: "Huddle", path: "/portal/community", icon: Flame },
  { name: "Members", path: "/portal/users", icon: Users },
  { name: "Playbook", path: "/portal/resources", icon: Dumbbell },
  { name: "Season Goals", path: "/portal/targets", icon: Target },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Coach Talk", path: "/portal/messages", icon: MessageCircle },
  { name: "Training Calendar", path: "/portal/calendar", icon: Calendar },
  { name: "Film Study", path: "/portal/videos", icon: PlayCircle },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
  { name: "Settings", path: "/portal/settings", icon: Settings },
];

export function PortalNav() {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const isMobile = useIsMobile();
  const unreadCount = useUnreadMessages();

  const navItems = role === "admin" 
    ? adminNavItems 
    : role === "coach"
      ? coachNavItems
      : role === "member" 
        ? memberNavItems 
        : role === "user"
          ? userNavItems
          : freeNavItems;

  // Dynamic mobile bottom nav items based on role
  // Default to Coach Talk layout during loading (role === null) to prevent flicker
  const mobileBottomNavItems = role === "admin"
    ? [
        { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
        { name: "Scouting Report", path: "/portal/scouting-report", icon: ClipboardList },
        { name: "Huddle", path: "/portal/community", icon: Flame },
        { name: "Members", path: "/portal/users", icon: Users },
      ]
    : role === "free"
      ? [
            { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
            { name: "Scouting Report", path: "/portal/scouting-report", icon: ClipboardList },
            { name: "Huddle", path: "/portal/community", icon: Flame },
            { name: "Season Goals", path: "/portal/targets", icon: Target },
          ]
      : [
          { name: "Locker Room", path: "/portal", icon: LayoutDashboard },
          { name: "Scouting Report", path: "/portal/scouting-report", icon: ClipboardList },
          { name: "Huddle", path: "/portal/community", icon: Flame },
          { name: "Season Goals", path: "/portal/targets", icon: Target },
        ];

  const isActive = (path: string) => {
    if (path === "/portal") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  if (isMobile) {
    // Mobile bottom navigation
    return (
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-area-inset-bottom">
        <div className="flex justify-around items-center py-2">
          {mobileBottomNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 transition-colors relative",
                isActive(item.path)
                  ? "text-orange-500"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className="relative">
                <item.icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  // Desktop sidebar
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border flex flex-col z-40">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link to="/">
          <img src={fullLogo} alt="Daily Moves" className="h-14" />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  isActive(item.path)
                    ? "bg-orange-500 text-white"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
              <div className="relative">
                  <item.icon className="w-5 h-5" />
                  {item.name === "Coach Talk" && unreadCount > 0 && (
                    <span className="absolute -top-1 -right-2 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </div>
                <span className="font-medium">{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-4">
          <UserAvatar 
            avatarUrl={user?.avatar_url}
            avatarCrop={user?.avatar_crop}
            fullName={user?.full_name}
            size="md"
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{user?.full_name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
          <NotificationBell />
        </div>

        {role === "free" && (
          <Link
            to="/portal/upgrade"
            className="mb-3 flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-black rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            <Crown className="w-4 h-4" />
            Upgrade Plan
          </Link>
        )}

        <div className="flex gap-2">
          <Link
            to="/portal/profile"
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>
          <button
            onClick={logout}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
