import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  Target, 
  Zap, 
  Dumbbell, 
  Crosshair,
  Heart,
  Video,
  CheckCircle,
  Gamepad2,
  Construction,
  ArrowRight,
  Wind
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SkillCategory, SKILL_LABELS, SKILL_DESCRIPTIONS } from "@/hooks/useSkillScores";

const SKILL_ICONS: Record<SkillCategory, React.ComponentType<{ className?: string }>> = {
  mentality: Brain,
  focus: Target,
  reflex: Zap,
  strength: Dumbbell,
  control: Crosshair,
  trust: Heart,
};

const SKILL_COLORS: Record<SkillCategory, { text: string; bg: string; border: string }> = {
  mentality: { text: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
  focus: { text: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
  reflex: { text: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
  strength: { text: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/30' },
  control: { text: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/30' },
  trust: { text: 'text-pink-500', bg: 'bg-pink-500/10', border: 'border-pink-500/30' },
};

interface SkillActivity {
  action: string;
  points: number;
  link: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SKILL_ACTIVITIES: Record<SkillCategory, SkillActivity[]> = {
  mentality: [
    { action: "Watch Film Study videos to completion", points: 5, link: "/portal/videos", icon: Video }
  ],
  trust: [
    { action: "Complete all daily habits", points: 1, link: "/portal/progress", icon: CheckCircle }
  ],
  reflex: [
    { action: "Play 5 speed games in The Lab", points: 5, link: "/portal?openLab=true", icon: Gamepad2 }
  ],
  focus: [
    { action: "Complete a breathing exercise", points: 5, link: "/portal?openLab=true", icon: Wind }
  ],
  strength: [
    { action: "Complete a physical exercise routine", points: 5, link: "/portal?openLab=true", icon: Dumbbell }
  ],
  control: [],
};

interface SkillDetailDialogProps {
  skill: SkillCategory | null;
  points: number;
  onClose: () => void;
  reflexCompletedToday?: boolean;
  focusCompletedToday?: boolean;
  strengthCompletedToday?: boolean;
}

export function SkillDetailDialog({ skill, points, onClose, reflexCompletedToday = false, focusCompletedToday = false, strengthCompletedToday = false }: SkillDetailDialogProps) {
  if (!skill) return null;

  const Icon = SKILL_ICONS[skill];
  const colors = SKILL_COLORS[skill];
  const activities = SKILL_ACTIVITIES[skill];
  const hasActivities = activities.length > 0;

  return (
    <Dialog open={!!skill} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", colors.bg)}>
              <Icon className={cn("w-6 h-6", colors.text)} />
            </div>
            <div>
              <DialogTitle className="text-xl">{SKILL_LABELS[skill]}</DialogTitle>
              <p className={cn("text-sm font-medium", colors.text)}>
                {points}/100 points
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <Progress 
            value={points} 
            className="h-2"
          />

          <p className="text-sm text-muted-foreground">
            {SKILL_DESCRIPTIONS[skill]}
          </p>

          <div className="space-y-2">
            <h4 className="font-medium text-sm">How to earn points:</h4>
            
            {hasActivities ? (
              <div className="space-y-2">
              {activities.map((activity, index) => {
                  const ActivityIcon = activity.icon;
                  const isReflexCompleted = skill === 'reflex' && reflexCompletedToday;
                  const isFocusCompleted = skill === 'focus' && focusCompletedToday;
                  const isStrengthCompleted = skill === 'strength' && strengthCompletedToday;
                  const isCompleted = isReflexCompleted || isFocusCompleted || isStrengthCompleted;
                  
                  return (
                    <div 
                      key={index}
                      className={cn(
                        "p-3 rounded-lg border",
                        isCompleted ? "bg-green-500/10 border-green-500/30" : colors.bg,
                        !isCompleted && colors.border
                      )}
                    >
                      <div className="flex items-start gap-3">
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0 text-green-500" />
                        ) : (
                          <ActivityIcon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", colors.text)} />
                        )}
                        <div className="flex-1 min-w-0">
                          {isCompleted ? (
                            <>
                              <p className="text-sm font-medium text-green-600">Completed today!</p>
                              <p className="text-xs mt-0.5 text-green-500">
                                +{activity.points} points earned
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-medium">{activity.action}</p>
                              <p className={cn("text-xs mt-0.5", colors.text)}>
                                +{activity.points} points per completion
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                      {!isCompleted && (
                        <Button 
                          asChild 
                          variant="ghost" 
                          size="sm" 
                          className="mt-2 w-full justify-between"
                        >
                          <Link to={activity.link} onClick={onClose}>
                            Go to {activity.link.includes('videos') ? 'Film Study' : activity.link.includes('openLab') ? 'The Lab' : 'Progress'}
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={cn(
                "p-4 rounded-lg border text-center",
                "bg-muted/30 border-muted"
              )}>
                <Construction className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm font-medium">Coming soon!</p>
                <p className="text-xs text-muted-foreground mt-1">
                  New ways to earn {SKILL_LABELS[skill]} points are being developed.
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
