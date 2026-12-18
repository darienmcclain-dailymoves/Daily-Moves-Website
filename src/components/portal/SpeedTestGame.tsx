import { useState, useEffect, useCallback, useRef } from "react";
import { X, Zap, RotateCcw, Brain, Target, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGameScores } from "@/hooks/useGameScores";
import { useDailyGamePlays } from "@/hooks/useDailyGamePlays";

interface SpeedTestGameProps {
  onClose: () => void;
  onNewBest: (time: number) => void;
  currentBest: number | null;
}

type GameState = 'idle' | 'waiting' | 'ready' | 'ready-multi' | 'ready-chain' | 'ready-reflex' | 'result' | 'early' | 'wrong-color';

interface Circle {
  id: number;
  x: number;
  y: number;
  color: 'green' | 'red' | 'blue' | 'yellow' | 'purple';
}

interface ReflexDot {
  id: number;
  status: 'waiting' | 'active' | 'completed' | 'missed';
  resultColor: 'green' | 'yellow' | 'red' | null;
  reactionTime: number | null;
}

export function SpeedTestGame({ onClose, onNewBest, currentBest }: SpeedTestGameProps) {
  const { saveScore } = useGameScores();
  const { recordGamePlay } = useDailyGamePlays();
  const [gameState, setGameState] = useState<GameState>('idle');
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [circlePosition, setCirclePosition] = useState({ x: 50, y: 50 });
  const [circles, setCircles] = useState<Circle[]>([]);
  const [level, setLevel] = useState<1 | 2 | 3 | 4>(1);
  const [clickedDots, setClickedDots] = useState<Set<number>>(new Set());
  
  // Level 4: Reflex catch state
  const [reflexDots, setReflexDots] = useState<ReflexDot[]>([]);
  const [reflexDotStartTime, setReflexDotStartTime] = useState<number>(0);
  const [remainingDotIndices, setRemainingDotIndices] = useState<number[]>([]);
  const reflexTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const nextDotTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [scoreHistoryL1, setScoreHistoryL1] = useState<number[]>(() => {
    const saved = localStorage.getItem('speedtest-history');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [scoreHistoryL2, setScoreHistoryL2] = useState<number[]>(() => {
    const saved = localStorage.getItem('speedtest-history-l2');
    return saved ? JSON.parse(saved) : [];
  });

  const [scoreHistoryL3, setScoreHistoryL3] = useState<number[]>(() => {
    const saved = localStorage.getItem('speedtest-history-l3');
    return saved ? JSON.parse(saved) : [];
  });

  const [scoreHistoryL4, setScoreHistoryL4] = useState<number[]>(() => {
    const saved = localStorage.getItem('speedtest-history-l4');
    return saved ? JSON.parse(saved) : [];
  });

  const scoreHistory = level === 1 ? scoreHistoryL1 : level === 2 ? scoreHistoryL2 : level === 3 ? scoreHistoryL3 : scoreHistoryL4;

  const addToHistory = (time: number) => {
    if (level === 1) {
      const newHistory = [time, ...scoreHistoryL1].slice(0, 5);
      setScoreHistoryL1(newHistory);
      localStorage.setItem('speedtest-history', JSON.stringify(newHistory));
    } else if (level === 2) {
      const newHistory = [time, ...scoreHistoryL2].slice(0, 5);
      setScoreHistoryL2(newHistory);
      localStorage.setItem('speedtest-history-l2', JSON.stringify(newHistory));
    } else if (level === 3) {
      const newHistory = [time, ...scoreHistoryL3].slice(0, 5);
      setScoreHistoryL3(newHistory);
      localStorage.setItem('speedtest-history-l3', JSON.stringify(newHistory));
    } else {
      const newHistory = [time, ...scoreHistoryL4].slice(0, 5);
      setScoreHistoryL4(newHistory);
      localStorage.setItem('speedtest-history-l4', JSON.stringify(newHistory));
    }
  };

  const getRandomPosition = () => {
    // Keep circle within safe bounds (20-80% of screen)
    const x = 20 + Math.random() * 60;
    const y = 25 + Math.random() * 50;
    return { x, y };
  };

  const generateMultipleCircles = useCallback(() => {
    const distractorColors: Array<'red' | 'blue' | 'yellow' | 'purple'> = ['red', 'blue', 'yellow', 'purple'];
    const numDistractors = 2 + Math.floor(Math.random() * 3); // 2-4 distractors
    
    const allCircles: Circle[] = [];
    const usedPositions: Array<{ x: number; y: number }> = [];
    
    const getValidPosition = (): { x: number; y: number } => {
      let attempts = 0;
      let pos: { x: number; y: number };
      do {
        pos = getRandomPosition();
        attempts++;
      } while (
        attempts < 50 && 
        usedPositions.some(p => Math.abs(p.x - pos.x) < 15 && Math.abs(p.y - pos.y) < 15)
      );
      usedPositions.push(pos);
      return pos;
    };
    
    // Add the green target
    allCircles.push({
      id: 0,
      ...getValidPosition(),
      color: 'green'
    });
    
    // Add distractors
    for (let i = 0; i < numDistractors; i++) {
      allCircles.push({
        id: i + 1,
        ...getValidPosition(),
        color: distractorColors[Math.floor(Math.random() * distractorColors.length)]
      });
    }
    
    // Shuffle array
    return allCircles.sort(() => Math.random() - 0.5);
  }, []);

  const generateChainCircles = useCallback(() => {
    const allCircles: Circle[] = [];
    const usedPositions: Array<{ x: number; y: number }> = [];
    
    const getValidPosition = (): { x: number; y: number } => {
      let attempts = 0;
      let pos: { x: number; y: number };
      do {
        pos = getRandomPosition();
        attempts++;
      } while (
        attempts < 50 && 
        usedPositions.some(p => Math.abs(p.x - pos.x) < 15 && Math.abs(p.y - pos.y) < 15)
      );
      usedPositions.push(pos);
      return pos;
    };
    
    // Add 5 green targets
    for (let i = 0; i < 5; i++) {
      allCircles.push({
        id: i,
        ...getValidPosition(),
        color: 'green'
      });
    }
    
    return allCircles;
  }, []);

  // Initialize 5 reflex dots
  const initializeReflexDots = useCallback((): ReflexDot[] => {
    setRemainingDotIndices([0, 1, 2, 3, 4]); // All dots available
    return Array.from({ length: 5 }, (_, i) => ({
      id: i,
      status: 'waiting' as const,
      resultColor: null,
      reactionTime: null,
    }));
  }, []);

  // Finish reflex game and calculate total
  const finishReflexGame = useCallback(async (finalDots: ReflexDot[]) => {
    // Calculate average of valid reaction times
    const validTimes = finalDots.filter(d => d.reactionTime !== null && d.reactionTime < 999).map(d => d.reactionTime!);
    const avgTime = validTimes.length > 0 ? Math.round(validTimes.reduce((a, b) => a + b, 0) / validTimes.length) : 999;
    
    setReactionTime(avgTime);
    setGameState('result');
    addToHistory(avgTime);
    
    // Save to database
    saveScore({ level: 4, score: avgTime });
    
    // Record game play for Reflex points (await to ensure DB write completes)
    await recordGamePlay("speedtest");
    
    if (!currentBest || avgTime < currentBest) {
      onNewBest(avgTime);
    }
  }, [currentBest, onNewBest, saveScore, recordGamePlay]);

  // Activate a random dot from remaining (turn it green)
  const activateRandomDot = useCallback((remaining: number[], currentDots: ReflexDot[]) => {
    if (remaining.length === 0) {
      finishReflexGame(currentDots);
      return;
    }

    // Pick a random dot from remaining
    const randomIndex = Math.floor(Math.random() * remaining.length);
    const dotIndex = remaining[randomIndex];
    
    // Remove this dot from remaining
    const newRemaining = remaining.filter((_, i) => i !== randomIndex);
    setRemainingDotIndices(newRemaining);

    setReflexDotStartTime(performance.now());
    
    const updatedDots = currentDots.map((dot, i) => 
      i === dotIndex ? { ...dot, status: 'active' as const } : dot
    );
    setReflexDots(updatedDots);
    
    // Auto-fail after ~600ms if not tapped (turns red)
    if (reflexTimeoutRef.current) {
      clearTimeout(reflexTimeoutRef.current);
    }
    
    reflexTimeoutRef.current = setTimeout(() => {
      setReflexDots(prev => {
        const dot = prev[dotIndex];
        if (dot.status === 'active') {
          // Missed - mark as red
          const updated = prev.map((d, i) => 
            i === dotIndex ? { ...d, status: 'missed' as const, resultColor: 'red' as const, reactionTime: 999 } : d
          );
          
          // Move to next random dot after a short delay
          nextDotTimeoutRef.current = setTimeout(() => {
            activateRandomDot(newRemaining, updated);
          }, 400);
          
          return updated;
        }
        return prev;
      });
    }, 600); // Green window duration
  }, [finishReflexGame]);

  // Handle tapping a reflex dot
  const handleReflexDotClick = useCallback((dotId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (gameState !== 'ready-reflex') return;
    
    const dot = reflexDots[dotId];
    if (dot.status !== 'active') return; // Can only tap active dots
    
    // Clear the timeout since they clicked
    if (reflexTimeoutRef.current) {
      clearTimeout(reflexTimeoutRef.current);
    }
    
    const reactionTime = Math.round(performance.now() - reflexDotStartTime);
    
    // Determine color based on reaction time
    let resultColor: 'green' | 'yellow' | 'red';
    if (reactionTime <= 300) {
      resultColor = 'green';
    } else if (reactionTime <= 400) {
      resultColor = 'yellow';
    } else {
      resultColor = 'red';
    }
    
    const updatedDots = reflexDots.map((d, i) => 
      i === dotId ? { ...d, status: 'completed' as const, resultColor, reactionTime } : d
    );
    setReflexDots(updatedDots);
    
    // Move to next random dot after a short delay
    nextDotTimeoutRef.current = setTimeout(() => {
      activateRandomDot(remainingDotIndices, updatedDots);
    }, 400);
  }, [gameState, reflexDots, reflexDotStartTime, remainingDotIndices, activateRandomDot]);

  const startGame = useCallback((overrideLevel?: 1 | 2 | 3 | 4) => {
    const activeLevel = overrideLevel ?? level;
    
    // Clear any existing timeouts
    if (reflexTimeoutRef.current) {
      clearTimeout(reflexTimeoutRef.current);
    }
    if (nextDotTimeoutRef.current) {
      clearTimeout(nextDotTimeoutRef.current);
    }
    
    setReactionTime(null);
    setClickedDots(new Set());
    setReflexDots([]);
    setRemainingDotIndices([]);

    // Go straight to waiting state (combined Get Ready & Wait screen)
    setGameState('waiting');

    // Level 4: Skip waiting, go straight to ready-reflex with dots visible
    if (activeLevel === 4) {
      setTimeout(() => {
        const dots = initializeReflexDots();
        setReflexDots(dots);
        setGameState('ready-reflex');
        
        // Start first random dot after a brief preparation delay (1-2 seconds)
        const prepDelay = 1000 + Math.random() * 1000;
        setTimeout(() => {
          activateRandomDot([0, 1, 2, 3, 4], dots);
        }, prepDelay);
      }, 1500 + Math.random() * 1500);
      return;
    }
    
    // Random delay between 2 and 5 seconds
    const delay = 2000 + Math.random() * 3000;
    
    setTimeout(() => {
      // Check if still in waiting state (user didn't click early)
      setGameState((current) => {
        if (current === 'waiting') {
          if (activeLevel === 1) {
            setCirclePosition(getRandomPosition());
            setStartTime(performance.now());
            return 'ready';
          } else if (activeLevel === 2) {
            setCircles(generateMultipleCircles());
            setStartTime(performance.now());
            return 'ready-multi';
          } else if (activeLevel === 3) {
            setCircles(generateChainCircles());
            setStartTime(performance.now());
            return 'ready-chain';
          }
        }
        return current;
      });
    }, delay);
  }, [level, generateMultipleCircles, generateChainCircles, initializeReflexDots, activateRandomDot]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (reflexTimeoutRef.current) {
        clearTimeout(reflexTimeoutRef.current);
      }
      if (nextDotTimeoutRef.current) {
        clearTimeout(nextDotTimeoutRef.current);
      }
    };
  }, []);

  const handleScreenClick = useCallback(async () => {
    if (gameState === 'idle') {
      return; // Level selection handles starting
    } else if (gameState === 'early' || gameState === 'wrong-color') {
      // Restart game when tapping in error states
      startGame();
    } else if (gameState === 'waiting') {
      // Clicked too early
      setGameState('early');
    } else if (gameState === 'ready') {
      // Calculate reaction time for level 1
      const endTime = performance.now();
      const time = Math.round(endTime - startTime);
      setReactionTime(time);
      setGameState('result');
      addToHistory(time);
      
      // Save to database
      saveScore({ level: 1, score: time });
      
      // Record game play for Reflex points (await to ensure DB write completes)
      await recordGamePlay("speedtest");
      
      // Check for new best
      if (!currentBest || time < currentBest) {
        onNewBest(time);
      }
    }
    // For ready-multi, ready-chain, ready-reflex states, individual circle/dot clicks handle the logic
  }, [gameState, startTime, currentBest, onNewBest, startGame, saveScore, recordGamePlay]);

  const handleCircleClick = useCallback(async (color: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (gameState !== 'ready-multi') return;
    
    if (color === 'green') {
      const endTime = performance.now();
      const time = Math.round(endTime - startTime);
      setReactionTime(time);
      setGameState('result');
      addToHistory(time);
      
      // Save to database
      saveScore({ level: 2, score: time });
      
      // Record game play for Reflex points (await to ensure DB write completes)
      await recordGamePlay("speedtest");
      
      if (!currentBest || time < currentBest) {
        onNewBest(time);
      }
    } else {
      setGameState('wrong-color');
    }
  }, [gameState, startTime, currentBest, onNewBest, saveScore, recordGamePlay]);

  const handleChainClick = useCallback(async (circleId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (gameState !== 'ready-chain') return;
    if (clickedDots.has(circleId)) return;
    
    const newClickedDots = new Set(clickedDots);
    newClickedDots.add(circleId);
    setClickedDots(newClickedDots);
    
    // Check if all 5 dots are clicked
    if (newClickedDots.size === 5) {
      const endTime = performance.now();
      const time = Math.round(endTime - startTime);
      setReactionTime(time);
      setGameState('result');
      addToHistory(time);
      
      // Save to database
      saveScore({ level: 3, score: time });
      
      // Record game play for Reflex points (await to ensure DB write completes)
      await recordGamePlay("speedtest");
      
      if (!currentBest || time < currentBest) {
        onNewBest(time);
      }
    }
  }, [gameState, startTime, clickedDots, currentBest, onNewBest, saveScore, recordGamePlay]);

  const getRating = (time: number) => {
    if (level === 4) {
      // Rating based on average reaction time
      const greenCount = reflexDots.filter(d => d.resultColor === 'green').length;
      if (greenCount === 5) return { text: "Perfect Reflexes!", emoji: "🏆", color: "text-yellow-400" };
      if (greenCount >= 4) return { text: "Lightning Fast!", emoji: "⚡", color: "text-green-400" };
      if (greenCount >= 3) return { text: "Quick Hands!", emoji: "🔥", color: "text-green-500" };
      if (greenCount >= 2) return { text: "Good Effort!", emoji: "👍", color: "text-blue-400" };
      return { text: "Keep Practicing", emoji: "💪", color: "text-muted-foreground" };
    }
    if (level === 3) {
      // Different ratings for Level 3 (total time for 5 dots)
      if (time < 1000) return { text: "Elite Speed!", emoji: "🏆", color: "text-yellow-400" };
      if (time < 1500) return { text: "Lightning Fast!", emoji: "⚡", color: "text-green-400" };
      if (time < 2000) return { text: "Quick Hands!", emoji: "🔥", color: "text-green-500" };
      if (time < 2500) return { text: "Good!", emoji: "👍", color: "text-blue-400" };
      return { text: "Keep Practicing", emoji: "💪", color: "text-muted-foreground" };
    }
    if (time < 200) return { text: "Elite Reflexes!", emoji: "🏆", color: "text-yellow-400" };
    if (time < 250) return { text: "Lightning Quick!", emoji: "⚡", color: "text-green-400" };
    if (time < 300) return { text: "Quick!", emoji: "🔥", color: "text-green-500" };
    if (time < 400) return { text: "Good", emoji: "👍", color: "text-blue-400" };
    return { text: "Keep Practicing", emoji: "💪", color: "text-muted-foreground" };
  };

  const getCircleColorClass = (color: string) => {
    switch (color) {
      case 'green': return 'bg-green-500 shadow-green-500/50';
      case 'red': return 'bg-red-500 shadow-red-500/50';
      case 'blue': return 'bg-blue-500 shadow-blue-500/50';
      case 'yellow': return 'bg-yellow-500 shadow-yellow-500/50';
      case 'purple': return 'bg-purple-500 shadow-purple-500/50';
      default: return 'bg-green-500 shadow-green-500/50';
    }
  };

  const handleLevelSelect = (selectedLevel: 1 | 2 | 3 | 4, e: React.MouseEvent) => {
    e.stopPropagation();
    setLevel(selectedLevel);
    startGame(selectedLevel);
  };

  // Handle keyboard shortcuts (Escape to close, Space to react)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault(); // Prevent page scroll
        
        if (gameState === 'waiting') {
          // Clicked too early
          setGameState('early');
        } else if (gameState === 'early' || gameState === 'wrong-color') {
          // Restart game when pressing space in error states
          startGame();
        } else if (gameState === 'ready' && level === 1) {
          // Calculate reaction time for Level 1
          const endTime = performance.now();
          const time = Math.round(endTime - startTime);
          setReactionTime(time);
          setGameState('result');
          addToHistory(time);
          
          // Save to database
          saveScore({ level: 1, score: time });
          
          if (!currentBest || time < currentBest) {
            onNewBest(time);
          }
        } else if (gameState === 'result') {
          // Play again on spacebar in result state
          startGame();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, gameState, level, startTime, startGame, currentBest, onNewBest, saveScore]);

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <div className="flex items-center gap-2">
          {level === 1 ? (
            <Zap className="w-5 h-5 text-green-500" />
          ) : level === 2 ? (
            <Brain className="w-5 h-5 text-purple-500" />
          ) : level === 3 ? (
            <Target className="w-5 h-5 text-orange-500" />
          ) : (
            <Timer className="w-5 h-5 text-cyan-500" />
          )}
          <span className="font-bold">
            Speed Test {level === 2 ? '- Color Focus' : level === 3 ? '- Speed Chain' : level === 4 ? '- Reflex Catch' : ''}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Game Area */}
      <div 
        className="flex-1 relative overflow-hidden cursor-pointer select-none"
        onClick={handleScreenClick}
      >
        {/* Idle State - Level Selection */}
        {gameState === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Choose Your Challenge</h2>
            <p className="text-muted-foreground mb-8">
              Test your reaction speed and focus
            </p>
            
            <div className="grid gap-4 w-full max-w-sm">
              {/* Level 1 */}
              <button
                onClick={(e) => handleLevelSelect(1, e)}
                className="p-5 rounded-xl border-2 text-left transition-all hover:scale-[1.02] border-border hover:border-green-500/50 hover:bg-green-500/5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Zap className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Level 1: Speed Test</h3>
                    <p className="text-sm text-muted-foreground">React to the green circle</p>
                  </div>
                </div>
              </button>

              {/* Level 2 */}
              <button
                onClick={(e) => handleLevelSelect(2, e)}
                className="p-5 rounded-xl border-2 text-left transition-all hover:scale-[1.02] border-border hover:border-purple-500/50 hover:bg-purple-500/5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Brain className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Level 2: Color Focus</h3>
                    <p className="text-sm text-muted-foreground">Only click green - ignore the rest</p>
                  </div>
                </div>
                <div className="flex gap-1.5 ml-15">
                  <span className="w-5 h-5 rounded-full bg-green-500"></span>
                  <span className="w-5 h-5 rounded-full bg-red-500"></span>
                  <span className="w-5 h-5 rounded-full bg-blue-500"></span>
                  <span className="w-5 h-5 rounded-full bg-yellow-500"></span>
                  <span className="w-5 h-5 rounded-full bg-purple-500"></span>
                </div>
              </button>

              {/* Level 3 */}
              <button
                onClick={(e) => handleLevelSelect(3, e)}
                className="p-5 rounded-xl border-2 text-left transition-all hover:scale-[1.02] border-border hover:border-orange-500/50 hover:bg-orange-500/5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Target className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Level 3: Speed Chain</h3>
                    <p className="text-sm text-muted-foreground">Click 5 green dots as fast as you can</p>
                  </div>
                </div>
                <div className="flex gap-1.5 ml-15">
                  <span className="w-5 h-5 rounded-full bg-green-500"></span>
                  <span className="w-5 h-5 rounded-full bg-green-500"></span>
                  <span className="w-5 h-5 rounded-full bg-green-500"></span>
                  <span className="w-5 h-5 rounded-full bg-green-500"></span>
                  <span className="w-5 h-5 rounded-full bg-green-500"></span>
                </div>
              </button>

              {/* Level 4 */}
              <button
                onClick={(e) => handleLevelSelect(4, e)}
                className="p-5 rounded-xl border-2 text-left transition-all hover:scale-[1.02] border-border hover:border-cyan-500/50 hover:bg-cyan-500/5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-cyan-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Timer className="w-6 h-6 text-cyan-500" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Level 4: Reflex Catch</h3>
                    <p className="text-sm text-muted-foreground">Catch the green before it turns red</p>
                  </div>
                </div>
                <div className="flex gap-1.5 ml-15">
                  <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/30"></span>
                  <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/30"></span>
                  <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/30"></span>
                  <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/30"></span>
                  <span className="w-5 h-5 rounded-full border-2 border-muted-foreground/30"></span>
                </div>
              </button>
            </div>

            {currentBest && (
              <p className="mt-6 text-sm text-muted-foreground">
                Your best: <span className="text-primary font-bold">{currentBest}ms</span>
              </p>
            )}
          </div>
        )}

      {/* Combined Get Ready & Wait State */}
      {gameState === 'waiting' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-amber-500/5 to-amber-500/15">
          <div className="text-center space-y-4">
            <p className="text-3xl font-bold text-amber-500 animate-pulse">
              Get Ready...
            </p>
            <p className="text-lg text-muted-foreground">
              {level === 1 
                ? 'Tap when you see the green circle' 
                : level === 2
                ? 'Only tap the GREEN circle!'
                : level === 3
                ? 'Tap all 5 green circles as fast as you can!'
                : 'Tap each circle while it\'s green!'
              }
            </p>
            <p className="text-sm text-amber-500/70 mt-6">
              Wait for it... Don't click yet!
            </p>
            {level === 1 && (
              <p className="text-xs text-muted-foreground mt-4 hidden md:block">
                Press SPACE or click to react
              </p>
            )}
          </div>
        </div>
      )}

        {/* Ready State - Level 1: Single Circle */}
        {gameState === 'ready' && (
          <div 
            className="absolute w-20 h-20 bg-green-500 rounded-full shadow-lg shadow-green-500/50 animate-pulse"
            style={{
              left: `${circlePosition.x}%`,
              top: `${circlePosition.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
          />
        )}

        {/* Ready State - Level 2: Multiple Circles */}
        {gameState === 'ready-multi' && circles.map((circle) => (
          <div
            key={circle.id}
            onClick={(e) => handleCircleClick(circle.color, e)}
            className={`absolute w-16 h-16 rounded-full shadow-lg cursor-pointer animate-pulse ${getCircleColorClass(circle.color)}`}
            style={{
              left: `${circle.x}%`,
              top: `${circle.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}

        {/* Ready State - Level 3: Chain of 5 Green Circles */}
        {gameState === 'ready-chain' && (
          <>
            {/* Progress counter */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-background/80 px-4 py-2 rounded-full z-10">
              <span className="font-bold text-green-500">{clickedDots.size}/5</span>
            </div>
            
            {circles
              .filter(circle => !clickedDots.has(circle.id))
              .map((circle) => (
                <div
                  key={circle.id}
                  onClick={(e) => handleChainClick(circle.id, e)}
                  className="absolute w-16 h-16 rounded-full shadow-lg cursor-pointer animate-pulse bg-green-500 shadow-green-500/50"
                  style={{
                    left: `${circle.x}%`,
                    top: `${circle.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              ))
            }
          </>
        )}

        {/* Ready State - Level 4: Reflex Catch */}
        {gameState === 'ready-reflex' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {/* Progress counter */}
            <div className="mb-8">
              <span className="font-bold text-cyan-500 text-lg">
                {reflexDots.filter(d => d.status === 'completed' || d.status === 'missed').length}/5
              </span>
            </div>
            
            {/* 5 dots in a row */}
            <div className="flex gap-4">
              {reflexDots.map((dot) => (
                <button
                  key={dot.id}
                  onClick={(e) => handleReflexDotClick(dot.id, e)}
                  disabled={dot.status !== 'active'}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-full transition-all duration-150 ${
                    dot.status === 'waiting' 
                      ? 'border-4 border-muted-foreground/30 bg-transparent' 
                      : dot.status === 'active'
                      ? 'bg-green-500 shadow-lg shadow-green-500/50 animate-pulse scale-110'
                      : dot.resultColor === 'green'
                      ? 'bg-green-500 shadow-md'
                      : dot.resultColor === 'yellow'
                      ? 'bg-yellow-500 shadow-md'
                      : 'bg-red-500 shadow-md'
                  }`}
                />
              ))}
            </div>
            
            {/* Instructions */}
            <p className="mt-8 text-sm text-muted-foreground">
              Tap the green circle before it turns red!
            </p>

            {/* Legend */}
            <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-green-500"></span> ≤300ms
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span> 301-400ms
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-red-500"></span> &gt;400ms
              </span>
            </div>
          </div>
        )}

        {/* Early Click State */}
        {gameState === 'early' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-500/10">
            <p className="text-3xl font-bold text-red-500 mb-2">Too Early!</p>
            <p className="text-muted-foreground mb-4">
              {level === 1 
                ? 'Wait for the green circle to appear' 
                : level === 2
                ? 'Wait for the circles to appear'
                : level === 3
                ? 'Wait for the 5 green circles to appear'
                : 'Wait for the dots to start flashing'
              }
            </p>
            <p className="text-sm text-muted-foreground animate-pulse">
              Tap anywhere to try again
            </p>
          </div>
        )}

        {/* Wrong Color State - Level 2 Only */}
        {gameState === 'wrong-color' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-500/10">
            <p className="text-3xl font-bold text-red-500 mb-2">Wrong Color!</p>
            <p className="text-muted-foreground">Only click the GREEN circle</p>
            <div className="flex items-center gap-2 mt-4">
              <span className="w-8 h-8 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></span>
              <span className="text-sm text-muted-foreground">← This one!</span>
            </div>
            <p className="text-sm text-muted-foreground mt-6 animate-pulse">
              Tap anywhere to try again
            </p>
          </div>
        )}

        {/* Result State */}
        {gameState === 'result' && reactionTime !== null && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className={`text-6xl mb-4 ${getRating(reactionTime).color}`}>
              {getRating(reactionTime).emoji}
            </div>
            
            {/* Level 4 specific results - show individual dot times */}
            {level === 4 && (
              <div className="flex gap-3 mb-4">
                {reflexDots.map((dot, i) => (
                  <div key={i} className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full ${
                      dot.resultColor === 'green' ? 'bg-green-500' :
                      dot.resultColor === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <span className="text-xs mt-1 text-muted-foreground">
                      {dot.reactionTime && dot.reactionTime < 999 ? `${dot.reactionTime}ms` : 'Miss'}
                    </span>
                  </div>
                ))}
              </div>
            )}
            
            <p className="text-5xl font-bold mb-2">
              {level === 4 ? `${reactionTime}ms avg` : `${reactionTime}ms`}
            </p>
            <p className={`text-xl font-medium mb-4 ${getRating(reactionTime).color}`}>
              {getRating(reactionTime).text}
            </p>
            
            {currentBest && reactionTime <= currentBest && (
              <p className="text-green-500 font-bold mb-4 animate-pulse">
                🎉 New Personal Best!
              </p>
            )}
            
            {currentBest && reactionTime > currentBest && (
              <p className="text-sm text-muted-foreground mb-4">
                Your best: {currentBest}ms
              </p>
            )}

            <div className="flex gap-3 mt-4">
              <Button 
                onClick={(e) => { e.stopPropagation(); startGame(); }} 
                className="gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </Button>
              <Button 
                onClick={(e) => { e.stopPropagation(); setGameState('idle'); }} 
                variant="outline"
              >
                Change Level
              </Button>
              <Button 
                onClick={(e) => { e.stopPropagation(); onClose(); }} 
                variant="ghost"
              >
                Done
              </Button>
            </div>
          </div>
        )}

        {/* Score History - shown on result state for current level */}
        {gameState === 'result' && scoreHistory.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border/50 bg-background/50 backdrop-blur-sm">
            <p className="text-xs text-muted-foreground mb-2 text-center">
              Level {level} Scores
            </p>
            <div className="flex justify-center gap-3 flex-wrap">
              {scoreHistory.map((score, index) => (
                <div 
                  key={index} 
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    score === currentBest 
                      ? 'bg-green-500/20 text-green-500' 
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {score}ms
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Score History - shown on idle state for all levels */}
        {gameState === 'idle' && (scoreHistoryL1.length > 0 || scoreHistoryL2.length > 0 || scoreHistoryL3.length > 0 || scoreHistoryL4.length > 0) && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border/50 bg-background/50 backdrop-blur-sm">
            <p className="text-xs text-muted-foreground mb-3 text-center">Best Scores by Level</p>
            <div className="flex justify-center gap-4 flex-wrap text-sm">
              {scoreHistoryL1.length > 0 && (
                <div className="flex items-center gap-2">
                  <Zap className="w-3 h-3 text-green-500" />
                  <span className="text-muted-foreground">L1:</span>
                  <span className="font-medium text-green-500">{Math.min(...scoreHistoryL1)}ms</span>
                </div>
              )}
              {scoreHistoryL2.length > 0 && (
                <div className="flex items-center gap-2">
                  <Brain className="w-3 h-3 text-purple-500" />
                  <span className="text-muted-foreground">L2:</span>
                  <span className="font-medium text-purple-500">{Math.min(...scoreHistoryL2)}ms</span>
                </div>
              )}
              {scoreHistoryL3.length > 0 && (
                <div className="flex items-center gap-2">
                  <Target className="w-3 h-3 text-orange-500" />
                  <span className="text-muted-foreground">L3:</span>
                  <span className="font-medium text-orange-500">{Math.min(...scoreHistoryL3)}ms</span>
                </div>
              )}
              {scoreHistoryL4.length > 0 && (
                <div className="flex items-center gap-2">
                  <Timer className="w-3 h-3 text-cyan-500" />
                  <span className="text-muted-foreground">L4:</span>
                  <span className="font-medium text-cyan-500">{Math.min(...scoreHistoryL4)}ms</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
