import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Headline } from "@/components/ui/Headline";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { SEO } from "@/components/SEO";

const DROP_DATE = new Date("2026-02-27T00:00:00");

function useCountdown(targetDate: Date) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  function calculateTimeLeft(target: Date) {
    const difference = target.getTime() - new Date().getTime();
    if (difference <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

export default function ShopPage() {
  const timeLeft = useCountdown(DROP_DATE);
  const videoRef = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = document.getElementById('shop-video') as HTMLVideoElement;
    if (video) {
      video.currentTime = 3;
    }
  }, []);

  return (
    <AppLayout>
      <SEO 
        title="Shop"
        description="Shop performance gear designed for athletes who move daily. Premium athletic wear and training essentials."
      />

      {/* Hero Section with Video and Countdown */}
      <section className="relative h-[60vh] lg:h-[80vh] overflow-hidden">
        <div className="absolute inset-0">
          <video
            id="shop-video"
            src="/videos/shop-video.mov"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="hero-overlay absolute inset-0" />
        </div>
        
        <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col justify-center items-center text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-3 h-3 lg:w-4 lg:h-4 rounded-full bg-orange-500 animate-pulse" />
            <Headline as="h2" size="lg" className="text-white drop-shadow-lg lg:text-4xl">
              Next Drop
            </Headline>
          </div>
          <p className="text-white/80 text-base lg:text-xl mb-6">02.27.2026</p>
          <div className="grid grid-cols-4 gap-6 lg:gap-16 text-center">
            <div>
              <span className="text-4xl lg:text-8xl font-bold text-white block drop-shadow-lg">{timeLeft.days}</span>
              <span className="text-sm lg:text-lg text-white/80">Days</span>
            </div>
            <div>
              <span className="text-4xl lg:text-8xl font-bold text-white block drop-shadow-lg">{timeLeft.hours}</span>
              <span className="text-sm lg:text-lg text-white/80">Hrs</span>
            </div>
            <div>
              <span className="text-4xl lg:text-8xl font-bold text-white block drop-shadow-lg">{timeLeft.minutes}</span>
              <span className="text-sm lg:text-lg text-white/80">Min</span>
            </div>
            <div>
              <span className="text-4xl lg:text-8xl font-bold text-white block drop-shadow-lg">{timeLeft.seconds}</span>
              <span className="text-sm lg:text-lg text-white/80">Sec</span>
            </div>
          </div>
          <button className="mt-8 px-6 py-3 bg-primary border border-primary rounded-full text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
            Notify Me
          </button>
        </div>
      </section>

      {/* All Products Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
        <Headline as="h2" size="lg" className="mb-8 lg:mb-12">
          All Products
        </Headline>
        <ProductGrid />
      </section>
    </AppLayout>
  );
}