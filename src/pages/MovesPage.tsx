import { AppLayout } from "@/components/layout/AppLayout";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";
import lockerRoomBg from "@/assets/backgrounds/locker-room-3.jpeg";

const fivePillars = [
  { name: "Daily", path: "/moves/daily" },
  { name: "Moves", path: "/moves/moves" },
  { name: "Forward", path: "/moves/forward" },
  { name: "Infinity", path: "/moves/infinity" },
  { name: "Time", path: "/moves/time" },
];

export default function MovesPage() {
  return (
    <AppLayout>
      <SEO 
        title="Collections"
        description="Explore the five pillars of Daily Moves. Master fundamental movements and improve your athletic performance."
      />
      
      {/* Fullscreen Background with Photo */}
      <div className="fixed inset-0 -z-10 bg-background">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${lockerRoomBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
      </div>

      <div className="min-h-screen px-6 lg:px-12 pt-28 lg:pt-32 pb-12 relative z-10">
        {/* Five Pillars List */}
        <nav className="space-y-1">
          {fivePillars.map((pillar) => (
            <Link
              key={pillar.name}
              to={pillar.path}
              className="block text-2xl md:text-3xl lg:text-4xl font-bold text-foreground hover:text-foreground/60 transition-colors duration-200"
            >
              {pillar.name}
            </Link>
          ))}
        </nav>
        
        {/* See Collection Link */}
        <div className="mt-6">
          <Link
            to="/shop"
            className="text-base font-medium text-foreground/60 hover:text-foreground transition-colors"
          >
            All Collections
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
