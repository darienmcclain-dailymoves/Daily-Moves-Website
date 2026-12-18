import { useState, useEffect, useRef, useCallback } from "react";
import { X, ArrowLeft, Play, Square, Dumbbell, Flame, StretchHorizontal, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PhysicalExerciseGameProps {
  onClose: () => void;
  onComplete?: (routineType: string, routineName: string) => void;
}

type RoutineType = 'warmup' | 'bodyweight' | 'stretching';

interface Exercise {
  name: string;
  duration?: number; // in seconds
  reps?: number;
  each?: boolean; // for "each side" exercises
}

interface RoutineConfig {
  name: string;
  description: string;
  icon: typeof Dumbbell;
  color: string;
  bgColor: string;
  exercises: Exercise[];
  estimatedTime: string;
}

const routines: Record<RoutineType, RoutineConfig> = {
  warmup: {
    name: 'Dynamic Warmup',
    description: 'Prepare your body for action with dynamic stretches.',
    icon: Flame,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500',
    estimatedTime: '5 min',
    exercises: [
      { name: 'Arm Circles', duration: 30 },
      { name: 'Leg Swings', duration: 30, each: true },
      { name: 'Hip Circles', duration: 30 },
      { name: 'High Knees', duration: 30 },
      { name: 'Jumping Jacks', duration: 30 },
      { name: 'Torso Twists', duration: 30 },
    ],
  },
  bodyweight: {
    name: 'Bodyweight Circuit',
    description: 'Build strength with no equipment needed.',
    icon: Dumbbell,
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    estimatedTime: '10 min',
    exercises: [
      { name: 'Push-ups', reps: 10 },
      { name: 'Squats', reps: 15 },
      { name: 'Plank Hold', duration: 30 },
      { name: 'Lunges', reps: 10, each: true },
      { name: 'Mountain Climbers', reps: 20 },
      { name: 'Burpees', reps: 5 },
    ],
  },
  stretching: {
    name: 'Flexibility Routine',
    description: 'Cool down and improve flexibility.',
    icon: StretchHorizontal,
    color: 'text-teal-500',
    bgColor: 'bg-teal-500',
    estimatedTime: '8 min',
    exercises: [
      { name: 'Hamstring Stretch', duration: 30, each: true },
      { name: 'Quad Stretch', duration: 30, each: true },
      { name: 'Hip Flexor Stretch', duration: 30, each: true },
      { name: 'Shoulder Stretch', duration: 30, each: true },
      { name: 'Cat-Cow Stretch', duration: 60 },
      { name: 'Child\'s Pose', duration: 45 },
    ],
  },
};

export function PhysicalExerciseGame({ onClose, onComplete }: PhysicalExerciseGameProps) {
  const [selectedRoutine, setSelectedRoutine] = useState<RoutineType | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const config = selectedRoutine ? routines[selectedRoutine] : null;
  const currentExercise = config?.exercises[currentExerciseIndex];

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopExercise = useCallback(() => {
    clearTimer();
    setIsActive(false);
    setCurrentExerciseIndex(0);
    setTimeRemaining(0);
    setIsResting(false);
    setCompleted(false);
  }, [clearTimer]);

  const startExercise = useCallback(() => {
    if (!config) return;
    
    setIsActive(true);
    setCurrentExerciseIndex(0);
    setCompleted(false);
    setIsResting(false);
    
    const firstExercise = config.exercises[0];
    if (firstExercise.duration) {
      setTimeRemaining(firstExercise.duration);
    } else {
      // For rep-based exercises, give them time to complete
      setTimeRemaining(0);
    }
  }, [config]);

  const moveToNextExercise = useCallback(() => {
    if (!config) return;
    
    const nextIndex = currentExerciseIndex + 1;
    
    if (nextIndex >= config.exercises.length) {
      // All exercises complete
      clearTimer();
      setIsActive(false);
      setCompleted(true);
      onComplete?.(selectedRoutine!, config.name);
      return;
    }
    
    // Start rest period
    setIsResting(true);
    setTimeRemaining(10); // 10 second rest
    setCurrentExerciseIndex(nextIndex);
  }, [config, currentExerciseIndex, clearTimer, onComplete, selectedRoutine]);

  const handleMarkComplete = useCallback(() => {
    moveToNextExercise();
  }, [moveToNextExercise]);

  // Timer effect
  useEffect(() => {
    if (!isActive || !config) return;
    
    const exercise = config.exercises[currentExerciseIndex];
    
    // Only run timer for timed exercises or rest periods
    if (!isResting && !exercise?.duration) return;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          if (isResting) {
            // Rest complete, start next exercise
            setIsResting(false);
            const nextExercise = config.exercises[currentExerciseIndex];
            if (nextExercise.duration) {
              return nextExercise.duration;
            }
            return 0;
          } else {
            // Exercise complete, move to next
            moveToNextExercise();
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [isActive, config, currentExerciseIndex, isResting, clearTimer, moveToNextExercise]);

  // Cleanup on unmount
  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  // Routine selection screen
  if (!selectedRoutine) {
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
          <h2 className="text-xl font-bold">Physical Training</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Routine Selection */}
        <div className="flex-1 p-4 overflow-y-auto">
          <p className="text-muted-foreground text-center mb-6">
            Choose a routine to build your strength
          </p>
          
          <div className="space-y-4 max-w-md mx-auto">
            {(Object.entries(routines) as [RoutineType, RoutineConfig][]).map(([key, routine]) => {
              const Icon = routine.icon;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedRoutine(key)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-left"
                >
                  <div className={cn(
                    "w-14 h-14 rounded-xl flex items-center justify-center shrink-0",
                    routine.bgColor + "/20"
                  )}>
                    <Icon className={cn("w-7 h-7", routine.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg">{routine.name}</h3>
                    <p className="text-sm text-muted-foreground">{routine.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {routine.exercises.length} exercises • ~{routine.estimatedTime}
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

  // Completion screen
  if (completed && config) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="w-9" />
          <h2 className="text-lg font-bold">Routine Complete!</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Completion Message */}
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className={cn(
            "w-24 h-24 rounded-full flex items-center justify-center mb-6",
            config.bgColor + "/20"
          )}>
            <CheckCircle className={cn("w-12 h-12", config.color)} />
          </div>
          
          <h3 className="text-2xl font-bold mb-2">Great Work!</h3>
          <p className="text-muted-foreground text-center mb-8">
            You completed the {config.name}
          </p>
          
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedRoutine(null);
                setCompleted(false);
              }}
            >
              Try Another
            </Button>
            <Button onClick={onClose}>
              Done
            </Button>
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
            setSelectedRoutine(null);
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
        {isActive ? (
          <>
            {/* Current Exercise Display */}
            <div className={cn(
              "w-48 h-48 rounded-full flex items-center justify-center mb-6",
              isResting ? "bg-muted" : config?.bgColor + "/20"
            )}>
              {isResting ? (
                <div className="text-center">
                  <p className="text-lg text-muted-foreground">Rest</p>
                  <p className="text-5xl font-bold">{timeRemaining}</p>
                </div>
              ) : currentExercise?.duration ? (
                <div className="text-center">
                  <p className={cn("text-lg font-medium", config?.color)}>Time</p>
                  <p className="text-5xl font-bold">{timeRemaining}</p>
                </div>
              ) : (
                <div className="text-center px-4">
                  <p className={cn("text-lg font-medium", config?.color)}>Reps</p>
                  <p className="text-4xl font-bold">
                    {currentExercise?.reps}
                    {currentExercise?.each && <span className="text-lg"> each</span>}
                  </p>
                </div>
              )}
            </div>

            {/* Exercise Name */}
            <h3 className="text-2xl font-bold mb-2 text-center">
              {isResting ? 'Get Ready' : currentExercise?.name}
            </h3>
            
            {!isResting && currentExercise?.each && (
              <p className="text-muted-foreground mb-4">Each side</p>
            )}

            {/* Progress Dots */}
            <div className="flex gap-2 mb-8">
              {config?.exercises.map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "w-3 h-3 rounded-full transition-colors",
                    idx === currentExerciseIndex
                      ? config.bgColor
                      : idx < currentExerciseIndex
                      ? config.bgColor + "/50"
                      : "bg-muted"
                  )}
                />
              ))}
            </div>

            {/* Exercise Counter */}
            <p className="text-muted-foreground mb-6">
              Exercise {currentExerciseIndex + 1} of {config?.exercises.length}
            </p>

            {/* Controls */}
            <div className="flex gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={stopExercise}
                className="gap-2"
              >
                <Square className="w-5 h-5" />
                Stop
              </Button>
              
              {!isResting && !currentExercise?.duration && (
                <Button
                  size="lg"
                  onClick={handleMarkComplete}
                  className={cn("gap-2", config?.bgColor, "hover:" + config?.bgColor + "/90")}
                >
                  <CheckCircle className="w-5 h-5" />
                  Done
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Pre-start Screen */}
            <div className={cn(
              "w-48 h-48 rounded-full flex items-center justify-center mb-6",
              config?.bgColor + "/20"
            )}>
              {config && <config.icon className={cn("w-16 h-16", config.color)} />}
            </div>

            <h3 className="text-2xl font-bold mb-2">{config?.name}</h3>
            <p className="text-muted-foreground mb-2">{config?.exercises.length} exercises</p>
            <p className="text-muted-foreground mb-8">Estimated time: {config?.estimatedTime}</p>

            <Button
              size="lg"
              onClick={startExercise}
              className={cn("gap-2", config?.bgColor, "hover:" + config?.bgColor + "/90")}
            >
              <Play className="w-5 h-5" />
              Start Routine
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
