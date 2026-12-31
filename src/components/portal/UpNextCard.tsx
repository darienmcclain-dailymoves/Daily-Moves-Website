import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Recommendation } from '@/hooks/useUpNextRecommendations';

interface UpNextCardProps {
  recommendations: Recommendation[];
  onGameClick?: () => void;
}

export function UpNextCard({ recommendations, onGameClick }: UpNextCardProps) {
  if (recommendations.length === 0) return null;

  const primary = recommendations[0];
  const secondary = recommendations.slice(1, 3); // Show up to 2 secondary recommendations

  const handleClick = (link: string) => {
    if (link === '#games' && onGameClick) {
      onGameClick();
    }
  };

  const PrimaryIcon = primary.icon;

  return (
    <GlassCard 
      padding="md" 
      className={cn(
        "relative overflow-hidden",
        (primary.id === 'streak_risk' || primary.id === 'start_streak') && "animate-blink-yellow border-2"
      )}
    >
      {/* Priority indicator stripe */}
      <div 
        className={`absolute top-0 left-0 right-0 h-1 ${
          primary.priority === 'high' 
            ? 'bg-gradient-to-r from-orange-500 to-red-500' 
            : primary.priority === 'medium'
            ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
            : 'bg-gradient-to-r from-green-500 to-emerald-500'
        }`}
      />

      {/* Primary Recommendation */}
      {primary.link === '#games' ? (
        <button
          onClick={() => handleClick(primary.link)}
          className="w-full text-left group"
        >
          <div className="flex items-start gap-4 pt-2">
            <div className={`w-12 h-12 rounded-xl ${primary.color.replace('text-', 'bg-').replace('500', '500/20')} flex items-center justify-center shrink-0`}>
              <PrimaryIcon className={`w-6 h-6 ${primary.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Up Next
                </span>
                {primary.priority === 'high' && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500">
                    Urgent
                  </span>
                )}
              </div>
              <h3 className="font-bold text-lg leading-tight">{primary.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{primary.description}</p>
              <span className={`inline-flex items-center gap-1 mt-3 text-sm font-medium ${primary.color} group-hover:underline`}>
                {primary.action}
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </button>
      ) : (
        <Link to={primary.link} className="block group">
          <div className="flex items-start gap-4 pt-2">
            <div className={`w-12 h-12 rounded-xl ${primary.color.replace('text-', 'bg-').replace('500', '500/20')} flex items-center justify-center shrink-0`}>
              <PrimaryIcon className={`w-6 h-6 ${primary.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Up Next
                </span>
                {primary.priority === 'high' && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500">
                    Urgent
                  </span>
                )}
              </div>
              <h3 className="font-bold text-lg leading-tight">{primary.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{primary.description}</p>
              <span className={`inline-flex items-center gap-1 mt-3 text-sm font-medium ${primary.color} group-hover:underline`}>
                {primary.action}
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Secondary Recommendations */}
      {secondary.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs font-medium text-muted-foreground mb-3">Also needs attention:</p>
          <div className="space-y-2">
            {secondary.map((rec) => {
              const RecIcon = rec.icon;
              
              if (rec.link === '#games') {
                return (
                  <button
                    key={rec.id}
                    onClick={() => handleClick(rec.link)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors text-left group"
                  >
                    <div className={`w-8 h-8 rounded-lg ${rec.color.replace('text-', 'bg-').replace('500', '500/20')} flex items-center justify-center shrink-0`}>
                      <RecIcon className={`w-4 h-4 ${rec.color}`} />
                    </div>
                    <span className="text-sm flex-1">{rec.title}</span>
                    <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                );
              }
              
              return (
                <Link
                  key={rec.id}
                  to={rec.link}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <div className={`w-8 h-8 rounded-lg ${rec.color.replace('text-', 'bg-').replace('500', '500/20')} flex items-center justify-center shrink-0`}>
                    <RecIcon className={`w-4 h-4 ${rec.color}`} />
                  </div>
                  <span className="text-sm flex-1">{rec.title}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
