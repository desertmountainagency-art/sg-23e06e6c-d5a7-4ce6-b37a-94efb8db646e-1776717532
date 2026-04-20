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
      <div className="text-center py-12 text-muted-foreground">
        Loading entry...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push("/journal")}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Journal
        </Button>
        <Button
          onClick={handleSave}
          disabled={!content.trim() || saving}
          className="gap-2"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Entry"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <Input
              type="text"
              placeholder="Entry title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-2xl font-serif border-0 px-0 focus-visible:ring-0"
            />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Write your thoughts, reflections, and insights here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[400px] text-base leading-relaxed resize-none border-0 focus-visible:ring-0"
          />

          <div className="space-y-3 pt-4 border-t">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-destructive ml-1"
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
              className="max-w-xs"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}