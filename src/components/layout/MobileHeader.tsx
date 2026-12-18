import { cn } from "@/lib/utils";
import { NavLink, useLocation } from "react-router-dom";
import { User, LayoutGrid } from "lucide-react";
import { CartDrawer } from "@/components/shop/CartDrawer";
 import fullLogo from "@/assets/logos/full-logo-new.png";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Movers", path: "/athletes" },
  { name: "Shop", path: "/shop" },
];

export function MobileHeader() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="px-4">
        {/* Top row: Logo and icons */}
        <div className="flex items-center justify-between h-14">
          <NavLink to="/" className="flex items-center">
            <img src={fullLogo} alt="DailyMoves" className="h-15" />
          </NavLink>

          <div className="flex items-center gap-2">
            <NavLink
              to="/portal"
              className={cn(
                "p-2 transition-colors",
                isActive("/portal") ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="w-5 h-5" />
            </NavLink>
            <NavLink
              to="/account"
              className={cn(
                "p-2 transition-colors",
                isActive("/account") ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <User className="w-5 h-5" />
            </NavLink>
            <CartDrawer />
          </div>
        </div>

        {/* Navigation tabs */}
        <nav className="flex items-center justify-between -mx-1 pb-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={cn(
                "flex-1 text-center text-xs font-medium uppercase tracking-wider transition-colors duration-200 py-2 px-1 rounded-md",
                isActive(link.path)
                  ? "text-foreground bg-primary/10"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
