import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { WaitlistDialog, Waitlist } from "@/components/site/WaitlistDialog";
import beachGroup from "@/assets/site/beach-group.jpg";
import beachRun from "@/assets/site/beach-run.jpg";

const SKOOL = "https://www.skool.com/dailymoves-locker-room-leaders-3057/about";
const YOUTUBE = "https://www.youtube.com/@darienmcclain1";

export default function MoversPage() {
  const [waitlist, setWaitlist] = useState<Waitlist | null>(null);

  return (
    <AppLayout>
      <SEO title="The Movers" description="A community for anyone building a stronger mentality. Learn, grow and evolve alongside people on a similar journey." />

      <section className="wrap">
        <div className="hero focus-left">
          <img src={beachGroup} alt="Four people talking in a circle on the beach" />
          <div>
            <h1>Join the Movers.</h1>
            <p>A community for anyone building a stronger mentality.</p>
            <div className="actions">
              <button type="button" className="pill light" onClick={() => setWaitlist("movers")}>Save my spot</button>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap statement">
        <h2>A Mover is someone committed to growth.</h2>
        <p>Through wins and losses, highs and lows, they keep showing up for the person they’re becoming. Stop trying to reinvent yourself. Evolving is the key.</p>
      </section>

      <section className="wrap belief">
        <img src={beachRun} alt="Three people running on the beach" loading="lazy" />
        <ul>
          <li><h3>Small moves create big change.</h3><p>Nobody gets there in a day. You get there daily.</p></li>
          <li><h3>Growth never stops.</h3><p>Progress gets celebrated here, and nobody is measured against you.</p></li>
          <li><h3>Your gifts are for people.</h3><p>When one person grows, they inspire others to grow too.</p></li>
        </ul>
      </section>

      <section className="wrap" id="start">
        <div className="section-head"><h2>Start today.</h2></div>
        <div className="ways">
          <Link to="/portal"><h3>Free member portal</h3><p>Set your targets and track your days.</p><ArrowRight /></Link>
          <a href={SKOOL} target="_blank" rel="noopener noreferrer"><h3>Locker Room on Skool</h3><p>Training content, stories and conversation.</p><ArrowRight /></a>
          <a href={YOUTUBE} target="_blank" rel="noopener noreferrer"><h3>YouTube</h3><p>Training videos, vlogs and the story behind it.</p><ArrowRight /></a>
        </div>
      </section>

      <WaitlistDialog list={waitlist} onClose={() => setWaitlist(null)} />
    </AppLayout>
  );
}
