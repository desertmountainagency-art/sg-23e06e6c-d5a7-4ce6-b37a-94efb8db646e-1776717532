import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type JournalEntry = Database["public"]["Tables"]["journal_entries"]["Row"];
type Tag = Database["public"]["Tables"]["tags"]["Row"];

export interface JournalEntryWithTags extends JournalEntry {
  tags: Tag[];
}

export const journalService = {
  async getEntries(searchQuery?: string): Promise<JournalEntryWithTags[]> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    let query = supabase
      .from("journal_entries")
      .select(`
        *,
        entry_tags!inner(
          tag_id,
          tags(*)
        )
      `)
      .order("created_at", { ascending: false });

    if (searchQuery) {
      query = query.or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`);
    }

    const { data, error } = await query;
    console.log("getEntries:", { data, error, searchQuery });

    if (error) throw error;

    const entries: JournalEntryWithTags[] = (data || []).map((entry: any) => ({
      ...entry,
      tags: Array.isArray(entry.entry_tags) 
        ? entry.entry_tags.map((et: any) => et.tags).filter(Boolean)
        : []
    }));

    return entries;
  },

  async getEntry(id: string): Promise<JournalEntryWithTags | null> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("journal_entries")
      .select(`
        *,
        entry_tags(
          tag_id,
          tags(*)
        )
      `)
      .eq("id", id)
      .single();

    console.log("getEntry:", { data, error });
    if (error) throw error;

    const entry: JournalEntryWithTags = {
      ...data,
      tags: Array.isArray(data.entry_tags)
        ? data.entry_tags.map((et: any) => et.tags).filter(Boolean)
        : []
    };

    return entry;
  },

  async createEntry(
    title: string,
    content: string,
    tagNames: string[]
  ): Promise<JournalEntryWithTags> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    const { data: entry, error: entryError } = await supabase
      .from("journal_entries")
      .insert({
        user_id: session.session.user.id,
        title,
        content
      })
      .select()
      .single();

    console.log("createEntry:", { entry, entryError });
    if (entryError) throw entryError;

    const tags = await this.createOrGetTags(tagNames);
    await this.linkTagsToEntry(entry.id, tags.map(t => t.id));

    return { ...entry, tags };
  },

  async updateEntry(
    id: string,
    title: string,
    content: string,
    tagNames: string[]
  ): Promise<JournalEntryWithTags> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    const { data: entry, error: updateError } = await supabase
      .from("journal_entries")
      .update({
        title,
        content,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single();

    console.log("updateEntry:", { entry, updateError });
    if (updateError) throw updateError;

    await supabase.from("entry_tags").delete().eq("entry_id", id);

    const tags = await this.createOrGetTags(tagNames);
    await this.linkTagsToEntry(entry.id, tags.map(t => t.id));

    return { ...entry, tags };
  },

  async deleteEntry(id: string): Promise<void> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    const { error } = await supabase
      .from("journal_entries")
      .delete()
      .eq("id", id);

    console.log("deleteEntry:", { error });
    if (error) throw error;
  },

  async createOrGetTags(tagNames: string[]): Promise<Tag[]> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    const uniqueNames = [...new Set(tagNames)].filter(name => name.trim());
    if (uniqueNames.length === 0) return [];

    const { data: existingTags } = await supabase
      .from("tags")
      .select("*")
      .in("name", uniqueNames);

    const existingNames = new Set((existingTags || []).map(t => t.name));
    const newNames = uniqueNames.filter(name => !existingNames.has(name));

    if (newNames.length > 0) {
      const { data: newTags, error } = await supabase
        .from("tags")
        .insert(newNames.map(name => ({ user_id: session.session!.user.id, name })))
        .select();

      console.log("createTags:", { newTags, error });
      if (error) throw error;

      return [...(existingTags || []), ...(newTags || [])];
    }

    return existingTags || [];
  },

  async linkTagsToEntry(entryId: string, tagIds: string[]): Promise<void> {
    if (tagIds.length === 0) return;

    const { error } = await supabase
      .from("entry_tags")
      .insert(tagIds.map(tag_id => ({ entry_id: entryId, tag_id })));

    console.log("linkTagsToEntry:", { error });
    if (error) throw error;
  },

  async getAllTags(): Promise<Tag[]> {
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("tags")
      .select("*")
      .order("name");

    console.log("getAllTags:", { data, error });
    if (error) throw error;

    return data || [];
  },

  async saveInsightFromChat(content: string, tags: string[] = ["insight"]): Promise<void> {
    await this.createEntry("Chat Insight", content, tags);
  }
};