import { cn } from '@/lib/utils';
import { getLevelTitle } from '@/hooks/useMemberStreak';

interface LevelBadgeProps {
  level: number;
  size?: 'sm' | 'md' | 'lg';
  showTitle?: boolean;
}

export function LevelBadge({ level, size = 'md', showTitle = true }: LevelBadgeProps) {
  const title = getLevelTitle(level);
  
  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5',
    md: 'text-xs px-2 py-0.5',
    lg: 'text-sm px-2.5 py-1',
  };

  // Color based on level tier (9 levels max)
  const getColorClasses = () => {
    if (level >= 9) return 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black'; // Legend
    if (level >= 7) return 'bg-gradient-to-r from-violet-500 to-purple-600 text-white'; // MVP/Champion
    if (level >= 5) return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'; // Captain/All-Star
    if (level >= 4) return 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'; // Starter (shirt reward)
    if (level >= 2) return 'bg-gradient-to-r from-slate-400 to-gray-500 text-white'; // Grinder/Play Maker
    return 'bg-muted text-muted-foreground'; // Rookie
  };

  return (
    <div 
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold uppercase tracking-wide',
        sizeClasses[size],
        getColorClasses()
      )}
    >
      <span>Lv.{level}</span>
      {showTitle && <span className="hidden sm:inline">· {title}</span>}
    </div>
  );
}
