import { cn } from "@/lib/utils";
import { NavLink, useLocation } from "react-router-dom";
import { Search, User, LayoutGrid } from "lucide-react";
import { CartDrawer } from "@/components/shop/CartDrawer";
 import fullLogo from "@/assets/logos/full-logo-new.png";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/shop" },
  { name: "Movers", path: "/athletes" },
];

export function DesktopHeader() {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <NavLink to="/" className="flex items-center">
            <img src={fullLogo} alt="DailyMoves" className="h-10 lg:h-40" />
          </NavLink>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={cn(
                  "text-sm font-medium uppercase tracking-wider transition-colors duration-200 relative py-2",
                  isActive(link.path)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.name}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </NavLink>
            ))}
          </nav>

          {/* Utility Icons */}
          <div className="flex items-center gap-4 lg:gap-6">
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <NavLink
              to="/portal"
              className={cn(
                "p-2 transition-colors",
                isActive("/portal") ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
              title="Member Portal"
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
      </div>
    </header>
  );
}
