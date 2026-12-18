import { cn } from "@/lib/utils";
import { Home, ShoppingBag, Users, Play, User } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

const tabs = [
  { name: "Home", path: "/", icon: Home },
  { name: "Shop", path: "/shop", icon: ShoppingBag },
  { name: "Movers", path: "/athletes", icon: Users },
  { name: "Collection", path: "/moves", icon: Play },
  { name: "Account", path: "/account", icon: User },
];

export function BottomTabBar() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="tab-bar-glass">
      <div className="flex items-center justify-evenly h-16 max-w-md mx-auto">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          const Icon = tab.icon;

          return (
            <NavLink
              key={tab.name}
              to={tab.path}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 min-w-[60px] transition-all duration-200",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "w-[34px] h-[34px] transition-transform duration-200",
                  active && "scale-110"
                )}
                strokeWidth={active ? 2.5 : 2}
              />
              <span
                className={cn(
                  "text-[10px] font-medium uppercase tracking-wider text-center w-full",
                  active && "font-semibold"
                )}
              >
                {tab.name}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
