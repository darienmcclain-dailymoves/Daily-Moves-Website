import { Link } from "react-router-dom";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
 import fullLogo from "@/assets/logos/full-logo-new.png";

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Handle newsletter subscription
    console.log("Subscribe:", email);
    setEmail("");
  };

  return (
    <footer>
      {/* Newsletter Section */}
      <div className="bg-muted text-foreground">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-wider mb-1">Newsletter</h3>
              <p className="text-sm text-muted-foreground">
                Subscribe for priority access to product drops, community events, promotions, and more.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="flex items-center gap-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="bg-transparent border-b border-foreground/50 focus:border-foreground px-2 py-1.5 text-foreground placeholder:text-muted-foreground outline-none min-w-[200px] lg:min-w-[280px] text-sm"
                required
              />
              <button 
                type="submit"
                className="flex items-center gap-2 font-medium text-sm border-b border-foreground pb-1.5 hover:opacity-70 transition-opacity"
              >
                Subscribe
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 lg:gap-12">
            {/* Logo */}
            <div>
              <Link to="/" className="inline-block">
                <img src={fullLogo} alt="DailyMoves" className="h-20 md:h-32 lg:h-40 brightness-0" />
              </Link>
            </div>

            {/* Mantra - spans 2 columns in the middle */}
            <div className="md:col-span-2">
              <h4 className="font-bold uppercase tracking-wider mb-2 text-sm">Mantra</h4>
              <p className="text-sm text-primary-foreground/80 leading-relaxed">
                Elevating Lives Through Community. Providing a space to grow as individuals. Everything changes when you do.
              </p>
            </div>

            {/* Footer Menu */}
            <div>
              <h4 className="font-bold uppercase tracking-wider mb-2 text-sm">Footer Menu</h4>
              <nav className="space-y-1 text-sm">
                <Link to="/" className="block text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  Home
                </Link>
                <Link to="/shop" className="block text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  Shop
                </Link>
                <Link to="/athletes" className="block text-primary-foreground/80 hover:text-primary-foreground transition-colors">
                  Movers
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4 border-t border-primary-foreground/20">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <p className="text-xs text-primary-foreground/70">
              © {new Date().getFullYear()}, DAILYMOVES.
            </p>
            <div className="flex items-center gap-4 text-xs text-primary-foreground/70">
              <Link to="/privacy-policy" className="hover:text-primary-foreground transition-colors">Privacy policy</Link>
              <span>·</span>
              <Link to="#" className="hover:text-primary-foreground transition-colors">Refund policy</Link>
              <span>·</span>
              <Link to="#" className="hover:text-primary-foreground transition-colors">Contact information</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
