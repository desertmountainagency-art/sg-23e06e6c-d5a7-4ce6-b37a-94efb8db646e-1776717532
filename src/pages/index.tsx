import { ChatInterface } from "@/components/ChatInterface";
import { SEO } from "@/components/SEO";

export default function Home() {
  return (
    <>
      <SEO
        title="Future Self Mentor - AI-Powered Personal Development"
        description="Connect with your future self. An AI mentor that embodies who you aspire to become, offering guidance from lived experience."
      />
      <ChatInterface />
    </>
  );
}