import { useState, useEffect } from "react";
import { Headline } from "@/components/ui/Headline";
import { CollectionProducts } from "@/components/shop/CollectionProducts";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Hook to detect mobile and tablet (below lg breakpoint - 1024px)
function useIsMobileOrTablet() {
  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>(false);

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 1023px)");
    const onChange = () => setIsMobileOrTablet(mql.matches);
    mql.addEventListener("change", onChange);
    setIsMobileOrTablet(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobileOrTablet;
}

import categoryDaily from "@/assets/categories/daily-new.png";
import categoryMoves from "@/assets/categories/moves-new.png";
import categoryForward from "@/assets/categories/forward-new.png";
import categoryInfinity from "@/assets/categories/infinity-new.png";
import categoryTime from "@/assets/categories/time-new.png";

const pillarsData = [
  { 
    name: "Daily", 
    image: categoryDaily,
    description: "Every day is a new opportunity to move, to grow, to become better. The Daily pillar represents the commitment to showing up, day after day, building habits that transform lives."
  },
  { 
    name: "Moves", 
    image: categoryMoves,
    description: "Movement is life. The Moves pillar celebrates the power of physical expression, athletic excellence, and the art of motion in everything we do."
  },
  { 
    name: "Forward", 
    image: categoryForward,
    description: "Progress is the only direction. The Forward pillar embodies determination, pushing past limits, and never looking back. Keep moving forward."
  },
  { 
    name: "Infinity", 
    image: categoryInfinity,
    description: "Your potential knows no bounds. The Infinity pillar represents limitless possibilities, endless growth, and the belief that there are no ceilings to what you can achieve."
  },
  { 
    name: "Time", 
    image: categoryTime,
    description: "Time is your most valuable asset. Master it, respect it, and use it wisely. Every second is an opportunity to improve, to grow, to become better than you were yesterday."
  },
];

interface PillarCardsProps {
  showHeader?: boolean;
}

export function PillarCards({ showHeader = false }: PillarCardsProps) {
  const [activePillar, setActivePillar] = useState<string | null>(null);
  const isMobile = useIsMobileOrTablet();

  const handlePillarClick = (name: string) => {
    setActivePillar(activePillar === name ? null : name);
  };

  const handleCloseDialog = () => {
    setActivePillar(null);
  };

  const activePillarData = pillarsData.find(p => p.name === activePillar);

  return (
    <div className="space-y-6">
      {/* Header with Close All button */}
      {showHeader && (
        <div className="flex items-center justify-between mb-8 lg:mb-12">
          <Headline as="h2" size="md" className="text-2xl lg:text-3xl">
            FIVE Pillars of Daily Moves
          </Headline>
          {activePillar && !isMobile && (
            <button 
              onClick={() => setActivePillar(null)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-orange-500 hover:bg-orange-600 text-white rounded-md transition-colors"
            >
              Close All
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Pillar Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-6">
        {pillarsData.map((pillar) => (
          <button
            key={pillar.name}
            onClick={() => handlePillarClick(pillar.name)}
            className={cn(
              "category-tile group cursor-pointer aspect-[3/4] lg:aspect-square text-left transition-all duration-300",
              activePillar === pillar.name && !isMobile
                ? "ring-2 ring-primary ring-offset-2 ring-offset-background" 
                : activePillar !== null && !isMobile ? "opacity-60 hover:opacity-100" : ""
            )}
          >
            <img
              src={pillar.image}
              alt={pillar.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-colors duration-300 z-5" />
            <div className="absolute inset-0 flex items-end p-4 lg:p-6 z-10">
              <div className="flex items-center justify-between w-full">
                <Headline as="h3" size="sm" className="text-white text-shadow text-lg lg:text-xl">
                  {pillar.name}
                </Headline>
                {!isMobile && (
                  <ChevronDown 
                    className={cn(
                      "w-5 h-5 text-white transition-transform duration-300",
                      activePillar === pillar.name && "rotate-180"
                    )} 
                  />
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Mobile Popup Dialog */}
      {isMobile && (
        <Dialog open={!!activePillar} onOpenChange={(open) => !open && handleCloseDialog()}>
          <DialogContent className="h-[85vh] max-h-[85vh] w-[95vw] max-w-[95vw] overflow-y-auto p-6 rounded-xl">
            {activePillarData && (
              <>
                <DialogHeader className="pb-4">
                  <DialogTitle className="text-2xl font-bold text-foreground">
                    {activePillarData.name}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  <p className="text-foreground/80 text-base leading-relaxed">
                    {activePillarData.description}
                  </p>
                  <div>
                    <h3 className="text-lg font-bold text-foreground mb-4">
                      Shop {activePillarData.name} Collection
                    </h3>
                    <CollectionProducts collectionName={activePillarData.name} />
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Desktop Expanded Content - Full Width */}
      {!isMobile && activePillarData && (
        <div className="animate-fade-in space-y-8 pt-4 w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] px-6 lg:px-8">
          <div className="max-w-[1920px] mx-auto">
            {/* Collection Description */}
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">
                {activePillarData.name}
              </h2>
              <p className="text-foreground/80 text-base md:text-lg leading-relaxed">
                {activePillarData.description}
              </p>
            </div>

            {/* Shop Collection */}
            <div className="mt-8">
              <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">
                Shop {activePillarData.name} Collection
              </h2>
              <CollectionProducts collectionName={activePillarData.name} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
