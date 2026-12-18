import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { CollectionProducts } from "@/components/shop/CollectionProducts";
import { PillarNav } from "@/components/PillarNav";
import { MentalitySection } from "@/components/MentalitySection";

export default function InfinityPage() {
  return (
    <AppLayout>
      <SEO 
        title="Infinity | Pillars"
        description="Infinity - One of the five pillars of Daily Moves. Embrace limitless potential and endless growth."
      />

      <div className="min-h-screen pt-28 lg:pt-32">
        {/* Pillar Navigation - Full Width */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-8">
          <PillarNav activePillar="Infinity" />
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
            Infinity represents limitless potential and endless growth. There are no boundaries to what you can 
            achieve when you commit to continuous improvement. Embrace the infinite journey of becoming the best 
            version of yourself.
          </p>
        </section>

        {/* Shop Collection */}
        <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12">
          <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">Shop Collection</h2>
          <CollectionProducts collectionName="Infinity" />
        </section>

        {/* Mentality Section */}
        <div className="pb-12">
          <MentalitySection />
        </div>
      </div>
    </AppLayout>
  );
}
