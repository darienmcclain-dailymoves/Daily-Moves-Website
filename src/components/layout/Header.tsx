import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { CartDrawer } from "@/components/shop/CartDrawer";
import logo from "@/assets/site/logo.png";

const links = [
  { name: "Movers", to: "/movers" },
  { name: "Shop", to: "/shop" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location]);

  return (
    <header className="site-header">
      <div className="bar">
        <Link to="/" className="logo"><img src={logo} alt="Daily Moves home" width="900" height="138" /></Link>
        <nav id="site-nav" aria-label="Main" className={open ? "open" : undefined}>
          {links.map((l) => <NavLink key={l.to} to={l.to}>{l.name}</NavLink>)}
          <Link to="/#mindset">Mindset</Link>
          <Link to="/portal">Member login</Link>
        </nav>
        <div className="tools">
          <CartDrawer />
          <button type="button" className="menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
