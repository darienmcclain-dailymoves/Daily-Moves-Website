import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, CalendarDays, Check, Trash2, ChevronDown, ChevronRight, Pause, Play, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useInitiatives, Initiative, Milestone } from "@/hooks/useInitiatives";
import { cn } from "@/lib/utils";

function InitiativeCard({ 
  initiative, 
  onUpdate, 
  onDelete, 
  onAddMilestone, 
  onToggleMilestone, 
  onDeleteMilestone 
}: { 
  initiative: Initiative;
  onUpdate: (id: string, updates: Partial<Initiative>) => void;
  onDelete: (id: string) => void;
  onAddMilestone: (initiativeId: string, title: string, phase: number) => void;
  onToggleMilestone: (milestoneId: string, isCompleted: boolean) => void;
  onDeleteMilestone: (milestoneId: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [selectedPhase, setSelectedPhase] = useState(initiative.current_phase);

  const phaseMilestones = initiative.milestones.filter(m => m.phase === selectedPhase);
  const completedInPhase = phaseMilestones.filter(m => m.is_completed).length;
  const phaseProgress = phaseMilestones.length > 0 
    ? Math.round((completedInPhase / phaseMilestones.length) * 100) 
    : 0;

  const totalCompleted = initiative.milestones.filter(m => m.is_completed).length;
  const totalProgress = initiative.milestones.length > 0
    ? Math.round((totalCompleted / initiative.milestones.length) * 100)
    : 0;

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    onAddMilestone(initiative.id, newMilestoneTitle.trim(), selectedPhase);
    setNewMilestoneTitle("");
  };

  const canAdvancePhase = selectedPhase < initiative.total_phases && 
    phaseMilestones.length > 0 && 
    phaseMilestones.every(m => m.is_completed);

  return (
    <GlassCard padding="lg" className="space-y-4">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <div className="flex items-start justify-between gap-3">
          <CollapsibleTrigger className="flex items-start gap-3 flex-1 text-left">
            {isExpanded ? (
              <ChevronDown className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
            ) : (
              <ChevronRight className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg">{initiative.title}</h3>
              {initiative.description && (
                <p className="text-sm text-muted-foreground mt-1">{initiative.description}</p>
              )}
            </div>
          </CollapsibleTrigger>
          
          <div className="flex items-center gap-2 shrink-0">
            <span className={cn(
              "text-xs px-2 py-1 rounded-full",
              initiative.status === 'active' && "bg-green-500/20 text-green-500",
              initiative.status === 'paused' && "bg-yellow-500/20 text-yellow-500",
              initiative.status === 'completed' && "bg-primary/20 text-primary"
            )}>
              {initiative.status}
            </span>
            
            {initiative.status === 'active' && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onUpdate(initiative.id, { status: 'paused' })}
              >
                <Pause className="w-4 h-4" />
              </Button>
            )}
            
            {initiative.status === 'paused' && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onUpdate(initiative.id, { status: 'active' })}
              >
                <Play className="w-4 h-4" />
              </Button>
            )}
            
            {initiative.status !== 'completed' && totalProgress === 100 && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-green-500"
                onClick={() => onUpdate(initiative.id, { status: 'completed' })}
              >
                <CheckCircle2 className="w-4 h-4" />
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={() => onDelete(initiative.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Progress overview */}
        <div className="flex items-center gap-4 mt-3">
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="text-green-500">{totalProgress}%</span>
            </div>
            <Progress value={totalProgress} className="h-2" />
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Milestones</p>
            <p className="font-medium">{totalCompleted}/{initiative.milestones.length}</p>
          </div>
        </div>

        <CollapsibleContent className="space-y-4 pt-4">
          {/* Phase selector */}
          {initiative.total_phases > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {Array.from({ length: initiative.total_phases }, (_, i) => i + 1).map((phase) => {
                const phaseMs = initiative.milestones.filter(m => m.phase === phase);
                const phaseComplete = phaseMs.length > 0 && phaseMs.every(m => m.is_completed);
                
                return (
                  <button
                    key={phase}
                    onClick={() => setSelectedPhase(phase)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors shrink-0",
                      selectedPhase === phase
                        ? "bg-green-500/20 text-green-500 border border-green-500/30"
                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50",
                      phase === initiative.current_phase && selectedPhase !== phase && "ring-1 ring-primary/50"
                    )}
                  >
                    {phaseComplete && <Check className="w-3 h-3" />}
                    Phase {phase}
                  </button>
                );
              })}
            </div>
          )}

          {/* Phase milestones */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-muted-foreground">
                Phase {selectedPhase} Milestones
              </h4>
              {phaseProgress > 0 && (
                <span className="text-xs text-green-500">{phaseProgress}% complete</span>
              )}
            </div>

            {phaseMilestones.length === 0 ? (
              <p className="text-sm text-muted-foreground/60 py-2">No milestones in this phase yet</p>
            ) : (
              <div className="space-y-2">
                {phaseMilestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg transition-colors",
                      milestone.is_completed ? "bg-green-500/10" : "bg-muted/20"
                    )}
                  >
                    <Checkbox
                      checked={milestone.is_completed}
                      onCheckedChange={(checked) => onToggleMilestone(milestone.id, !!checked)}
                      className="border-green-500 data-[state=checked]:bg-green-500"
                    />
                    <span className={cn(
                      "flex-1 text-sm",
                      milestone.is_completed && "line-through text-muted-foreground"
                    )}>
                      {milestone.title}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-50 hover:opacity-100"
                      onClick={() => onDeleteMilestone(milestone.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Add milestone form */}
            <div className="flex gap-2 mt-3">
              <Input
                placeholder="Add a milestone..."
                value={newMilestoneTitle}
                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddMilestone()}
                className="flex-1 bg-background/50"
              />
              <Button 
                size="icon" 
                onClick={handleAddMilestone}
                disabled={!newMilestoneTitle.trim()}
                className="bg-green-500 hover:bg-green-600"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Advance phase button */}
          {canAdvancePhase && selectedPhase === initiative.current_phase && (
            <Button
              variant="outline"
              className="w-full border-green-500/30 text-green-500 hover:bg-green-500/10"
              onClick={() => {
                onUpdate(initiative.id, { current_phase: initiative.current_phase + 1 });
                setSelectedPhase(initiative.current_phase + 1);
              }}
            >
              Advance to Phase {initiative.current_phase + 1}
            </Button>
          )}
        </CollapsibleContent>
      </Collapsible>
    </GlassCard>
  );
}

export default function InitiativeTargetsPage() {
  const { 
    initiatives, 
    isLoading, 
    activeCount, 
    completedCount, 
    overallProgress,
    addInitiative, 
    updateInitiative, 
    deleteInitiative,
    addMilestone,
    toggleMilestone,
    deleteMilestone
  } = useInitiatives();

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPhases, setNewPhases] = useState(1);
  const [showCompleted, setShowCompleted] = useState(false);

  const activeInitiatives = initiatives.filter(i => i.status === 'active' || i.status === 'paused');
  const completedInitiatives = initiatives.filter(i => i.status === 'completed');

  const handleSubmit = async () => {
    if (!newTitle.trim()) return;
    await addInitiative(newTitle.trim(), newDescription.trim() || undefined, newPhases);
    setNewTitle("");
    setNewDescription("");
    setNewPhases(1);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-24 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/portal/targets" className="p-2 hover:bg-muted/50 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <Headline as="h2" size="md">Initiative</Headline>
          <p className="text-sm text-muted-foreground">Multi-week phased projects with milestones</p>
        </div>
      </div>

      {/* Stats */}
      <GlassCard padding="md" className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
            <CalendarDays className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">{activeCount}</p>
            <p className="text-xs text-muted-foreground">Active Initiatives</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold text-green-500">{overallProgress}%</p>
          <p className="text-xs text-muted-foreground">{completedCount} completed</p>
        </div>
      </GlassCard>

      {/* Add new initiative */}
      {!showForm ? (
        <Button
          onClick={() => setShowForm(true)}
          variant="outline"
          className="w-full border-dashed border-green-500/30 text-green-500 hover:bg-green-500/10"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Initiative
        </Button>
      ) : (
        <GlassCard padding="lg" className="space-y-4">
          <Input
            placeholder="Initiative title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="bg-background/50"
            autoFocus
          />
          <Textarea
            placeholder="Description (optional)..."
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="bg-background/50 min-h-[80px]"
          />
          <div className="flex items-center gap-4">
            <label className="text-sm text-muted-foreground">Phases:</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setNewPhases(n)}
                  className={cn(
                    "w-8 h-8 rounded-lg text-sm font-medium transition-colors",
                    newPhases === n
                      ? "bg-green-500 text-white"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setShowForm(false);
                setNewTitle("");
                setNewDescription("");
                setNewPhases(1);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!newTitle.trim()}
              className="flex-1 bg-green-500 hover:bg-green-600"
            >
              Create Initiative
            </Button>
          </div>
        </GlassCard>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          Loading initiatives...
        </div>
      )}

      {/* Active Initiatives */}
      {!isLoading && activeInitiatives.length === 0 && !showForm && (
        <div className="text-center py-12 text-muted-foreground">
          <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No active initiatives</p>
          <p className="text-sm">Start a multi-week project to track progress</p>
        </div>
      )}

      {activeInitiatives.map((initiative) => (
        <InitiativeCard
          key={initiative.id}
          initiative={initiative}
          onUpdate={updateInitiative}
          onDelete={deleteInitiative}
          onAddMilestone={addMilestone}
          onToggleMilestone={toggleMilestone}
          onDeleteMilestone={deleteMilestone}
        />
      ))}

      {/* Completed Initiatives */}
      {completedInitiatives.length > 0 && (
        <Collapsible open={showCompleted} onOpenChange={setShowCompleted}>
          <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full">
            {showCompleted ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            Completed ({completedInitiatives.length})
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            {completedInitiatives.map((initiative) => (
              <InitiativeCard
                key={initiative.id}
                initiative={initiative}
                onUpdate={updateInitiative}
                onDelete={deleteInitiative}
                onAddMilestone={addMilestone}
                onToggleMilestone={toggleMilestone}
                onDeleteMilestone={deleteMilestone}
              />
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
