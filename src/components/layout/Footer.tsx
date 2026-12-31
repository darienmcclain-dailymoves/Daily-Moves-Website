import { Link } from "react-router-dom";
import { SignupForm } from "@/components/site/SignupForm";
import logo from "@/assets/site/logo.png";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="news">
          <h2>Keep moving with us.</h2>
          <p>New drops, community events and a word for your mindset.</p>
          <SignupForm list="newsletter" button="Subscribe" />
        </div>
        <div className="foot">
          <div>
            <img src={logo} alt="Daily Moves" width="900" height="138" />
            <p>Elevating lives through community. Everything changes when you do.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/movers">Movers</Link>
            <Link to="/shop">Shop</Link>
            <Link to="/#mindset">Mindset</Link>
            <Link to="/#journal">Journal</Link>
            <Link to="/portal">Member login</Link>
            <a href="https://www.youtube.com/@darienmcclain1" target="_blank" rel="noopener noreferrer">YouTube</a>
          </nav>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} Daily Moves</span>
          <Link to="/privacy-policy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
