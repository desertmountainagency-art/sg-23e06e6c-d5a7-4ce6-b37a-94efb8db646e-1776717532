import { useState, useEffect } from "react";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Plus, Target } from "lucide-react";
import { GoalCard } from "@/components/GoalCard";
import { ProgressChart } from "@/components/ProgressChart";
import { goalService, type GoalWithDetails } from "@/services/goalService";
import { useToast } from "@/hooks/use-toast";

export default function GoalsPage() {
  const [goals, setGoals] = useState<GoalWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const data = await goalService.getAllGoals();
      setGoals(data);
    } catch (error) {
      console.error("Error loading goals:", error);
      toast({
        title: "Error",
        description: "Failed to load goals. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProgressUpdate = async (goalId: string, progress: number) => {
    try {
      await goalService.updateGoalProgress(goalId, progress);
      await loadGoals();
      toast({
        title: "Progress updated",
        description: "Your goal progress has been recorded."
      });
    } catch (error) {
      console.error("Error updating progress:", error);
      toast({
        title: "Error",
        description: "Failed to update progress.",
        variant: "destructive"
      });
    }
  };

  const handleMilestoneToggle = async (milestoneId: string, completed: boolean) => {
    try {
      await goalService.toggleMilestone(milestoneId, completed);
      await loadGoals();
      
      if (completed) {
        toast({
          title: "🎉 Milestone completed!",
          description: "Great work on your progress!"
        });
      }
    } catch (error) {
      console.error("Error toggling milestone:", error);
      toast({
        title: "Error",
        description: "Failed to update milestone.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading your goals...</div>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title="Goals Dashboard - Future Self Mentor"
        description="Track your progress toward becoming your ideal self"
      />
      
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-serif text-foreground mb-2">
                  Your Goals
                </h1>
                <p className="text-muted-foreground">
                  Track your journey to becoming your future self
                </p>
              </div>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Goal
              </Button>
            </div>
          </div>

          {goals.length === 0 ? (
            <div className="text-center py-16">
              <Target className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-2xl font-serif text-foreground mb-2">
                No goals yet
              </h2>
              <p className="text-muted-foreground mb-6">
                Start tracking your progress by creating your first goal
              </p>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Your First Goal
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Progress Overview - Sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-8">
                  <ProgressChart goals={goals} />
                </div>
              </div>

              {/* Goals Grid */}
              <div className="lg:col-span-2 space-y-6">
                {goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onProgressUpdate={handleProgressUpdate}
                    onMilestoneToggle={handleMilestoneToggle}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}