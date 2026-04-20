import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Goal = Tables<"goals">;
export type Milestone = Tables<"milestones">;
export type GoalProgress = Tables<"goal_progress">;
export type GoalInsight = Tables<"goal_insights">;

export interface GoalWithDetails extends Goal {
  milestones: Milestone[];
  recent_progress: GoalProgress[];
  insights: GoalInsight[];
}

export const goalService = {
  async getAllGoals(): Promise<GoalWithDetails[]> {
    const { data, error } = await supabase
      .from("goals")
      .select(`
        *,
        milestones(*),
        recent_progress:goal_progress(*, order: created_at.desc, limit: 5),
        insights:goal_insights(*, order: created_at.desc, limit: 3)
      `)
      .order("created_at", { ascending: false });

    console.log("getAllGoals:", { data, error });
    if (error) {
      console.error("Error fetching goals:", error);
      throw error;
    }

    return (data || []).map(goal => ({
      ...goal,
      milestones: Array.isArray(goal.milestones) ? goal.milestones : [],
      recent_progress: Array.isArray(goal.recent_progress) ? goal.recent_progress : [],
      insights: Array.isArray(goal.insights) ? goal.insights : []
    }));
  },

  async getGoalById(id: string): Promise<GoalWithDetails | null> {
    const { data, error } = await supabase
      .from("goals")
      .select(`
        *,
        milestones(*),
        recent_progress:goal_progress(*),
        insights:goal_insights(*)
      `)
      .eq("id", id)
      .single();

    console.log("getGoalById:", { data, error });
    if (error) {
      console.error("Error fetching goal:", error);
      throw error;
    }

    if (!data) return null;

    return {
      ...data,
      milestones: Array.isArray(data.milestones) ? data.milestones : [],
      recent_progress: Array.isArray(data.recent_progress) ? data.recent_progress : [],
      insights: Array.isArray(data.insights) ? data.insights : []
    };
  },

  async createGoal(goal: {
    title: string;
    description?: string;
    target_date?: string;
    category?: string;
  }) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("goals")
      .insert({
        user_id: userData.user.id,
        ...goal
      })
      .select()
      .single();

    console.log("createGoal:", { data, error });
    if (error) {
      console.error("Error creating goal:", error);
      throw error;
    }

    return data;
  },

  async updateGoal(id: string, updates: Partial<Goal>) {
    const { data, error } = await supabase
      .from("goals")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    console.log("updateGoal:", { data, error });
    if (error) {
      console.error("Error updating goal:", error);
      throw error;
    }

    return data;
  },

  async updateGoalProgress(goalId: string, progress: number, notes?: string) {
    // Update the goal progress
    const { error: goalError } = await supabase
      .from("goals")
      .update({ 
        progress, 
        updated_at: new Date().toISOString(),
        ...(progress === 100 ? { 
          status: "completed", 
          completed_at: new Date().toISOString() 
        } : {})
      })
      .eq("id", goalId);

    if (goalError) {
      console.error("Error updating goal progress:", goalError);
      throw goalError;
    }

    // Record progress entry
    const { data, error } = await supabase
      .from("goal_progress")
      .insert({
        goal_id: goalId,
        progress,
        notes
      })
      .select()
      .single();

    console.log("updateGoalProgress:", { data, error });
    if (error) {
      console.error("Error recording progress:", error);
      throw error;
    }

    return data;
  },

  async deleteGoal(id: string) {
    const { error } = await supabase
      .from("goals")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting goal:", error);
      throw error;
    }
  },

  async createMilestone(milestone: {
    goal_id: string;
    title: string;
    description?: string;
    target_date?: string;
    position: number;
  }) {
    const { data, error } = await supabase
      .from("milestones")
      .insert(milestone)
      .select()
      .single();

    console.log("createMilestone:", { data, error });
    if (error) {
      console.error("Error creating milestone:", error);
      throw error;
    }

    return data;
  },

  async updateMilestone(id: string, updates: Partial<Milestone>) {
    const { data, error } = await supabase
      .from("milestones")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    console.log("updateMilestone:", { data, error });
    if (error) {
      console.error("Error updating milestone:", error);
      throw error;
    }

    return data;
  },

  async toggleMilestone(id: string, completed: boolean) {
    const { data, error } = await supabase
      .from("milestones")
      .update({ 
        completed,
        completed_at: completed ? new Date().toISOString() : null
      })
      .eq("id", id)
      .select()
      .single();

    console.log("toggleMilestone:", { data, error });
    if (error) {
      console.error("Error toggling milestone:", error);
      throw error;
    }

    return data;
  },

  async addInsight(goalId: string, insight: string, source: string = "manual") {
    const { data, error } = await supabase
      .from("goal_insights")
      .insert({
        goal_id: goalId,
        insight,
        source
      })
      .select()
      .single();

    console.log("addInsight:", { data, error });
    if (error) {
      console.error("Error adding insight:", error);
      throw error;
    }

    return data;
  }
};