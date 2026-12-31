import { Link, useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { MentalitySection } from "@/components/MentalitySection";
import { pillars } from "@/data/pillars";
import NotFound from "./NotFound";

export default function PillarPage() {
  const { pillar: slug } = useParams();
  const pillar = pillars.find((p) => p.slug === slug);
  if (!pillar) return <NotFound />;

  return (
    <AppLayout>
      <SEO title={pillar.name} description={pillar.line} />
      <section className="wrap pillar">
        <img src={pillar.image} alt="" />
        <div>
          <h1>{pillar.name}</h1>
          <p>{pillar.text}</p>
          <nav aria-label="Five pillars">
            {pillars.map((p) => (
              <Link key={p.slug} to={`/pillars/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined}>{p.name}</Link>
            ))}
          </nav>
        </div>
      </section>
      <div className="pb-16"><MentalitySection /></div>
    </AppLayout>
  );
}
