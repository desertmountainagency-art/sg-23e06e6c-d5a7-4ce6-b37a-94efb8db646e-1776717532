import { useState, useEffect } from "react";
import { journalService } from "@/services/journalService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Save, ArrowLeft, X } from "lucide-react";
import { useRouter } from "next/router";

interface JournalEditorProps {
  entryId?: string;
}

export function JournalEditor({ entryId }: JournalEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!entryId);

  useEffect(() => {
    if (entryId) {
      loadEntry();
    }
  }, [entryId]);

  const loadEntry = async () => {
    if (!entryId) return;
    
    try {
      setLoading(true);
      const entry = await journalService.getEntry(entryId);
      if (entry) {
        setTitle(entry.title || "");
        setContent(entry.content);
        setTags(entry.tags.map(t => t.name));
      }
    } catch (error) {
      console.error("Failed to load entry:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;

    try {
      setSaving(true);
      if (entryId) {
        await journalService.updateEntry(entryId, title, content, tags);
      } else {
        await journalService.createEntry(title, content, tags);
      }
      router.push("/journal");
    } catch (error) {
      console.error("Failed to save entry:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  if (loading) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        Loading entry...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push("/journal")}
          className="gap-2 rounded-full"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Journal
        </Button>
        <Button
          onClick={handleSave}
          disabled={!content.trim() || saving}
          className="gap-2 rounded-full px-6 bg-gradient-to-r from-primary to-primary-container hover:opacity-90 ambient-shadow"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Entry"}
        </Button>
      </div>

      <Card className="surface-high rounded-3xl">
        <CardHeader className="pb-4">
          <CardTitle>
            <Input
              type="text"
              placeholder="Entry title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-3xl font-serif text-primary border-0 px-0 focus-visible:ring-0 bg-transparent"
            />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Textarea
            placeholder="Write your thoughts, reflections, and insights here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[500px] text-base leading-loose resize-none border-0 focus-visible:ring-0 bg-transparent"
          />

          <div className="space-y-4 pt-6">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} className="gap-2 pr-2 bg-secondary text-secondary-foreground rounded-full px-4 py-2">
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <Input
              type="text"
              placeholder="Add tags (press Enter)..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="max-w-xs surface-low ghost-border rounded-2xl"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}