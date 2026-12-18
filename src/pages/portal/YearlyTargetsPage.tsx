import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/ui/GlassCard';
import { Headline } from '@/components/ui/Headline';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useVisionGoals } from '@/hooks/useVisionGoals';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Star,
  Target,
  Sparkles,
  Loader2,
  Image as ImageIcon
} from 'lucide-react';

export default function YearlyTargetsPage() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [newGoal, setNewGoal] = useState('');

  const {
    goals,
    isLoading,
    isSaving,
    addGoal,
    toggleGoal,
    deleteGoal,
    completedCount,
    totalCount,
    completionPercent,
  } = useVisionGoals(selectedYear);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    if (goals.length >= 25) {
      return; // Max 25 goals
    }
    await addGoal(newGoal);
    setNewGoal('');
  };

  const navigateYear = (direction: 'prev' | 'next') => {
    setSelectedYear(prev => direction === 'prev' ? prev - 1 : prev + 1);
  };

  const isCurrentYear = selectedYear === currentYear;
  const goalsRemaining = 25 - goals.length;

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
          <Headline as="h1" size="xl">Yearly</Headline>
          <p className="text-muted-foreground">Long-term aspirational goals that guide your direction</p>
        </div>
      </div>

      {/* Year Navigation */}
      <GlassCard padding="md" className="bg-primary/5">
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigateYear('prev')}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          
          <div className="text-center">
            <p className="text-2xl font-bold flex items-center gap-2 justify-center">
              <Star className="w-6 h-6 text-yellow-500" />
              {selectedYear}
              <Star className="w-6 h-6 text-yellow-500" />
            </p>
            {isCurrentYear && (
              <p className="text-sm text-primary font-medium">Current Year</p>
            )}
          </div>
          
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigateYear('next')}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </GlassCard>

      {/* Progress Overview */}
      <GlassCard padding="lg" className="bg-gradient-to-br from-yellow-500/5 to-orange-500/10">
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
                className={completionPercent === 100 ? "text-green-500" : completionPercent >= 60 ? "text-yellow-500" : "text-orange-500"}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold">{completionPercent}%</span>
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-yellow-500" />
              <span className="font-semibold">Vision Progress</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-green-500" />
                <span>Achieved: {completedCount}</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-orange-500" />
                <span>In Progress: {totalCount - completedCount}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {totalCount}/25 goals set • {goalsRemaining} slots remaining
            </p>
          </div>
        </div>
      </GlassCard>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Add Goal Form */}
          <GlassCard padding="lg">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-yellow-500/10 rounded-full flex items-center justify-center">
                <Plus className="w-4 h-4 text-yellow-500" />
              </div>
              <Headline as="h2" size="sm">Add Vision Goal</Headline>
              {goals.length >= 20 && goals.length < 25 && (
                <span className="text-xs text-yellow-500 ml-2">
                  ({goalsRemaining} more to reach 25)
                </span>
              )}
            </div>

            <form onSubmit={handleAddGoal} className="flex gap-2">
              <Input
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="What long-term vision do you want to achieve?"
                className="flex-1"
                disabled={isSaving || goals.length >= 25}
              />
              <Button 
                type="submit" 
                disabled={isSaving || !newGoal.trim() || goals.length >= 25}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </form>
            {goals.length >= 25 && (
              <p className="text-sm text-muted-foreground mt-2">
                Maximum 25 goals reached. Remove some to add new ones.
              </p>
            )}
          </GlassCard>

          {/* Vision Goals Grid */}
          <GlassCard padding="lg">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-orange-500/10 rounded-full flex items-center justify-center">
                <Target className="w-4 h-4 text-orange-500" />
              </div>
              <Headline as="h2" size="sm">My {selectedYear} Vision</Headline>
            </div>

            {goals.length === 0 ? (
              <div className="text-center py-12">
                <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No vision goals yet. Start adding your dreams and aspirations!
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Aim for 20-25 goals to create a complete vision board.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {goals.map((goal, index) => (
                  <div 
                    key={goal.id}
                    className={`
                      flex items-start gap-3 p-4 rounded-xl border-2 transition-all group
                      ${goal.is_completed 
                        ? 'bg-green-500/10 border-green-500/30' 
                        : 'bg-muted/30 border-transparent hover:border-primary/20'
                      }
                    `}
                  >
                    <span className="text-sm font-bold text-muted-foreground w-6 pt-0.5">
                      {index + 1}.
                    </span>
                    <Checkbox
                      checked={goal.is_completed}
                      onCheckedChange={() => toggleGoal(goal.id)}
                      className="mt-0.5"
                    />
                    <span className={`flex-1 text-sm ${goal.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                      {goal.content}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 shrink-0"
                      onClick={() => deleteGoal(goal.id)}
                    >
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Pinterest Integration Placeholder */}
          <GlassCard padding="lg" className="bg-gradient-to-br from-pink-500/5 to-red-500/10 border-dashed border-2 border-muted">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-pink-500/10 rounded-full flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-pink-500" />
              </div>
              <div>
                <Headline as="h2" size="sm">Visual Inspiration</Headline>
                <p className="text-xs text-muted-foreground">Coming soon: Pinterest board integration</p>
              </div>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
              {[...Array(10)].map((_, i) => (
                <div 
                  key={i} 
                  className="aspect-square bg-muted/50 rounded-lg flex items-center justify-center"
                >
                  <ImageIcon className="w-6 h-6 text-muted-foreground/50" />
                </div>
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Pinterest integration will display your vision board images here
            </p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
