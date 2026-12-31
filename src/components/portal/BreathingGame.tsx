import { useState, useEffect, useRef, useCallback } from "react";
import { X, ArrowLeft, Play, Square, Wind, Heart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BreathingGameProps {
  onClose: () => void;
  onComplete?: (technique: string, rounds: number) => void;
}

type BreathingTechnique = 'box' | '478' | 'energize';
type Phase = 'inhale' | 'hold-in' | 'exhale' | 'hold-out';

interface TechniqueConfig {
  name: string;
  description: string;
  icon: typeof Wind;
  color: string;
  bgColor: string;
  phases: { phase: Phase; duration: number }[];
  totalRounds: number;
}

const techniques: Record<BreathingTechnique, TechniqueConfig> = {
  box: {
    name: 'Box Breathing',
    description: 'Equal inhale, hold, exhale, hold. Used by Navy SEALs for focus.',
    icon: Wind,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    phases: [
      { phase: 'inhale', duration: 4 },
      { phase: 'hold-in', duration: 4 },
      { phase: 'exhale', duration: 4 },
      { phase: 'hold-out', duration: 4 },
    ],
    totalRounds: 4,
  },
  '478': {
    name: '4-7-8 Relaxation',
    description: 'Calming pattern for relaxation and sleep preparation.',
    icon: Heart,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500',
    phases: [
      { phase: 'inhale', duration: 4 },
      { phase: 'hold-in', duration: 7 },
      { phase: 'exhale', duration: 8 },
    ],
    totalRounds: 4,
  },
  energize: {
    name: 'Energizing Breath',
    description: 'Quick breaths to boost energy before competition.',
    icon: Zap,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500',
    phases: [
      { phase: 'inhale', duration: 1 },
      { phase: 'exhale', duration: 1 },
    ],
    totalRounds: 15,
  },
};

const phaseLabels: Record<Phase, string> = {
  'inhale': 'Breathe In',
  'hold-in': 'Hold',
  'exhale': 'Breathe Out',
  'hold-out': 'Hold',
};

export function BreathingGame({ onClose, onComplete }: BreathingGameProps) {
  const [selectedTechnique, setSelectedTechnique] = useState<BreathingTechnique | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const config = selectedTechnique ? techniques[selectedTechnique] : null;
  const currentPhase = config?.phases[currentPhaseIndex];

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopExercise = useCallback(() => {
    clearTimer();
    setIsActive(false);
    setCurrentPhaseIndex(0);
    setTimeRemaining(0);
    setCurrentRound(1);
  }, [clearTimer]);

  const startExercise = useCallback(() => {
    if (!config) return;
    
    setIsActive(true);
    setCurrentPhaseIndex(0);
    setCurrentRound(1);
    setTimeRemaining(config.phases[0].duration);
  }, [config]);

  // Timer effect
  useEffect(() => {
    if (!isActive || !config) return;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Move to next phase
          const nextPhaseIndex = currentPhaseIndex + 1;
          
          if (nextPhaseIndex >= config.phases.length) {
            // Completed a round
            const nextRound = currentRound + 1;
            
            if (nextRound > config.totalRounds) {
              // Exercise complete
              clearTimer();
              setIsActive(false);
              onComplete?.(config.name, config.totalRounds);
              return 0;
            }
            
            // Start next round
            setCurrentRound(nextRound);
            setCurrentPhaseIndex(0);
            return config.phases[0].duration;
          }
          
          // Move to next phase in current round
          setCurrentPhaseIndex(nextPhaseIndex);
          return config.phases[nextPhaseIndex].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [isActive, config, currentPhaseIndex, currentRound, clearTimer, onComplete]);

  // Cleanup on unmount
  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  // Calculate circle scale based on phase
  const getCircleScale = () => {
    if (!currentPhase || !isActive) return 1;
    
    const phaseDuration = currentPhase.duration;
    const elapsed = phaseDuration - timeRemaining;
    const progress = elapsed / phaseDuration;
    
    switch (currentPhase.phase) {
      case 'inhale':
        return 1 + (0.5 * progress); // 1 -> 1.5
      case 'exhale':
        return 1.5 - (0.5 * progress); // 1.5 -> 1
      case 'hold-in':
        return 1.5; // Stay expanded
      case 'hold-out':
        return 1; // Stay contracted
      default:
        return 1;
    }
  };

  // Technique selection screen
  if (!selectedTechnique) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold">Breathing Exercises</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Technique Selection */}
        <div className="flex-1 p-4 overflow-y-auto">
          <p className="text-muted-foreground text-center mb-6">
            Choose a breathing technique to begin
          </p>
          
          <div className="space-y-4 max-w-md mx-auto">
            {(Object.entries(techniques) as [BreathingTechnique, TechniqueConfig][]).map(([key, tech]) => {
              const Icon = tech.icon;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedTechnique(key)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-left"
                >
                  <div className={cn(
                    "w-14 h-14 rounded-xl flex items-center justify-center shrink-0",
                    tech.bgColor + "/20"
                  )}>
                    <Icon className={cn("w-7 h-7", tech.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg">{tech.name}</h3>
                    <p className="text-sm text-muted-foreground">{tech.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {tech.totalRounds} rounds
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Active exercise screen
  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <button
          onClick={() => {
            stopExercise();
            setSelectedTechnique(null);
          }}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-bold">{config?.name}</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Exercise Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Breathing Circle */}
        <div className="relative mb-8">
          <div
            className={cn(
              "w-48 h-48 rounded-full flex items-center justify-center transition-all duration-1000 ease-in-out",
              config?.bgColor + "/20",
              "border-4",
              config?.color.replace('text-', 'border-')
            )}
            style={{
              transform: `scale(${getCircleScale()})`,
            }}
          >
            {isActive ? (
              <div className="text-center">
                <p className={cn("text-2xl font-bold", config?.color)}>
                  {phaseLabels[currentPhase?.phase || 'inhale']}
                </p>
                <p className="text-4xl font-bold mt-2">{timeRemaining}</p>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-muted-foreground">Ready</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Tap play to begin
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Round Counter */}
        <p className="text-muted-foreground mb-8">
          Round {currentRound} of {config?.totalRounds}
        </p>

        {/* Phase Dots */}
        {isActive && config && (
          <div className="flex gap-2 mb-8">
            {config.phases.map((p, idx) => (
              <div
                key={idx}
                className={cn(
                  "w-3 h-3 rounded-full transition-colors",
                  idx === currentPhaseIndex
                    ? config.bgColor
                    : idx < currentPhaseIndex
                    ? config.bgColor + "/50"
                    : "bg-muted"
                )}
              />
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-4">
          {isActive ? (
            <Button
              variant="outline"
              size="lg"
              onClick={stopExercise}
              className="gap-2"
            >
              <Square className="w-5 h-5" />
              Stop
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={startExercise}
              className={cn("gap-2", config?.bgColor, "hover:" + config?.bgColor + "/90")}
            >
              <Play className="w-5 h-5" />
              Start
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
