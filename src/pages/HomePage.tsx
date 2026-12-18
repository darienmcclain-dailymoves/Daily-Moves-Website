import { AppLayout } from "@/components/layout/AppLayout";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { SEO } from "@/components/SEO";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts, ShopifyProduct } from "@/lib/shopify";
import { ProductCard } from "@/components/shop/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { PillarCards } from "@/components/PillarCard";
const heroSlides = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1600&auto=format&fit=crop&q=80",
    title: "welcome to daily moves",
    subtitle: "New Collection",
    cta: "Shop Now",
  },
];


export default function HomePage() {
  const { data: products, isLoading } = useQuery({
    queryKey: ['shopify-products-featured'],
    queryFn: () => fetchProducts(4),
  });

  return (
    <AppLayout>
      <SEO />
      {/* Hero Section - Cinematic for desktop */}
      <section className="relative h-[60vh] lg:h-[80vh] overflow-hidden">
        <div className="absolute inset-0">
          <video
            src="/videos/hero-video.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        
        <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col justify-end pb-12 lg:pb-20">
          <Headline as="h1" size="xl" className="text-white text-shadow-lg mb-6 lg:mb-8 text-3xl lg:text-5xl xl:text-6xl">
            {heroSlides[0].title}
          </Headline>
          <Link to="/shop">
            <AthleticButton variant="primary" size="lg" className="text-base lg:text-lg px-8 lg:px-12">
              {heroSlides[0].cta}
              <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6" />
            </AthleticButton>
          </Link>
        </div>
      </section>

      {/* Rotating Banner */}
      <div className="bg-primary text-primary-foreground py-1 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-8 text-sm font-medium uppercase tracking-wider">
              Free shipping on U.S. Orders $150+
            </span>
          ))}
        </div>
      </div>

      {/* Five Pillars Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
        <PillarCards showHeader />
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
        <div className="flex items-center justify-between mb-8 lg:mb-12">
          <Headline as="h2" size="md" className="text-2xl lg:text-3xl">
            Featured Products
          </Headline>
          <Link to="/shop">
            <AthleticButton variant="primary" size="sm">
              View All
              <ChevronRight className="w-4 h-4" />
            </AthleticButton>
          </Link>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-square rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
            {products.map((product: ShopifyProduct) => (
              <ProductCard key={product.node.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No products found</p>
            <p className="text-muted-foreground text-sm mt-2">
              Add products by telling the chat what you want to sell.
            </p>
          </div>
        )}
      </section>




      {/* Footer spacer */}
      <div className="h-12 lg:h-20" />
    </AppLayout>
  );
}
