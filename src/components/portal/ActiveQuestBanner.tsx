import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/button';
import { 
  Brain, 
  Target, 
  Zap, 
  Dumbbell, 
  Crosshair,
  Clock,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SkillQuest, QuestCategory } from '@/hooks/useSkillQuests';

interface ActiveQuestBannerProps {
  quest: SkillQuest;
  onComplete?: () => void;
}

const CATEGORY_ICONS: Record<QuestCategory, React.ComponentType<{ className?: string }>> = {
  mentality: Brain,
  focus: Target,
  reflex: Zap,
  strength: Dumbbell,
  control: Crosshair,
};

const CATEGORY_COLORS: Record<QuestCategory, string> = {
  mentality: 'from-purple-500 to-violet-600',
  focus: 'from-blue-500 to-cyan-600',
  reflex: 'from-yellow-500 to-orange-500',
  strength: 'from-red-500 to-rose-600',
  control: 'from-green-500 to-emerald-600',
};

export function ActiveQuestBanner({ quest, onComplete }: ActiveQuestBannerProps) {
  const [timeRemaining, setTimeRemaining] = useState(0);
  
  const Icon = CATEGORY_ICONS[quest.category];
  const colorClass = CATEGORY_COLORS[quest.category];

  useEffect(() => {
    const calculateRemaining = () => {
      const now = new Date().getTime();
      const expiry = new Date(quest.expires_at).getTime();
      return Math.max(0, Math.floor((expiry - now) / 1000));
    };

    setTimeRemaining(calculateRemaining());

    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setTimeRemaining(remaining);
      
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [quest.expires_at]);

  if (timeRemaining <= 0) {
    return null;
  }

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  const isUrgent = timeRemaining < 120; // Less than 2 minutes

  return (
    <GlassCard 
      padding="md" 
      className={cn(
        'relative overflow-hidden border-2',
        isUrgent ? 'border-destructive animate-pulse' : 'border-primary'
      )}
    >
      <div className={cn(
        'absolute inset-0 opacity-10 bg-gradient-to-r',
        colorClass
      )} />
      
      <div className="relative flex items-center gap-4">
        <div className={cn(
          'w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-r text-white',
          colorClass
        )}>
          <Icon className="w-6 h-6" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              Speed Quest
            </span>
            <div className={cn(
              'flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold',
              isUrgent 
                ? 'bg-destructive text-destructive-foreground' 
                : 'bg-primary text-primary-foreground'
            )}>
              <Clock className="w-3 h-3" />
              {formattedTime}
            </div>
          </div>
          
          <h3 className="font-semibold truncate">{quest.title}</h3>
          <p className="text-sm text-muted-foreground truncate">
            {quest.description} • +{quest.points_reward} pts
          </p>
        </div>
        
        <Link to="/portal/lab">
          <Button 
            size="sm" 
            className={cn(
              'bg-gradient-to-r text-white border-0 hover:opacity-90',
              colorClass
            )}
          >
            Start
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </Link>
      </div>
    </GlassCard>
  );
}
