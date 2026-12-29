import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { ProductCard } from "@/components/shop/ProductCard";
import { JournalCover } from "@/components/site/JournalCover";
import { WaitlistDialog, Waitlist } from "@/components/site/WaitlistDialog";
import { fetchProducts } from "@/lib/shopify";
import { pillars } from "@/data/pillars";
import beachSprint from "@/assets/site/beach-sprint.jpg";
import beachGroup from "@/assets/site/beach-group.jpg";

export default function HomePage() {
  const [waitlist, setWaitlist] = useState<Waitlist | null>(null);
  const { data: products } = useQuery({
    queryKey: ["shopify-products-featured"],
    queryFn: () => fetchProducts(4),
  });

  return (
    <AppLayout>
      <SEO />

      <section className="wrap">
        <div className="hero">
          <img src={beachSprint} alt="Five people sprinting together on the beach" />
          <div>
            <h1>Small moves create big change.</h1>
            <p>A community, a journal and gear for anyone building a stronger mentality.</p>
            <div className="actions">
              <Link className="pill light" to="/movers">Join the Movers</Link>
              <Link className="pill glass" to="/shop">Shop the gear</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap statement">
        <h2>You haven’t arrived. You’re on the way.</h2>
        <p>Daily Moves is for people building something, overcoming something, or figuring out who they are. You don’t have to be an athlete. You just have to keep showing up for the person you’re becoming.</p>
      </section>

      <section className="wrap split">
        <article className="panel movers">
          <img src={beachGroup} alt="Four people talking in a circle on the beach" loading="lazy" />
          <div>
            <h2>Growth was never meant to be a solo journey.</h2>
            <p>The Movers is where people learn, grow and push each other. Encouragement replaces comparison.</p>
            <Link className="pill light" to="/movers">Meet the Movers</Link>
          </div>
        </article>
        <article className="panel journal" id="journal">
          <JournalCover />
          <div>
            <h2>One page a day for your mindset.</h2>
            <p>The Daily Moves journal is almost here.</p>
            <button type="button" className="pill" onClick={() => setWaitlist("journal")}>Get first access</button>
          </div>
        </article>
      </section>

      <section className="wrap" id="mindset">
        <div className="section-head"><h2>Five pillars. One mindset.</h2></div>
        <ul className="pillars">
          {pillars.map((p) => (
            <li key={p.name}>
              <Link to={p.path}>
                <img src={p.image} alt="" loading="lazy" />
                <span><h3>{p.name}</h3><p>{p.line}</p></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {!!products?.length && (
        <section className="wrap">
          <div className="section-head">
            <div><h2>Wear the mentality.</h2><p>Free shipping on U.S. orders of $150 or more.</p></div>
            <Link className="pill" to="/shop">Shop all</Link>
          </div>
          <div className="products">
            {products.map((p) => <ProductCard key={p.node.id} product={p} />)}
          </div>
        </section>
      )}

      <WaitlistDialog list={waitlist} onClose={() => setWaitlist(null)} />
    </AppLayout>
  );
}
