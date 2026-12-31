import { useState } from "react";
import { format, addWeeks, subWeeks, isToday, isBefore, startOfDay, isSameWeek } from "date-fns";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle2,
  FileText,
  Heart,
  ListTodo,
  Target,
  Plus,
  X,
  GripVertical
} from "lucide-react";
import { useWeeklyEntries, DayEntry } from "@/hooks/useWeeklyEntries";
import { useWeeklyGoals, WeeklyGoal } from "@/hooks/useWeeklyGoals";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Link } from "react-router-dom";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface SortableGoalItemProps {
  goal: WeeklyGoal;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function SortableGoalItem({ goal, onToggle, onDelete }: SortableGoalItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: goal.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group ${
        isDragging ? 'opacity-50 shadow-lg z-10' : ''
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 -m-1 touch-none"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </button>
      <Checkbox
        checked={goal.is_completed}
        onCheckedChange={() => onToggle(goal.id)}
        className="h-5 w-5"
      />
      <span
        className={`flex-1 ${
          goal.is_completed ? "line-through text-muted-foreground" : ""
        }`}
      >
        {goal.content}
      </span>
      <button
        onClick={() => onDelete(goal.id)}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/20 text-destructive transition-all"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function WeeklyTargetsPage() {
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const { entries, isLoading, weekStart } = useWeeklyEntries(currentWeekStart);
  const { 
    goals: weeklyGoals, 
    isLoading: goalsLoading, 
    addGoal, 
    toggleGoal, 
    deleteGoal,
    reorderGoals,
    completedCount: weeklyGoalsCompleted,
    canAddMore,
    maxGoals 
  } = useWeeklyGoals(weekStart);
  const [openDays, setOpenDays] = useState<Set<string>>(new Set());
  const [newGoalInput, setNewGoalInput] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Determine if viewing current week and filter past days
  const today = new Date();
  const isCurrentWeek = isSameWeek(weekStart, today, { weekStartsOn: 0 });
  const visibleEntries = isCurrentWeek
    ? entries.filter(day => !isBefore(startOfDay(day.date), startOfDay(today)))
    : entries;

  const goToPreviousWeek = () => setCurrentWeekStart(subWeeks(currentWeekStart, 1));
  const goToNextWeek = () => setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  const goToThisWeek = () => setCurrentWeekStart(new Date());

  const toggleDay = (dateString: string) => {
    setOpenDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dateString)) {
        newSet.delete(dateString);
      } else {
        newSet.add(dateString);
      }
      return newSet;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderGoals(active.id as string, over.id as string);
    }
  };

  // Calculate weekly totals
  const weeklyStats = entries.reduce(
    (acc, day) => ({
      totalTasks: acc.totalTasks + day.totalTasksCount,
      completedTasks: acc.completedTasks + day.completedTasksCount,
      totalNotes: acc.totalNotes + day.notes.length,
      totalGratitude: acc.totalGratitude + day.gratitude.length,
    }),
    { totalTasks: 0, completedTasks: 0, totalNotes: 0, totalGratitude: 0 }
  );

  const weeklyCompletionPercent = weeklyStats.totalTasks > 0
    ? Math.round((weeklyStats.completedTasks / weeklyStats.totalTasks) * 100)
    : 0;

  const getProgressColor = (percent: number) => {
    if (percent === 100) return "text-green-500";
    if (percent >= 60) return "text-yellow-500";
    return "text-primary";
  };

  const handleAddGoal = async () => {
    if (!newGoalInput.trim() || !canAddMore) return;
    await addGoal(newGoalInput.trim());
    setNewGoalInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddGoal();
    }
  };

  if (isLoading || goalsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with Week Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            to="/portal/targets" 
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <Headline as="h1" size="xl">Weekly</Headline>
            <p className="text-muted-foreground">
              Medium-sized projects requiring multiple days • {format(weekStart, "MMM d")} - {format(addWeeks(weekStart, 1), "MMM d, yyyy")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={goToPreviousWeek}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToThisWeek}
            className="px-3 py-1 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            This Week
          </button>
          <button
            onClick={goToNextWeek}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Weekly Summary */}
      <GlassCard padding="lg">
        <div className="flex items-center justify-between">
          <div>
            <Headline as="h2" size="md">Weekly Progress</Headline>
            <p className="text-muted-foreground text-sm mt-1">
              {weeklyStats.completedTasks} of {weeklyStats.totalTasks} focus items completed this week
            </p>
          </div>
          <div className="relative w-20 h-20">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                className="text-muted/30"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                stroke="currentColor"
                strokeWidth="6"
                fill="none"
                strokeDasharray={`${weeklyCompletionPercent * 2.01} 201`}
                strokeLinecap="round"
                className={getProgressColor(weeklyCompletionPercent)}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold">{weeklyCompletionPercent}%</span>
            </div>
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-primary">
              <ListTodo className="w-4 h-4" />
              <span className="font-semibold">{weeklyStats.totalTasks}</span>
            </div>
            <p className="text-xs text-muted-foreground">Tasks</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-blue-500">
              <FileText className="w-4 h-4" />
              <span className="font-semibold">{weeklyStats.totalNotes}</span>
            </div>
            <p className="text-xs text-muted-foreground">Notes</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-pink-500">
              <Heart className="w-4 h-4" />
              <span className="font-semibold">{weeklyStats.totalGratitude}</span>
            </div>
            <p className="text-xs text-muted-foreground">Gratitude</p>
          </div>
        </div>
      </GlassCard>

      {/* Weekly Goals Section */}
      <GlassCard padding="lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            <Headline as="h2" size="md">Weekly Projects</Headline>
          </div>
          <span className="text-sm text-muted-foreground">
            {weeklyGoalsCompleted}/{weeklyGoals.length} completed
          </span>
        </div>

        {/* Goal Input */}
        {canAddMore && (
          <div className="flex items-center gap-2 mb-4">
            <Input
              placeholder="Add a weekly project..."
              value={newGoalInput}
              onChange={(e) => setNewGoalInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <button
              onClick={handleAddGoal}
              disabled={!newGoalInput.trim()}
              className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Goals List */}
        {weeklyGoals.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">
            No weekly projects set. Add up to {maxGoals} projects for this week.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={weeklyGoals.map(g => g.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {weeklyGoals.map((goal) => (
                  <SortableGoalItem
                    key={goal.id}
                    goal={goal}
                    onToggle={toggleGoal}
                    onDelete={deleteGoal}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {!canAddMore && (
          <p className="text-center text-xs text-muted-foreground mt-3">
            Maximum of {maxGoals} weekly goals reached
          </p>
        )}
      </GlassCard>

      {/* Days of the Week */}
      <div className="space-y-2">
        {visibleEntries.map((day) => (
          <DayCard
            key={day.dateString}
            day={day}
            dayName={DAY_NAMES[day.date.getDay()]}
            isOpen={openDays.has(day.dateString)}
            onToggle={() => toggleDay(day.dateString)}
            getProgressColor={getProgressColor}
          />
        ))}
      </div>
    </div>
  );
}

interface DayCardProps {
  day: DayEntry;
  dayName: string;
  isOpen: boolean;
  onToggle: () => void;
  getProgressColor: (percent: number) => string;
}

function DayCard({ day, dayName, isOpen, onToggle, getProgressColor }: DayCardProps) {
  const isCurrentDay = isToday(day.date);
  const hasContent = day.tasks.length > 0 || day.notes.length > 0 || day.gratitude.length > 0;

  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <GlassCard 
        padding="none" 
        className={`overflow-hidden ${isCurrentDay ? "ring-2 ring-primary" : ""}`}
      >
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer">
            {/* Day Info */}
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center ${
                isCurrentDay ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}>
                <span className="text-xs font-medium">{dayName}</span>
                <span className="text-lg font-bold">{format(day.date, "d")}</span>
              </div>
              <div className="text-left">
                <p className="font-medium">
                  {format(day.date, "EEEE")}
                  {isCurrentDay && <span className="ml-2 text-xs text-primary">(Today)</span>}
                </p>
                <p className="text-sm text-muted-foreground">
                  {day.totalTasksCount > 0 
                    ? `${day.completedTasksCount}/${day.totalTasksCount} tasks`
                    : "No tasks"}
                  {day.notes.length > 0 && ` • ${day.notes.length} notes`}
                  {day.gratitude.length > 0 && ` • ${day.gratitude.length} gratitude`}
                </p>
              </div>
            </div>

            {/* Right Side - Progress & Expand */}
            <div className="flex items-center gap-3">
              {day.totalTasksCount > 0 && (
                <div className="flex items-center gap-2">
                  {day.completionPercent === 100 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  ) : (
                    <div className="relative w-10 h-10">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="20"
                          cy="20"
                          r="16"
                          stroke="currentColor"
                          strokeWidth="3"
                          fill="none"
                          className="text-muted/30"
                        />
                        <circle
                          cx="20"
                          cy="20"
                          r="16"
                          stroke="currentColor"
                          strokeWidth="3"
                          fill="none"
                          strokeDasharray={`${day.completionPercent} 100`}
                          strokeLinecap="round"
                          className={getProgressColor(day.completionPercent)}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-bold">{day.completionPercent}%</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {isOpen ? (
                <ChevronUp className="w-5 h-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t border-border p-4 space-y-4 bg-muted/20">
            {!hasContent ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm">No entries for this day</p>
                {isCurrentDay && (
                  <Link 
                    to="/portal/targets/daily" 
                    className="text-primary text-sm font-medium hover:underline mt-2 inline-block"
                  >
                    Add entries for today →
                  </Link>
                )}
              </div>
            ) : (
              <>
                {/* Tasks Section */}
                {day.tasks.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <ListTodo className="w-4 h-4" />
                      Tasks
                    </h4>
                    <div className="space-y-2">
                      {day.tasks.map(task => (
                        <div key={task.id} className="flex items-center gap-3 text-sm">
                          <Checkbox
                            checked={task.is_completed}
                            disabled
                            className="h-4 w-4"
                          />
                          <span className={task.is_completed ? "line-through text-muted-foreground" : ""}>
                            {task.content}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes Section */}
                {day.notes.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4" />
                      Notes
                    </h4>
                    <div className="space-y-1">
                      {day.notes.map(note => (
                        <p key={note.id} className="text-sm pl-6">• {note.content}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gratitude Section */}
                {day.gratitude.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <Heart className="w-4 h-4" />
                      Gratitude
                    </h4>
                    <div className="space-y-1">
                      {day.gratitude.map(g => (
                        <p key={g.id} className="text-sm pl-6">• {g.content}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Link to edit */}
                <div className="pt-2">
                  <Link 
                    to={`/portal/targets/daily?date=${day.dateString}`}
                    className="text-primary text-sm font-medium hover:underline"
                  >
                    View/Edit this day →
                  </Link>
                </div>
              </>
            )}
          </div>
        </CollapsibleContent>
      </GlassCard>
    </Collapsible>
  );
}
