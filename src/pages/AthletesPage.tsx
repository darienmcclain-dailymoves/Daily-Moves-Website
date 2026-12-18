import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Headline } from "@/components/ui/Headline";
import { GlassCard } from "@/components/ui/GlassCard";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import { Users, ExternalLink, ChevronRight, Youtube } from "lucide-react";
import lockerRoomBg from "@/assets/backgrounds/locker-room.jpeg";
import coachingCardImg from "@/assets/backgrounds/coaching-desk.jpeg";
import lockerRoomCardImg from "@/assets/backgrounds/locker-room-4.jpeg";
import youtubeLogoImg from "@/assets/logos/youtube-logo.png";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

import carousel1 from "@/assets/movers/carousel-1.jpg";
import carousel2 from "@/assets/movers/carousel-2.jpg";
import carousel3 from "@/assets/movers/carousel-3.jpg";
import carousel4 from "@/assets/movers/carousel-4.jpg";
import carousel5 from "@/assets/movers/carousel-5.jpg";
import carousel6 from "@/assets/movers/carousel-6.jpg";

const carouselImages = [
  { src: carousel1, alt: "Group beach sprint training", position: "object-center" },
  { src: carousel2, alt: "Motion blur sprint", position: "object-center" },
  { src: carousel3, alt: "Athlete running on beach", position: "object-center" },
  { src: carousel4, alt: "Ladder drill footwork", position: "object-center" },
  { src: carousel5, alt: "Team training jumps", position: "object-center" },
  { src: carousel6, alt: "Athletes running together", position: "object-center" },
];

export default function AthletesPage() {
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    if (!api) return;

    const interval = setInterval(() => {
      api.scrollNext();
    }, 4000);

    return () => clearInterval(interval);
  }, [api]);

  return (
    <AppLayout>
      <SEO 
        title="Movers"
        description="Explore the community of movers who train different. Inspiring stories from athletes who push boundaries and move daily."
      />
      
      {/* Fullscreen Background */}
      <div 
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${lockerRoomBg})` }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Hero Carousel with Title Overlay */}
      <section className="relative overflow-hidden">
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {carouselImages.map((image, index) => (
              <CarouselItem key={index}>
                <div className="relative w-full">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-auto object-contain"
                  />
                  <div className="hero-overlay absolute inset-0" />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
        
        {/* Title Overlay */}
        <div className="absolute inset-0 flex flex-col justify-end pb-8 lg:pb-12 pointer-events-none">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
            <Headline as="h1" size="xl" className="text-white text-shadow-lg text-3xl lg:text-5xl xl:text-6xl">
              daily movers <span className="text-primary">(community)</span>
            </Headline>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 lg:py-20 relative z-10">
        {/* Daily Moves Player Portal */}
        <section className="mb-6 md:mb-8 lg:mb-12">
          <GlassCard className="flex flex-col md:flex-row gap-4 md:gap-6 lg:gap-8 md:items-center p-4 md:p-6">
            {/* Image */}
            <div className="w-full md:w-[300px] lg:w-[400px] aspect-video rounded-xl overflow-hidden bg-muted flex-shrink-0">
              <img 
                src={coachingCardImg}
                alt="Daily Moves 1 on 1 Coaching" 
                className="w-full h-full object-cover"
              />
            </div>
            {/* Info */}
            <Link to="/portal" className="flex-1 group">
              <div className="flex items-center gap-2 mb-2 md:mb-3">
                <Users className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                <span className="text-xs md:text-sm text-muted-foreground group-hover:text-foreground transition-colors">Mobile Web App</span>
              </div>
              <h3 className="font-semibold text-lg md:text-xl lg:text-2xl mb-1 md:mb-2 group-hover:text-primary transition-colors">Free Daily Moves Player Portal</h3>
              <p className="text-muted-foreground text-sm md:text-base lg:text-lg max-w-2xl">
                Start my journey to elevating my game
              </p>
            </Link>
            {/* CTA Button */}
            <Link to="/portal" className="md:flex-shrink-0 mt-2 md:mt-0">
              <AthleticButton variant="primary" className="w-full md:w-auto justify-center">
                My Portal
                <ExternalLink className="w-4 h-4 md:w-5 md:h-5" />
              </AthleticButton>
            </Link>
          </GlassCard>
        </section>

        {/* Daily Movers - Skool Community */}
        <section className="mb-6 md:mb-8 lg:mb-12">
          <GlassCard className="flex flex-col md:flex-row gap-4 md:gap-6 lg:gap-8 md:items-center p-4 md:p-6">
            {/* Image */}
            <div className="w-full md:w-[300px] lg:w-[400px] aspect-video rounded-xl overflow-hidden bg-muted flex-shrink-0">
              <img 
                src={lockerRoomCardImg}
                alt="Daily Movers Locker Room" 
                className="w-full h-full object-cover"
              />
            </div>
            {/* Channel Info */}
            <a 
              href="https://www.skool.com/dailymoves-locker-room-leaders-3057/about" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1 group"
            >
              <div className="flex items-center gap-2 mb-2 md:mb-3">
                <Users className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                <span className="text-xs md:text-sm text-muted-foreground group-hover:text-foreground transition-colors">Skool Community</span>
              </div>
              <h3 className="font-semibold text-lg md:text-xl lg:text-2xl mb-1 md:mb-2 group-hover:text-primary transition-colors">Daily Movers Locker Room</h3>
              <p className="text-muted-foreground text-sm md:text-base lg:text-lg max-w-2xl">
                Training content, athlete stories, and movement education. Join the Daily Movers community.
              </p>
            </a>
            {/* CTA Button */}
            <a 
              href="https://www.skool.com/dailymoves-locker-room-leaders-3057/about" 
              target="_blank" 
              rel="noopener noreferrer"
              className="md:flex-shrink-0 mt-2 md:mt-0"
            >
              <AthleticButton variant="primary" className="w-full md:w-auto justify-center">
                Join Community
                <ExternalLink className="w-4 h-4 md:w-5 md:h-5" />
              </AthleticButton>
            </a>
          </GlassCard>
        </section>

        {/* YouTube Channel Section */}
        <section>
          <GlassCard className="flex flex-col md:flex-row gap-4 md:gap-6 lg:gap-8 md:items-center p-4 md:p-6">
            {/* Image */}
            <div className="w-full md:w-[300px] lg:w-[400px] aspect-video rounded-xl overflow-hidden bg-muted flex-shrink-0">
              <img 
                src={youtubeLogoImg}
                alt="Daily Moves YouTube Channel" 
                className="w-full h-full object-cover"
              />
            </div>
            {/* Channel Info */}
            <a 
              href="https://www.youtube.com/@darienmcclain" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex-1 group"
            >
              <div className="flex items-center gap-2 mb-2 md:mb-3">
                <Youtube className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                <span className="text-xs md:text-sm text-muted-foreground group-hover:text-foreground transition-colors">YouTube Channel</span>
              </div>
              <h3 className="font-semibold text-lg md:text-xl lg:text-2xl mb-1 md:mb-2 group-hover:text-primary transition-colors">thedailymove</h3>
              <p className="text-muted-foreground text-sm md:text-base lg:text-lg max-w-2xl">
                Training videos, vlogs, and athlete content. Subscribe for the latest updates.
              </p>
            </a>
            {/* CTA Button */}
            <a 
              href="https://www.youtube.com/@darienmcclain" 
              target="_blank" 
              rel="noopener noreferrer"
              className="md:flex-shrink-0 mt-2 md:mt-0"
            >
              <AthleticButton variant="primary" className="w-full md:w-auto justify-center">
                YouTube
                <ExternalLink className="w-4 h-4 md:w-5 md:h-5" />
              </AthleticButton>
            </a>
          </GlassCard>
        </section>
      </div>
    </AppLayout>
  );
}
