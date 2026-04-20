import { SEO } from "@/components/SEO";
import { JournalEditor } from "@/components/JournalEditor";

export default function NewJournalEntryPage() {
  return (
    <>
      <SEO
        title="New Entry - Future Self Mentor"
        description="Create a new journal entry"
      />
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <JournalEditor />
        </div>
      </div>
    </>
  );
}