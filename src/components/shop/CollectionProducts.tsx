import { Link } from "react-router-dom";
import { Clock } from "lucide-react";

interface CollectionProductsProps {
  collectionName: string;
  maxProducts?: number;
}

function ComingSoonCard() {
  return (
    <div className="group block">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-black/30 mb-3 flex items-center justify-center border border-foreground/10">
        <div className="text-center p-4">
          <Clock className="w-8 h-8 mx-auto mb-2 text-foreground/40" />
          <p className="text-foreground/60 text-sm font-medium">Coming Soon</p>
        </div>
      </div>
      <div className="space-y-1">
        <h3 className="font-medium text-foreground/40 text-sm">Product Coming Soon</h3>
        <p className="text-foreground/40 text-sm">$--</p>
      </div>
    </div>
  );
}

export function CollectionProducts({ collectionName, maxProducts = 4 }: CollectionProductsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: maxProducts }).map((_, index) => (
          <ComingSoonCard key={index} />
        ))}
      </div>
      
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors"
      >
        Shop {collectionName} Collection
      </Link>
    </div>
  );
}
