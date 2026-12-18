import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/ui/GlassCard';
import { Headline } from '@/components/ui/Headline';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDailyEntry } from '@/hooks/useDailyEntry';
import { useWeeklyGoals } from '@/hooks/useWeeklyGoals';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Clock,
  CheckCircle2,
  ListTodo,
  StickyNote,
  Heart,
  Loader2
} from 'lucide-react';
import { format, addDays, subDays, startOfWeek } from 'date-fns';

export default function DailyTargetsPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newTask, setNewTask] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newGratitude, setNewGratitude] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState<string>('');

  // Fetch weekly goals for the current week
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 });
  const { goals: weeklyGoals } = useWeeklyGoals(weekStart);

  const {
    entry,
    isLoading,
    isSaving,
    addTask,
    toggleTask,
    deleteTask,
    addNote,
    deleteNote,
    addGratitude,
    deleteGratitude,
    completedTasksCount,
    totalTasksCount,
    completionPercent,
  } = useDailyEntry(selectedDate);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    await addTask(newTask);
    setNewTask('');
  };

  // Filter out weekly goals already added as tasks today
  const availableGoals = weeklyGoals.filter(goal => 
    !entry?.tasks.some(task => task.content === goal.content)
  );

  // Handle selecting a weekly goal from dropdown
  const handleSelectGoal = async (goalId: string) => {
    const goal = weeklyGoals.find(g => g.id === goalId);
    if (goal) {
      await addTask(goal.content);
      setSelectedGoalId('');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    await addNote(newNote);
    setNewNote('');
  };

  const handleAddGratitude = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGratitude.trim()) return;
    await addGratitude(newGratitude);
    setNewGratitude('');
  };

  const navigateDay = (direction: 'prev' | 'next') => {
    setSelectedDate(prev => 
      direction === 'prev' ? subDays(prev, 1) : addDays(prev, 1)
    );
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Link 
          to="/portal/targets" 
          className="p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <Headline as="h1" size="xl">Daily</Headline>
          <p className="text-muted-foreground">Small projects you can complete in a single session</p>
        </div>
      </div>

      {/* Date Navigation */}
      <GlassCard padding="md" className="bg-primary/5">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigateDay('prev')}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          
          <div className="text-center">
            <p className="text-lg font-semibold">
              {format(selectedDate, 'EEEE')}
            </p>
            <p className="text-sm text-muted-foreground">
              {format(selectedDate, 'MMMM d, yyyy')}
              {isToday && <span className="ml-2 text-primary font-medium">(Today)</span>}
            </p>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigateDay('next')}
            disabled={isToday}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </GlassCard>

      {/* Progress Overview */}
      <GlassCard padding="lg" className="bg-gradient-to-br from-primary/5 to-primary/10">
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-muted/30"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${completionPercent * 2.51} 251`}
                strokeLinecap="round"
                className={completionPercent === 100 ? "text-green-500" : completionPercent >= 60 ? "text-yellow-500" : "text-primary"}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold">{completionPercent}%</span>
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-primary" />
              <span className="font-semibold">Focus Progress</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Completed: {completedTasksCount}</span>
              </div>
              <div className="flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-orange-500" />
                <span>Remaining: {totalTasksCount - completedTasksCount}</span>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6">
          {/* Tasks Section */}
          <GlassCard padding="lg">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <ListTodo className="w-4 h-4 text-primary" />
              </div>
              <Headline as="h2" size="sm">Focus Projects</Headline>
            </div>

            {/* Dropdown for weekly goals */}
            <div className="mb-4">
              <Select value={selectedGoalId} onValueChange={handleSelectGoal} disabled={isSaving}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select from weekly goals..." />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {availableGoals.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground text-center">
                      No weekly goals available
                    </div>
                  ) : (
                    availableGoals.map(goal => (
                      <SelectItem key={goal.id} value={goal.id}>
                        {goal.content}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Separator */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or add custom</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Custom input */}
            <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
              <Input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add custom focus project..."
                className="flex-1"
                disabled={isSaving}
              />
              <Button type="submit" size="icon" disabled={isSaving || !newTask.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </form>

            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {entry?.tasks.length === 0 && (
                <p className="text-muted-foreground text-sm text-center py-4">
                  No focus projects yet. Add your first project above!
                </p>
              )}
              {entry?.tasks.map((task, index) => (
                <div 
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
                >
                  <span className="text-xs text-muted-foreground w-5">{index + 1}.</span>
                  <Checkbox
                    checked={task.is_completed}
                    onCheckedChange={() => toggleTask(task.id)}
                  />
                  <span className={`flex-1 ${task.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                    {task.content}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Task Summary */}
            {totalTasksCount > 0 && (
              <div className="mt-4 pt-4 border-t border-border flex gap-4 text-sm">
                <span className="text-green-500">Completed: {completedTasksCount}</span>
                <span className="text-orange-500">Not Completed: {totalTasksCount - completedTasksCount}</span>
              </div>
            )}
          </GlassCard>

          {/* Notes Section */}
          <GlassCard padding="lg">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-blue-500/10 rounded-full flex items-center justify-center">
                <StickyNote className="w-4 h-4 text-blue-500" />
              </div>
              <Headline as="h2" size="sm">Notes</Headline>
              <span className="text-xs text-muted-foreground ml-2">What can be improved?</span>
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2 mb-4">
              <Input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note..."
                className="flex-1"
                disabled={isSaving}
              />
              <Button type="submit" size="icon" disabled={isSaving || !newNote.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </form>

            <div className="space-y-2">
              {entry?.notes.length === 0 && (
                <p className="text-muted-foreground text-sm text-center py-4">
                  No notes yet. Reflect on what can be improved!
                </p>
              )}
              {entry?.notes.map((note, index) => (
                <div 
                  key={note.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
                >
                  <span className="text-xs text-muted-foreground w-5 pt-0.5">{index + 1}.</span>
                  <span className="flex-1">{note.content}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                    onClick={() => deleteNote(note.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Gratitude Section */}
          <GlassCard padding="lg">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-pink-500/10 rounded-full flex items-center justify-center">
                <Heart className="w-4 h-4 text-pink-500" />
              </div>
              <Headline as="h2" size="sm">Gratitude</Headline>
              <span className="text-xs text-muted-foreground ml-2">What are you thankful for?</span>
            </div>

            <form onSubmit={handleAddGratitude} className="flex gap-2 mb-4">
              <Input
                value={newGratitude}
                onChange={(e) => setNewGratitude(e.target.value)}
                placeholder="I'm grateful for..."
                className="flex-1"
                disabled={isSaving}
              />
              <Button type="submit" size="icon" disabled={isSaving || !newGratitude.trim()}>
                <Plus className="w-4 h-4" />
              </Button>
            </form>

            <div className="space-y-2">
              {entry?.gratitude.length === 0 && (
                <p className="text-muted-foreground text-sm text-center py-4">
                  No gratitude entries yet. What are you thankful for today?
                </p>
              )}
              {entry?.gratitude.map((item, index) => (
                <div 
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
                >
                  <span className="text-xs text-muted-foreground w-5 pt-0.5">{index + 1}.</span>
                  <span className="flex-1">{item.content}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                    onClick={() => deleteGratitude(item.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
