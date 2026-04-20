import { SEO } from "@/components/SEO";
import { JournalEditor } from "@/components/JournalEditor";
import { useRouter } from "next/router";

export default function EditJournalEntryPage() {
  const router = useRouter();
  const { id } = router.query;

  return (
    <>
      <SEO
        title="Edit Entry - Future Self Mentor"
        description="Edit your journal entry"
      />
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <JournalEditor entryId={id as string} />
        </div>
      </div>
    </>
  );
}