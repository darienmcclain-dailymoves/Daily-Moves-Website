import { useEffect, useRef, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { SEO } from "@/components/SEO";
import { WaitlistDialog, Waitlist } from "@/components/site/WaitlistDialog";

export default function ShopPage() {
  const [waitlist, setWaitlist] = useState<Waitlist | null>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (video.current) video.current.currentTime = 3;
  }, []);

  return (
    <AppLayout>
      <SEO title="Shop" description="Daily Moves gear for anyone who wants more. Free shipping on U.S. orders of $150 or more." />

      <section className="wrap">
        <div className="hero">
          <video ref={video} src="/videos/shop-video.mp4" autoPlay muted loop playsInline />
          <div>
            <h1>Wear the mentality.</h1>
            <p>Free shipping on U.S. orders of $150 or more.</p>
            <div className="actions">
              <button type="button" className="pill light" onClick={() => setWaitlist("drops")}>Hear about the next drop</button>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="section-head"><h2>All products</h2></div>
        <ProductGrid />
      </section>

      <WaitlistDialog list={waitlist} onClose={() => setWaitlist(null)} />
    </AppLayout>
  );
}
