import { useState, useEffect } from "react";
import { ChatInterface } from "@/components/ChatInterface";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { SEO } from "@/components/SEO";

export default function Home() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user has completed onboarding
    const hasCompleted = localStorage.getItem("onboarding_completed");
    setShowOnboarding(!hasCompleted);
    setIsLoading(false);
  }, []);

  const handleOnboardingComplete = (data: any) => {
    // Store onboarding data and completion status
    localStorage.setItem("onboarding_data", JSON.stringify(data));
    localStorage.setItem("onboarding_completed", "true");
    setShowOnboarding(false);
  };

  if (isLoading) {
    return null; // Prevent flash of content
  }

  return (
    <>
      <SEO
        title="Future Self Mentor - AI-Powered Personal Development"
        description="Connect with your future self. An AI mentor that embodies who you aspire to become, offering guidance from lived experience."
      />
      {showOnboarding ? (
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      ) : (
        <ChatInterface />
      )}
    </>
  );
}