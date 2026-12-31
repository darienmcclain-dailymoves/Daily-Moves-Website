import { useState, useMemo } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useHabits } from "@/hooks/useHabits";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Check,
  Target,
  TrendingUp,
  Calendar,
  Loader2
} from "lucide-react";

const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

const getMonthName = (month: number) => {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  return months[month];
};

const getWeekNumber = (dayIndex: number) => {
  return Math.floor(dayIndex / 7) + 1;
};

const getDayName = (date: Date) => {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[date.getDay()];
};

const getWeekDays = (startDate: Date) => {
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(startDate);
    day.setDate(startDate.getDate() + i);
    days.push(day);
  }
  return days;
};

const getStartOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
  d.setDate(diff);
  return d;
};

const formatShortDate = (date: Date) => {
  return `${getMonthName(date.getMonth()).slice(0, 3)} ${date.getDate()}`;
};

const MAX_HABITS = 10;

type ViewMode = 'month' | 'week';

// Helper to get day info for cross-month support
interface DayInfo {
  dayIndex: number;
  year: number;
  month: number;
  isCurrentMonth: boolean;
}

export default function ProgressPage() {
  const { toast } = useToast();
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [newHabitName, setNewHabitName] = useState("");
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getStartOfWeek(today));
  
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const weekDays = getWeekDays(currentWeekStart);
  
  // Primary habits hook for current month
  const { habits, isLoading, addHabit, removeHabit, toggleDay } = useHabits(currentYear, currentMonth);

  // Detect if week spans two months
  const weekStartMonth = weekDays[0].getMonth();
  const weekStartYear = weekDays[0].getFullYear();
  const weekEndMonth = weekDays[6].getMonth();
  const weekEndYear = weekDays[6].getFullYear();
  
  const weekSpansTwoMonths = weekStartMonth !== weekEndMonth || weekStartYear !== weekEndYear;
  
  // Calculate secondary month (the month that's different from current)
  const secondaryMonth = weekStartMonth === currentMonth && weekStartYear === currentYear
    ? { year: weekEndYear, month: weekEndMonth }
    : { year: weekStartYear, month: weekStartMonth };
  
  // Secondary habits hook for the other month (only used when week spans two months)
  const { 
    habits: secondaryHabits, 
    toggleDay: secondaryToggleDay 
  } = useHabits(secondaryMonth.year, secondaryMonth.month);

  // Get day info including which month it belongs to
  const getDayInfo = (date: Date): DayInfo => {
    const dayYear = date.getFullYear();
    const dayMonth = date.getMonth();
    const dayIndex = date.getDate() - 1;
    const isCurrentMonth = dayYear === currentYear && dayMonth === currentMonth;
    
    return {
      dayIndex,
      year: dayYear,
      month: dayMonth,
      isCurrentMonth,
    };
  };

  // Get completion status for a date, looking at correct month's data
  const getCompletionStatus = (habitId: string, date: Date): boolean => {
    const info = getDayInfo(date);
    const habitsData = info.isCurrentMonth ? habits : secondaryHabits;
    const habit = habitsData.find(h => h.id === habitId);
    if (!habit) return false;
    return habit.completedDays[info.dayIndex] || false;
  };

  // Toggle day with correct month context
  const handleToggleDay = (habitId: string, date: Date) => {
    const info = getDayInfo(date);
    // Always use primary toggleDay but pass the target year/month
    toggleDay(habitId, info.dayIndex, info.year, info.month);
  };

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    if (habits.length >= MAX_HABITS) {
      toast({
        title: "Limit reached",
        description: `You can only track up to ${MAX_HABITS} habits.`,
        variant: "destructive",
      });
      return;
    }
    
    setIsSaving(true);
    const result = await addHabit(newHabitName.trim());
    setIsSaving(false);
    
    if (result) {
      setNewHabitName("");
      setShowAddHabit(false);
      toast({
        title: "Habit added!",
        description: `"${result.name}" has been added to your tracker.`,
      });
    }
  };

  const handleRemoveHabit = async (habitId: string) => {
    const success = await removeHabit(habitId);
    if (success) {
      toast({
        title: "Habit removed",
        description: "The habit has been removed from your tracker.",
      });
    }
  };

  const navigateMonth = (direction: number) => {
    let newMonth = currentMonth + direction;
    let newYear = currentYear;
    
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    
    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
    
    // Update week view to first week of new month
    const firstOfMonth = new Date(newYear, newMonth, 1);
    setCurrentWeekStart(getStartOfWeek(firstOfMonth));
  };

  const navigateWeek = (direction: number) => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + (direction * 7));
    setCurrentWeekStart(newStart);
    
    // Update month/year if week crosses month boundary
    const midWeek = new Date(newStart);
    midWeek.setDate(midWeek.getDate() + 3);
    if (midWeek.getMonth() !== currentMonth || midWeek.getFullYear() !== currentYear) {
      setCurrentMonth(midWeek.getMonth());
      setCurrentYear(midWeek.getFullYear());
    }
  };

  // Get day index (0-based for the month) from a date
  const getDayIndexFromDate = (date: Date) => {
    if (date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
      return date.getDate() - 1;
    }
    return -1; // Day is not in current month
  };

  // Calculate stats based on view mode
  const totalHabits = habits.length;
  
  const getCompletedCount = () => {
    if (viewMode === 'month') {
      return habits.reduce(
        (acc, habit) => acc + habit.completedDays.filter(Boolean).length, 
        0
      );
    } else {
      // Week view: count all days in week using cross-month data
      return habits.reduce((acc, habit) => {
        return acc + weekDays.reduce((dayAcc, date) => {
          if (getCompletionStatus(habit.id, date)) {
            return dayAcc + 1;
          }
          return dayAcc;
        }, 0);
      }, 0);
    }
  };

  const getTotalPossible = () => {
    if (viewMode === 'month') {
      return totalHabits * daysInMonth;
    } else {
      // Week view: all 7 days are now trackable
      return totalHabits * 7;
    }
  };

  const totalCompleted = getCompletedCount();
  const totalPossible = getTotalPossible();
  const progressPercent = totalPossible > 0 
    ? ((totalCompleted / totalPossible) * 100).toFixed(1) 
    : "0";

  // Get daily progress for summary row (month view)
  const getDailyProgress = (dayIndex: number) => {
    const completed = habits.filter(h => h.completedDays[dayIndex]).length;
    return totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0;
  };

  const getDailyDone = (dayIndex: number) => {
    return habits.filter(h => h.completedDays[dayIndex]).length;
  };

  // Get daily progress for week view (cross-month aware)
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

  const isFutureDate = (date: Date) => date > todayEnd;

  const getWeekDayProgress = (date: Date) => {
    if (isFutureDate(date)) return 0;
    const completed = habits.filter(h => getCompletionStatus(h.id, date)).length;
    return totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0;
  };

  const getWeekDayDone = (date: Date) => {
    if (isFutureDate(date)) return 0;
    return habits.filter(h => getCompletionStatus(h.id, date)).length;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const weekRangeLabel = `${formatShortDate(weekDays[0])} - ${formatShortDate(weekDays[6])}, ${weekDays[0].getFullYear()}`;

  return (
    <div className="max-w-full mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <Headline as="h1" size="xl">
            Game Stats
          </Headline>
          <p className="text-muted-foreground mt-1">
            Track your daily habits and build consistency like an athlete
          </p>
        </div>
        {habits.length < MAX_HABITS ? (
          <div className="hidden md:block">
            <AthleticButton onClick={() => setShowAddHabit(true)}>
              <Plus className="w-4 h-4" />
              Add Habit
            </AthleticButton>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">
            {habits.length}/{MAX_HABITS} habits
          </span>
        )}
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4">
        <GlassCard padding="md" className="text-center">
          <Target className="w-8 h-8 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold">{totalHabits}</p>
          <p className="text-sm text-muted-foreground">Habits</p>
        </GlassCard>
        <GlassCard padding="md" className="text-center">
          <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">{totalCompleted}</p>
          <p className="text-sm text-muted-foreground">Completed</p>
        </GlassCard>
        <GlassCard padding="md" className="text-center">
          <TrendingUp className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">{progressPercent}%</p>
          <p className="text-sm text-muted-foreground">Progress</p>
        </GlassCard>
      </div>


      {/* Tracker Card */}
      <div className="space-y-4">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigateMonth(-1)}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span className="font-bold text-lg">
              {getMonthName(currentMonth)} {currentYear}
            </span>
          </div>
          <button
            onClick={() => navigateMonth(1)}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* View Mode Tabs */}
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)} className="mb-4">
          <TabsList className="grid w-full max-w-[200px] grid-cols-2 mx-auto">
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Week Navigation (only in week view) */}
        {viewMode === 'week' && (() => {
          // Generate week options: current week + 3 previous weeks (4 total, descending)
          const weekOptions = [];
          for (let offset = 0; offset >= -3; offset--) {
            const start = new Date(getStartOfWeek(today));
            start.setDate(start.getDate() + offset * 7);
            const end = new Date(start);
            end.setDate(end.getDate() + 6);
            const label = offset === 0 ? 'Current Week' : `${formatShortDate(start)} - ${formatShortDate(end)}, ${start.getFullYear()}`;
            const value = start.toISOString();
            weekOptions.push({ label, value, start });
          }
          const currentValue = currentWeekStart.toISOString();
          
          return (
            <div className="flex items-center justify-center mb-4">
              <Select
                value={currentValue}
                onValueChange={(val) => {
                  const newStart = new Date(val);
                  setCurrentWeekStart(newStart);
                  const midWeek = new Date(newStart);
                  midWeek.setDate(midWeek.getDate() + 3);
                  if (midWeek.getMonth() !== currentMonth || midWeek.getFullYear() !== currentYear) {
                    setCurrentMonth(midWeek.getMonth());
                    setCurrentYear(midWeek.getFullYear());
                  }
                }}
              >
                <SelectTrigger className="w-auto min-w-[240px] text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {weekOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          );
        })()}

        {/* Habit Tracker Grid */}
        <div className="overflow-x-auto">
          {viewMode === 'month' ? (
            /* Month View */
            <table className="w-full min-w-[800px] border-collapse">
              <thead>
                {/* Week Headers */}
                <tr className="border-b border-border">
                  <th className="text-left p-2 sticky left-0 bg-background z-10 min-w-[150px]">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">My Habits</span>
                      {habits.length < MAX_HABITS && (
                        <button
                          onClick={() => setShowAddHabit(true)}
                          className="text-orange-500 hover:text-orange-400 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </th>
                  {Array.from({ length: daysInMonth }).map((_, i) => (
                    <th key={i} className="p-1 text-center">
                      <span className="text-[10px] text-muted-foreground">
                        {getWeekNumber(i) !== getWeekNumber(i - 1) ? `W${getWeekNumber(i)}` : ""}
                      </span>
                    </th>
                  ))}
                  <th className="p-2 text-center text-xs text-muted-foreground">Goal</th>
                  <th className="p-2 text-center text-xs text-muted-foreground">Actual</th>
                  <th className="p-2 text-center text-xs text-muted-foreground">Progress</th>
                </tr>
                {/* Day Numbers */}
                <tr className="border-b border-border">
                  <th className="text-left p-2 sticky left-0 bg-background z-10"></th>
                  {Array.from({ length: daysInMonth }).map((_, i) => (
                    <th key={i} className="p-1 text-center">
                      <span className="text-xs font-medium">{i + 1}</span>
                    </th>
                  ))}
                  <th></th>
                  <th></th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {/* Habit Rows */}
                {habits.map((habit) => {
                  const actualCompleted = habit.completedDays.slice(0, daysInMonth).filter(Boolean).length;
                  const progressPct = daysInMonth > 0 ? Math.round((actualCompleted / daysInMonth) * 100) : 0;
                  
                  return (
                    <tr key={habit.id} className="border-b border-border/50 group">
                      <td className="p-1 md:p-2 sticky left-0 bg-background z-10">
                        <div className="flex items-center gap-1 md:gap-2">
                          <button
                            onClick={() => handleRemoveHabit(habit.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive/80"
                          >
                            <X className="w-3 h-3 md:w-4 md:h-4" />
                          </button>
                          <span className="text-xs md:text-sm font-medium whitespace-nowrap">
                            {habit.name}
                          </span>
                        </div>
                      </td>
                      {Array.from({ length: daysInMonth }).map((_, dayIndex) => {
                        const dayDate = new Date(currentYear, currentMonth, dayIndex + 1);
                        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                        const isFuture = dayDate > todayStart;
                        const isCompleted = isFuture ? false : habit.completedDays[dayIndex];
                        const isToday = 
                          dayIndex + 1 === today.getDate() && 
                          currentMonth === today.getMonth() && 
                          currentYear === today.getFullYear();
                        
                        return (
                          <td key={dayIndex} className="p-0.5 md:p-1 text-center">
                            <button
                              onClick={() => isToday && toggleDay(habit.id, dayIndex)}
                              disabled={!isToday}
                              className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center transition-all touch-action-manipulation ${
                                isCompleted
                                  ? isToday
                                    ? "bg-green-500 text-white"
                                    : "bg-green-500/50 text-white/70"
                                  : isToday
                                  ? "bg-primary/20 border-2 border-primary"
                                  : "bg-muted/50 cursor-not-allowed opacity-50"
                              }`}
                            >
                              {isCompleted && <Check className="w-2.5 h-2.5 md:w-3 md:h-3" />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="p-1 md:p-2 text-center text-xs md:text-sm">{daysInMonth}</td>
                      <td className="p-1 md:p-2 text-center text-xs md:text-sm font-medium">{actualCompleted}</td>
                      <td className="p-1 md:p-2 text-center">
                        <span className={`text-xs md:text-sm font-medium ${
                          progressPct >= 80 ? "text-green-500" : 
                          progressPct >= 50 ? "text-yellow-500" : 
                          "text-red-500"
                        }`}>
                          {progressPct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {/* Add New Habit Row */}
                {showAddHabit && habits.length < MAX_HABITS && (
                  <tr className="border-b border-border/50">
                    <td className="p-2 sticky left-0 bg-background z-10">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setShowAddHabit(false);
                            setNewHabitName("");
                          }}
                          className="text-destructive hover:text-destructive/80"
                          disabled={isSaving}
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <input
                          type="text"
                          placeholder="Habit name..."
                          value={newHabitName}
                          onChange={(e) => setNewHabitName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleAddHabit();
                            if (e.key === "Escape") {
                              setShowAddHabit(false);
                              setNewHabitName("");
                            }
                          }}
                          autoFocus
                          disabled={isSaving}
                          className="text-sm font-medium bg-transparent border-b border-primary focus:outline-none w-[120px]"
                        />
                        <button
                          onClick={handleAddHabit}
                          className="text-green-500 hover:text-green-400"
                          disabled={isSaving}
                        >
                          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                    {Array.from({ length: daysInMonth }).map((_, dayIndex) => (
                      <td key={dayIndex} className="p-1 text-center">
                        <div className="w-6 h-6 rounded bg-muted/50" />
                      </td>
                    ))}
                    <td className="p-2 text-center text-sm text-muted-foreground">30</td>
                    <td className="p-2 text-center text-sm text-muted-foreground">0</td>
                    <td className="p-2 text-center text-sm text-muted-foreground">0%</td>
                  </tr>
                )}

                {/* Empty State */}
                {habits.length === 0 && !showAddHabit && (
                  <tr>
                    <td colSpan={daysInMonth + 4} className="p-8 text-center text-muted-foreground">
                      <p className="mb-2">No habits yet. Start tracking your progress!</p>
                      <AthleticButton onClick={() => setShowAddHabit(true)}>
                        <Plus className="w-4 h-4" />
                        Add Your First Habit
                      </AthleticButton>
                    </td>
                  </tr>
                )}

                {/* Summary Rows */}
                {habits.length > 0 && (
                  <>
                    <tr className="border-t-2 border-border">
                      <td className="p-2 sticky left-0 bg-background z-10">
                        <span className="text-sm font-medium text-muted-foreground">Progress</span>
                      </td>
                      {Array.from({ length: daysInMonth }).map((_, dayIndex) => {
                        const pct = getDailyProgress(dayIndex);
                        return (
                          <td key={dayIndex} className="p-1 text-center">
                            <span className={`text-[10px] font-medium ${
                              pct >= 80 ? "text-green-500" : 
                              pct >= 50 ? "text-yellow-500" : 
                              pct > 0 ? "text-red-500" : 
                              "text-muted-foreground"
                            }`}>
                              {pct}%
                            </span>
                          </td>
                        );
                      })}
                      <td colSpan={3}></td>
                    </tr>
                    <tr>
                      <td className="p-2 sticky left-0 bg-background z-10">
                        <span className="text-sm font-medium text-green-500">Done</span>
                      </td>
                      {Array.from({ length: daysInMonth }).map((_, dayIndex) => (
                        <td key={dayIndex} className="p-1 text-center">
                          <span className="text-[10px] text-green-500">{getDailyDone(dayIndex)}</span>
                        </td>
                      ))}
                      <td colSpan={3}></td>
                    </tr>
                    <tr>
                      <td className="p-2 sticky left-0 bg-background z-10">
                        <span className="text-sm font-medium text-red-500">Not Done</span>
                      </td>
                      {Array.from({ length: daysInMonth }).map((_, dayIndex) => (
                        <td key={dayIndex} className="p-1 text-center">
                          <span className="text-[10px] text-red-500">
                            {totalHabits - getDailyDone(dayIndex)}
                          </span>
                        </td>
                      ))}
                      <td colSpan={3}></td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          ) : (
            /* Week View */
            <table className="w-full border-collapse">
              <thead>
                {/* Day Names */}
                <tr className="border-b border-border">
                  <th className="text-left p-2 sticky left-0 bg-background z-10 min-w-[150px]">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">My Habits</span>
                      {habits.length < MAX_HABITS && (
                        <button
                          onClick={() => setShowAddHabit(true)}
                          className="text-orange-500 hover:text-orange-400 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </th>
                  {weekDays.map((date, i) => (
                    <th key={i} className="p-2 text-center min-w-[60px]">
                      <span className="text-xs text-muted-foreground">
                        {getDayName(date)}
                      </span>
                    </th>
                  ))}
                  <th className="p-2 text-center text-xs text-muted-foreground">Done</th>
                  <th className="p-2 text-center text-xs text-muted-foreground">Goal</th>
                </tr>
                {/* Day Dates */}
                <tr className="border-b border-border">
                  <th className="text-left p-2 sticky left-0 bg-background z-10"></th>
                  {weekDays.map((date, i) => {
                    const isToday = 
                      date.getDate() === today.getDate() && 
                      date.getMonth() === today.getMonth() && 
                      date.getFullYear() === today.getFullYear();
                    const isInCurrentMonth = date.getMonth() === currentMonth && date.getFullYear() === currentYear;
                    
                    return (
                      <th key={i} className="p-2 text-center">
                        <span className={`text-sm font-medium ${
                          isToday ? "text-primary" : 
                          !isInCurrentMonth ? "text-muted-foreground/50" : ""
                        }`}>
                          {date.getDate()}
                        </span>
                      </th>
                    );
                  })}
                  <th></th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {/* Habit Rows */}
                {habits.map((habit) => {
                  // Count completions for the week using cross-month aware function
                  const weekCompleted = weekDays.reduce((acc, date) => {
                    if (isFutureDate(date)) return acc;
                    if (getCompletionStatus(habit.id, date)) {
                      return acc + 1;
                    }
                    return acc;
                  }, 0);
                  
                  return (
                    <tr key={habit.id} className="border-b border-border/50 group">
                      <td className="p-1 md:p-2 sticky left-0 bg-background z-10">
                        <div className="flex items-center gap-1 md:gap-2">
                          <button
                            onClick={() => handleRemoveHabit(habit.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive/80"
                          >
                            <X className="w-3 h-3 md:w-4 md:h-4" />
                          </button>
                          <span className="text-xs md:text-sm font-medium whitespace-nowrap">
                            {habit.name}
                          </span>
                        </div>
                      </td>
                      {weekDays.map((date, i) => {
                        const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
                        const isFuture = date > todayEnd;
                        const isCompleted = isFuture ? false : getCompletionStatus(habit.id, date);
                        const isToday = 
                          date.getDate() === today.getDate() && 
                          date.getMonth() === today.getMonth() && 
                          date.getFullYear() === today.getFullYear();
                        
                        return (
                          <td key={i} className="p-1 md:p-2 text-center">
                            <button
                              onClick={() => isToday && handleToggleDay(habit.id, date)}
                              disabled={!isToday}
                              className={`w-6 h-6 md:w-8 md:h-8 rounded-lg flex items-center justify-center transition-all touch-action-manipulation mx-auto ${
                                isCompleted
                                  ? isToday
                                    ? "bg-green-500 text-white"
                                    : "bg-green-500/50 text-white/70"
                                  : isToday
                                  ? "bg-primary/20 border-2 border-primary"
                                  : "bg-muted/50 cursor-not-allowed opacity-50"
                              }`}
                            >
                              {isCompleted && <Check className="w-3 h-3 md:w-4 md:h-4" />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="p-1 md:p-2 text-center text-xs md:text-sm font-medium">{weekCompleted}</td>
                      <td className="p-1 md:p-2 text-center text-xs md:text-sm text-muted-foreground">7</td>
                    </tr>
                  );
                })}

                {/* Add New Habit Row (Week View) */}
                {showAddHabit && habits.length < MAX_HABITS && (
                  <tr className="border-b border-border/50">
                    <td className="p-2 sticky left-0 bg-background z-10">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setShowAddHabit(false);
                            setNewHabitName("");
                          }}
                          className="text-destructive hover:text-destructive/80"
                          disabled={isSaving}
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <input
                          type="text"
                          placeholder="Habit name..."
                          value={newHabitName}
                          onChange={(e) => setNewHabitName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleAddHabit();
                            if (e.key === "Escape") {
                              setShowAddHabit(false);
                              setNewHabitName("");
                            }
                          }}
                          autoFocus
                          disabled={isSaving}
                          className="text-sm font-medium bg-transparent border-b border-primary focus:outline-none w-[120px]"
                        />
                        <button
                          onClick={handleAddHabit}
                          className="text-green-500 hover:text-green-400"
                          disabled={isSaving}
                        >
                          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                    {weekDays.map((_, i) => (
                      <td key={i} className="p-1 md:p-2 text-center">
                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg bg-muted/50 mx-auto" />
                      </td>
                    ))}
                    <td className="p-2 text-center text-sm text-muted-foreground">0</td>
                    <td className="p-2 text-center text-sm text-muted-foreground">7</td>
                  </tr>
                )}

                {/* Empty State */}
                {habits.length === 0 && !showAddHabit && (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-muted-foreground">
                      <p className="mb-2">No habits yet. Start tracking your progress!</p>
                      <AthleticButton onClick={() => setShowAddHabit(true)}>
                        <Plus className="w-4 h-4" />
                        Add Your First Habit
                      </AthleticButton>
                    </td>
                  </tr>
                )}

                {/* Summary Rows */}
                {habits.length > 0 && (
                  <>
                    <tr className="border-t-2 border-border">
                      <td className="p-1 md:p-2 sticky left-0 bg-background z-10">
                        <span className="text-xs md:text-sm font-medium text-muted-foreground">Progress</span>
                      </td>
                      {weekDays.map((date, i) => {
                        const pct = getWeekDayProgress(date);
                        return (
                          <td key={i} className="p-2 text-center">
                            <span className={`text-xs font-medium ${
                              pct >= 80 ? "text-green-500" : 
                              pct >= 50 ? "text-yellow-500" : 
                              pct > 0 ? "text-red-500" : 
                              "text-muted-foreground"
                            }`}>
                              {pct}%
                            </span>
                          </td>
                        );
                      })}
                      <td colSpan={2}></td>
                    </tr>
                    <tr>
                      <td className="p-1 md:p-2 sticky left-0 bg-background z-10">
                        <span className="text-xs md:text-sm font-medium text-green-500">Done</span>
                      </td>
                      {weekDays.map((date, i) => {
                        return (
                          <td key={i} className="p-2 text-center">
                            <span className="text-xs text-green-500">
                              {getWeekDayDone(date)}
                            </span>
                          </td>
                        );
                      })}
                      <td colSpan={2}></td>
                    </tr>
                    <tr>
                      <td className="p-1 md:p-2 sticky left-0 bg-background z-10">
                        <span className="text-xs md:text-sm font-medium text-red-500">Not Done</span>
                      </td>
                      {weekDays.map((date, i) => {
                        return (
                          <td key={i} className="p-2 text-center">
                            <span className="text-xs text-red-500">
                              {isFutureDate(date) ? 0 : totalHabits - getWeekDayDone(date)}
                            </span>
                          </td>
                        );
                      })}
                      <td colSpan={2}></td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}