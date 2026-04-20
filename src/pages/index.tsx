import { useState, useEffect } from "react";
import { ChatInterface } from "@/components/ChatInterface";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { SEO } from "@/components/SEO";

export default function Home() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const hasCompleted = localStorage.getItem("onboarding_completed");
    setShowOnboarding(!hasCompleted);
    setIsLoading(false);
  }, []);

  const handleOnboardingComplete = (data: any) => {
    localStorage.setItem("onboarding_data", JSON.stringify(data));
    localStorage.setItem("onboarding_completed", "true");
    setShowOnboarding(false);
  };

  if (isLoading) {
    return null;
  }

  return (
    <>
      <SEO
        title="Future Self Mentor - AI-Powered Personal Development"
        description="Connect with your future self. An AI mentor that embodies who you aspire to become, offering guidance from lived experience."
      />
      
      {/* Aura Glow - Background decorative */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="aura-glow aura-primary" style={{ top: "10%", left: "15%" }} />
        <div className="aura-glow aura-secondary" style={{ bottom: "20%", right: "10%" }} />
        <div className="aura-glow aura-tertiary" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />
      </div>

      {showOnboarding ? (
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      ) : (
        <ChatInterface />
      )}
    </>
  );
}