import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Dumbbell, 
  TrendingUp, 
  PlayCircle,
  Gamepad2
} from "lucide-react";
import type { AppRole } from "@/types/portal";

const navItems = [
  { name: "Playbook", path: "/portal/resources", icon: Dumbbell, requiresRole: ["admin", "coach", "member", "user"] as AppRole[] },
  { name: "Game Stats", path: "/portal/progress", icon: TrendingUp },
  { name: "Film Study", path: "/portal/videos", icon: PlayCircle, requiresRole: ["admin", "coach", "member", "user"] as AppRole[] },
  { name: "Player Portal", path: "/player-portal", icon: Gamepad2 },
];

export function PortalSlidingNav() {
  const location = useLocation();
  const { role } = useAuth();

  const isActive = (path: string) => {
    if (path === "/portal") {
      return location.pathname === "/portal";
    }
    return location.pathname.startsWith(path);
  };

  // Filter nav items based on role
  const filteredNavItems = navItems.filter(item => {
    if (!item.requiresRole) return true;
    return item.requiresRole.includes(role || "free");
  });

  return (
    <div className="fixed top-14 left-0 right-0 z-30 bg-background/95 backdrop-blur-xl border-b border-border/50 md:hidden">
      <nav className="flex items-center gap-2 px-4 py-2 overflow-x-auto scrollbar-hide">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-all shrink-0 text-xs font-medium",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
