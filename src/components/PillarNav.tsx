import { Link } from "react-router-dom";
import { Headline } from "@/components/ui/Headline";

import categoryDaily from "@/assets/categories/daily.png";
import categoryMoves from "@/assets/categories/moves.png";
import categoryForward from "@/assets/categories/forward.png";
import categoryInfinity from "@/assets/categories/infinity.png";
import categoryTime from "@/assets/categories/time.png";

const pillars = [
  { name: "Daily", image: categoryDaily, path: "/pillars/daily" },
  { name: "Moves", image: categoryMoves, path: "/pillars/moves" },
  { name: "Forward", image: categoryForward, path: "/pillars/forward" },
  { name: "Infinity", image: categoryInfinity, path: "/pillars/infinity" },
  { name: "Time", image: categoryTime, path: "/pillars/time" },
];

interface PillarNavProps {
  activePillar: string;
}

export function PillarNav({ activePillar }: PillarNavProps) {
  return (
    <div className="grid grid-cols-5 gap-2 lg:gap-4">
      {pillars.map((pillar) => (
        <Link 
          key={pillar.name} 
          to={pillar.path}
          className={`category-tile group cursor-pointer aspect-square ${
            pillar.name === activePillar 
              ? "ring-2 ring-primary ring-offset-2 ring-offset-background" 
              : "opacity-60 hover:opacity-100"
          }`}
        >
          <img
            src={pillar.image}
            alt={pillar.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-colors duration-300 z-5" />
          <div className="absolute inset-0 flex items-end p-2 lg:p-4 z-10">
            <Headline as="h3" size="sm" className="text-white text-shadow text-xs lg:text-base">
              {pillar.name}
            </Headline>
          </div>
        </Link>
      ))}
    </div>
  );
}
