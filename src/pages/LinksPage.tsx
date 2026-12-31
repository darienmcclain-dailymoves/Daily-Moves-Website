import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SEO } from "@/components/SEO";
import { JournalCover } from "@/components/site/JournalCover";
import { WaitlistDialog, Waitlist } from "@/components/site/WaitlistDialog";
import logo from "@/assets/site/logo.png";
import mark from "@/assets/site/mark.png";
import run from "@/assets/site/run.jpg";
import runTall from "@/assets/site/run-tall.jpg";

// Paste the real checkout links here when they are live. While one is empty, its button opens the waitlist.
const LINKS = { movers: "", journal: "" };

const Go = () => <i className="go"><ArrowRight size={20} strokeWidth={2.6} /></i>;

export default function LinksPage() {
  const [waitlist, setWaitlist] = useState<Waitlist | null>(null);

  const card = (key: keyof typeof LINKS, children: React.ReactNode) =>
    LINKS[key]
      ? <a className={key} href={LINKS[key]}>{children}</a>
      : <button type="button" className={key} onClick={() => setWaitlist(key)}>{children}</button>;

  return (
    <main className="links-page">
      <SEO title="Darien McClain" description="Join the Movers, get the journal, or visit Daily Moves." />
      <header>
        <picture>
          <source media="(min-width:760px)" srcSet={runTall} />
          <img src={run} alt="Darien McClain running on the beach in a training tank" />
        </picture>
        <img className="logo" src={logo} alt="Daily Moves" width="900" height="138" />
        <div className="name">
          <h1>Darien<br />McClain</h1>
          <p>Small moves create<br />big change.</p>
        </div>
      </header>
      <nav aria-label="Links">
        {card("movers", <>
          <img className="mark" src={mark} alt="" />
          <span><h2>Join the Movers<br />community</h2><p>For anyone building a stronger mentality.</p></span><Go />
        </>)}
        {card("journal", <>
          <JournalCover className="cover" />
          <span><h2>Buy the journal</h2><p>One page a day for your mindset.</p></span><Go />
        </>)}
        <Link className="website" to="/">
          <span><h2>Go to the website</h2><p>Daily Moves is a way of life.</p></span><Go />
        </Link>
      </nav>
      <WaitlistDialog list={waitlist} onClose={() => setWaitlist(null)} />
    </main>
  );
}
