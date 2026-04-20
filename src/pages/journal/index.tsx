import { SEO } from "@/components/SEO";
import { JournalList } from "@/components/JournalList";

export default function JournalPage() {
  return (
    <>
      <SEO
        title="Journal - Future Self Mentor"
        description="Capture insights and reflections from your conversations with your future self"
      />
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">
              Reflection Journal
            </h1>
            <p className="text-muted-foreground">
              Capture insights, reflections, and breakthroughs from your journey
            </p>
          </div>
          <JournalList />
        </div>
      </div>
    </>
  );
}