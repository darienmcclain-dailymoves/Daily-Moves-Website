import { Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function StreakBadge({ streak, size = 'md', showLabel = true }: StreakBadgeProps) {
  const isMilestone = [7, 14, 30, 60, 90, 180, 365].includes(streak);
  
  const sizeClasses = {
    sm: 'text-xs gap-0.5',
    md: 'text-sm gap-1',
    lg: 'text-base gap-1.5',
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
  };

  // Color intensity based on streak
  const getColor = () => {
    if (streak >= 30) return 'text-orange-400';
    if (streak >= 14) return 'text-orange-500';
    if (streak >= 7) return 'text-amber-500';
    if (streak >= 3) return 'text-amber-600';
    return 'text-muted-foreground';
  };

  if (streak === 0) return null;

  return (
    <div 
      className={cn(
        'flex items-center font-medium',
        sizeClasses[size],
        getColor(),
        isMilestone && 'animate-pulse'
      )}
    >
      <Flame 
        size={iconSizes[size]} 
        className={cn(
          'fill-current',
          isMilestone && 'drop-shadow-[0_0_6px_rgba(251,146,60,0.6)]'
        )} 
      />
      <span>{streak}</span>
      {showLabel && size !== 'sm' && (
        <span className="text-muted-foreground font-normal ml-0.5">
          day{streak !== 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}
