import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { CollectionProducts } from "@/components/shop/CollectionProducts";
import { PillarNav } from "@/components/PillarNav";
import { MentalitySection } from "@/components/MentalitySection";

export default function ForwardPage() {
  return (
    <AppLayout>
      <SEO 
        title="Forward | Pillars"
        description="Forward - One of the five pillars of Daily Moves. Keep pushing forward and never look back."
      />

      <div className="min-h-screen pt-28 lg:pt-32">
        {/* Pillar Navigation - Full Width */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-8">
          <PillarNav activePillar="Forward" />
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
            Forward is about relentless progress. Never look back, never second-guess. Keep pushing ahead 
            with unwavering focus and determination. The path to success is always forward—one step at a time, 
            one day at a time.
          </p>
        </section>

        {/* Shop Collection */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">Shop Collection</h2>
          <CollectionProducts collectionName="Forward" />
        </section>

        {/* Mentality Section */}
        <div className="pb-12">
          <MentalitySection />
        </div>
      </div>
    </AppLayout>
  );
}
