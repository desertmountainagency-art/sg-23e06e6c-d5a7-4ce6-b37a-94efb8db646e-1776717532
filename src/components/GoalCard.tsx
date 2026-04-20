import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Calendar, TrendingUp, Sparkles } from "lucide-react";
import type { GoalWithDetails } from "@/services/goalService";

interface GoalCardProps {
  goal: GoalWithDetails;
  onProgressUpdate?: (goalId: string, progress: number) => void;
  onMilestoneToggle?: (milestoneId: string, completed: boolean) => void;
}

export function GoalCard({ goal, onProgressUpdate, onMilestoneToggle }: GoalCardProps) {
  const [showCelebration, setShowCelebration] = useState(false);
  const completedMilestones = goal.milestones.filter(m => m.completed).length;
  const totalMilestones = goal.milestones.length;

  const handleMilestoneClick = (milestoneId: string, currentState: boolean) => {
    const newState = !currentState;
    onMilestoneToggle?.(milestoneId, newState);
    
    if (newState && completedMilestones + 1 === totalMilestones) {
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
    }
  };

  return (
    <Card className="relative overflow-hidden hover:surface-highest transition-all duration-300 surface-high rounded-3xl">
      {showCelebration && (
        <div className="absolute inset-0 bg-gradient-to-br from-tertiary/20 to-transparent pointer-events-none fade-in-up z-10">
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="h-24 w-24 text-tertiary animate-pulse" />
          </div>
        </div>
      )}
      
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-2xl font-serif text-primary mb-3 leading-tight">
              {goal.title}
            </CardTitle>
            {goal.description && (
              <p className="text-sm text-muted-foreground leading-relaxed">{goal.description}</p>
            )}
          </div>
          <Badge 
            variant={goal.status === "completed" ? "default" : "outline"}
            className={`rounded-full px-4 py-1.5 ${
              goal.status === "completed" 
                ? "bg-tertiary text-tertiary-foreground" 
                : "surface-highest ghost-border"
            }`}
          >
            {goal.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-4">
        {/* Progress bar - No border styling */}
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-semibold text-primary">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} className="h-2.5" />
        </div>

        {/* Target date - Subtle spacing */}
        {goal.target_date && (
          <div className="flex items-center gap-3 text-sm text-muted-foreground pt-2">
            <Calendar className="h-4 w-4" />
            <span>Target: {new Date(goal.target_date).toLocaleDateString()}</span>
          </div>
        )}

        {/* Milestones - Ghost borders instead of lines */}
        {totalMilestones > 0 && (
          <div className="space-y-3 pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Milestones</span>
              <span className="text-primary font-medium">
                {completedMilestones}/{totalMilestones}
              </span>
            </div>
            <div className="space-y-2">
              {goal.milestones.slice(0, 3).map((milestone) => (
                <button
                  key={milestone.id}
                  onClick={() => handleMilestoneClick(milestone.id, milestone.completed)}
                  className="w-full flex items-center gap-3 text-sm text-left hover:surface-highest p-3 rounded-2xl transition-all"
                >
                  {milestone.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-tertiary flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className={milestone.completed ? "line-through text-muted-foreground" : ""}>
                    {milestone.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recent insights - Background shift instead of border */}
        {goal.insights.length > 0 && (
          <div className="pt-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              <span>Recent Insights</span>
            </div>
            <div className="space-y-2">
              {goal.insights.slice(0, 2).map((insight) => (
                <p key={insight.id} className="text-sm text-foreground/90 italic leading-relaxed">
                  "{insight.insight}"
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}