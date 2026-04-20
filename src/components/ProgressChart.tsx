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
    <Card>
      <CardHeader>
        <CardTitle className="font-serif">Progress Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="week" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
          </TabsList>
          
          <TabsContent value="week" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-foreground">{stats.activeGoals}</div>
                <div className="text-sm text-muted-foreground">Active Goals</div>
              </div>
              <div className="bg-accent/10 p-4 rounded-lg">
                <div className="text-2xl font-bold text-accent">{stats.completedGoals}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Average Progress</span>
                <span className="font-semibold">{stats.avgProgress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-accent transition-all duration-500"
                  style={{ width: `${stats.avgProgress}%` }}
                />
              </div>
            </div>

            <div className="flex justify-between text-sm pt-2 border-t">
              <span className="text-muted-foreground">Milestones</span>
              <span className="font-semibold">
                {stats.completedMilestones}/{stats.totalMilestones}
              </span>
            </div>
          </TabsContent>
          
          <TabsContent value="month" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-foreground">{goals.length}</div>
                <div className="text-sm text-muted-foreground">Total Goals</div>
              </div>
              <div className="bg-accent/10 p-4 rounded-lg">
                <div className="text-2xl font-bold text-accent">
                  {chartData.monthlyProgress.length}
                </div>
                <div className="text-sm text-muted-foreground">Updates</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Completion Rate</span>
                <span className="font-semibold">
                  {goals.length > 0 
                    ? Math.round((stats.completedGoals / goals.length) * 100)
                    : 0}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-accent transition-all duration-500"
                  style={{ 
                    width: goals.length > 0 
                      ? `${(stats.completedGoals / goals.length) * 100}%`
                      : "0%"
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center">
              <div>
                <div className="text-lg font-bold text-foreground">{stats.activeGoals}</div>
                <div className="text-xs text-muted-foreground">Active</div>
              </div>
              <div>
                <div className="text-lg font-bold text-accent">{stats.completedGoals}</div>
                <div className="text-xs text-muted-foreground">Done</div>
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">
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