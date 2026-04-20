-- Journal entries table
CREATE TABLE journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tags table
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- Junction table for entry-tag relationships
CREATE TABLE entry_tags (
  entry_id UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (entry_id, tag_id)
);

-- RLS policies for journal_entries (T1 - private user data)
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_own_entries" ON journal_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_entries" ON journal_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_entries" ON journal_entries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "delete_own_entries" ON journal_entries FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for tags (T1 - private user data)
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_own_tags" ON tags FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "insert_own_tags" ON tags FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_tags" ON tags FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "delete_own_tags" ON tags FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for entry_tags (T1 - private user data)
ALTER TABLE entry_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "select_own_entry_tags" ON entry_tags FOR SELECT 
  USING (EXISTS (SELECT 1 FROM journal_entries WHERE id = entry_tags.entry_id AND user_id = auth.uid()));
CREATE POLICY "insert_own_entry_tags" ON entry_tags FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM journal_entries WHERE id = entry_tags.entry_id AND user_id = auth.uid()));
CREATE POLICY "delete_own_entry_tags" ON entry_tags FOR DELETE 
  USING (EXISTS (SELECT 1 FROM journal_entries WHERE id = entry_tags.entry_id AND user_id = auth.uid()));

-- Index for faster searches
CREATE INDEX idx_journal_entries_user_created ON journal_entries(user_id, created_at DESC);
CREATE INDEX idx_journal_entries_content_search ON journal_entries USING gin(to_tsvector('english', content));
CREATE INDEX idx_tags_user ON tags(user_id);