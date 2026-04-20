-- Goals table
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_goals_user_status ON goals(user_id, status);
CREATE INDEX idx_goals_user_created ON goals(user_id, created_at DESC);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_goals" ON goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_goals" ON goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_goals" ON goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "delete_own_goals" ON goals FOR DELETE USING (auth.uid() = user_id);

-- Milestones table
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_milestones_goal ON milestones(goal_id, position);

ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_milestones" ON milestones FOR SELECT
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = milestones.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "insert_own_milestones" ON milestones FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM goals WHERE goals.id = milestones.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "update_own_milestones" ON milestones FOR UPDATE
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = milestones.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "delete_own_milestones" ON milestones FOR DELETE
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = milestones.goal_id AND goals.user_id = auth.uid()));

-- Goal progress entries (for tracking over time)
CREATE TABLE goal_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL CHECK (progress >= 0 AND progress <= 100),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_goal_progress_goal_created ON goal_progress(goal_id, created_at DESC);

ALTER TABLE goal_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_goal_progress" ON goal_progress FOR SELECT
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_progress.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "insert_own_goal_progress" ON goal_progress FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_progress.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "update_own_goal_progress" ON goal_progress FOR UPDATE
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_progress.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "delete_own_goal_progress" ON goal_progress FOR DELETE
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_progress.goal_id AND goals.user_id = auth.uid()));

-- Chat insights linked to goals
CREATE TABLE goal_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  insight TEXT NOT NULL,
  source TEXT, -- 'mentor_chat', 'journal', 'manual'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_goal_insights_goal ON goal_insights(goal_id, created_at DESC);

ALTER TABLE goal_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_goal_insights" ON goal_insights FOR SELECT
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_insights.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "insert_own_goal_insights" ON goal_insights FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_insights.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "update_own_goal_insights" ON goal_insights FOR UPDATE
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_insights.goal_id AND goals.user_id = auth.uid()));
CREATE POLICY "delete_own_goal_insights" ON goal_insights FOR DELETE
  USING (EXISTS (SELECT 1 FROM goals WHERE goals.id = goal_insights.goal_id AND goals.user_id = auth.uid()));