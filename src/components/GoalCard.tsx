import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
      {showCelebration && (
        <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent pointer-events-none animate-in fade-in duration-700 z-10">
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="h-24 w-24 text-accent animate-pulse" />
          </div>
        </div>
      )}
      
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-serif text-foreground mb-2">
              {goal.title}
            </CardTitle>
            {goal.description && (
              <p className="text-sm text-muted-foreground">{goal.description}</p>
            )}
          </div>
          <Badge 
            variant={goal.status === "completed" ? "default" : "outline"}
            className={goal.status === "completed" ? "bg-accent/10 text-accent border-accent" : ""}
          >
            {goal.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-semibold text-foreground">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} className="h-2" />
        </div>

        {/* Target date */}
        {goal.target_date && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Target: {new Date(goal.target_date).toLocaleDateString()}</span>
          </div>
        )}

        {/* Milestones */}
        {totalMilestones > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Milestones</span>
              <span className="text-foreground font-medium">
                {completedMilestones}/{totalMilestones}
              </span>
            </div>
            <div className="space-y-2">
              {goal.milestones.slice(0, 3).map((milestone) => (
                <button
                  key={milestone.id}
                  onClick={() => handleMilestoneClick(milestone.id, milestone.completed)}
                  className="w-full flex items-center gap-2 text-sm text-left hover:bg-muted/50 p-2 rounded-lg transition-colors"
                >
                  {milestone.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-accent flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className={milestone.completed ? "line-through text-muted-foreground" : ""}>
                    {milestone.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recent insights */}
        {goal.insights.length > 0 && (
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <TrendingUp className="h-4 w-4" />
              <span>Recent Insights</span>
            </div>
            <div className="space-y-1">
              {goal.insights.slice(0, 2).map((insight) => (
                <p key={insight.id} className="text-sm text-foreground/80 italic">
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