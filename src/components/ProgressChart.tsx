import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { GoalWithDetails } from "@/services/goalService";

interface ProgressChartProps {
  goals: GoalWithDetails[];
}

export function ProgressChart({ goals }: ProgressChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const weeklyProgress = goals.flatMap(goal => 
      goal.recent_progress.filter(p => new Date(p.created_at) >= weekAgo)
    );

    const monthlyProgress = goals.flatMap(goal => 
      goal.recent_progress.filter(p => new Date(p.created_at) >= monthAgo)
    );

    return { weeklyProgress, monthlyProgress };
  }, [goals]);

  const stats = useMemo(() => {
    const activeGoals = goals.filter(g => g.status === "active").length;
    const completedGoals = goals.filter(g => g.status === "completed").length;
    const avgProgress = goals.length > 0 
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
      : 0;
    const totalMilestones = goals.reduce((sum, g) => sum + g.milestones.length, 0);
    const completedMilestones = goals.reduce((sum, g) => 
      sum + g.milestones.filter(m => m.completed).length, 0
    );

    return {
      activeGoals,
      completedGoals,
      avgProgress,
      totalMilestones,
      completedMilestones
    };
  }, [goals]);

  return (
    <Card className="surface-high rounded-3xl">
      <CardHeader>
        <CardTitle className="text-2xl font-serif text-primary">Progress Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="week" className="w-full">
          <TabsList className="grid w-full grid-cols-2 surface-low rounded-2xl p-1">
            <TabsTrigger value="week" className="rounded-xl">This Week</TabsTrigger>
            <TabsTrigger value="month" className="rounded-xl">This Month</TabsTrigger>
          </TabsList>
          
          <TabsContent value="week" className="space-y-6 mt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="surface-highest p-6 rounded-2xl">
                <div className="text-3xl font-bold text-primary mb-1">{stats.activeGoals}</div>
                <div className="text-sm text-muted-foreground">Active Goals</div>
              </div>
              <div className="glass-effect p-6 rounded-2xl">
                <div className="text-3xl font-bold text-tertiary mb-1">{stats.completedGoals}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Average Progress</span>
                <span className="font-semibold text-primary">{stats.avgProgress}%</span>
              </div>
              <div className="h-3 surface-highest rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-tertiary to-secondary transition-all duration-700"
                  style={{ width: `${stats.avgProgress}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-sm pt-4">
              <span className="text-muted-foreground">Milestones</span>
              <span className="font-semibold text-primary">
                {stats.completedMilestones}/{stats.totalMilestones}
              </span>
            </div>
          </TabsContent>
          
          <TabsContent value="month" className="space-y-6 mt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="surface-highest p-6 rounded-2xl">
                <div className="text-3xl font-bold text-primary mb-1">{goals.length}</div>
                <div className="text-sm text-muted-foreground">Total Goals</div>
              </div>
              <div className="glass-effect p-6 rounded-2xl">
                <div className="text-3xl font-bold text-tertiary mb-1">
                  {chartData.monthlyProgress.length}
                </div>
                <div className="text-sm text-muted-foreground">Updates</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Completion Rate</span>
                <span className="font-semibold text-primary">
                  {goals.length > 0 
                    ? Math.round((stats.completedGoals / goals.length) * 100)
                    : 0}%
                </span>
              </div>
              <div className="h-3 surface-highest rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-tertiary to-secondary transition-all duration-700"
                  style={{ 
                    width: goals.length > 0 
                      ? `${(stats.completedGoals / goals.length) * 100}%`
                      : "0%"
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4 text-center">
              <div className="surface-highest p-4 rounded-2xl">
                <div className="text-2xl font-bold text-primary mb-1">{stats.activeGoals}</div>
                <div className="text-xs text-muted-foreground">Active</div>
              </div>
              <div className="glass-effect p-4 rounded-2xl">
                <div className="text-2xl font-bold text-tertiary mb-1">{stats.completedGoals}</div>
                <div className="text-xs text-muted-foreground">Done</div>
              </div>
              <div className="surface-highest p-4 rounded-2xl">
                <div className="text-2xl font-bold text-primary mb-1">
                  {goals.filter(g => g.status === "paused").length}
                </div>
                <div className="text-xs text-muted-foreground">Paused</div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}