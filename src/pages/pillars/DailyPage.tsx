import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { CollectionProducts } from "@/components/shop/CollectionProducts";
import { PillarNav } from "@/components/PillarNav";
import { MentalitySection } from "@/components/MentalitySection";

export default function DailyPage() {
  return (
    <AppLayout>
      <SEO 
        title="Daily | Pillars"
        description="Daily - One of the five pillars of Daily Moves. Embrace the daily grind and build consistent habits."
      />

      <div className="min-h-screen pt-28 lg:pt-32">
        {/* Pillar Navigation - Full Width */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-8">
          <PillarNav activePillar="Daily" />
        </div>

        {/* Video Section - Full Width */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="aspect-video w-full bg-black/50 rounded-lg overflow-hidden">
            <video 
              className="w-full h-full object-cover"
              controls
              playsInline
            >
              <source src="/videos/hero-video.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>

        {/* Collection Description */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">Collection Description</h2>
          <p className="text-foreground/80 text-base md:text-lg leading-relaxed max-w-4xl">
            Daily represents the commitment to show up every single day. It's about embracing the grind, 
            building consistent habits, and understanding that greatness is built through daily dedication. 
            Every rep, every step, every moment counts towards your ultimate goal.
          </p>
        </section>

        {/* Shop Collection */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">Shop Collection</h2>
          <CollectionProducts collectionName="Daily" />
        </section>

        {/* Mentality Section */}
        <div className="pb-12">
          <MentalitySection />
        </div>
      </div>
    </AppLayout>
  );
}
