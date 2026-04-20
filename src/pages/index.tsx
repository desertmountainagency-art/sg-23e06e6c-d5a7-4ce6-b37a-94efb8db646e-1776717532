import { useState, useEffect } from "react";
import { ChatInterface } from "@/components/ChatInterface";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { SEO } from "@/components/SEO";
import { authService } from "@/services/authService";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

export default function Home() {
  const [showLanding, setShowLanding] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const session = await authService.getCurrentSession();
    const hasCompleted = localStorage.getItem("onboarding_completed");
    
    setIsAuthenticated(!!session);
    
    if (hasCompleted && session) {
      setShowLanding(false);
      setShowOnboarding(false);
    } else if (session && !hasCompleted) {
      setShowLanding(false);
      setShowOnboarding(true);
    }
    
    setIsLoading(false);
  };

  const handleStartJourney = () => {
    setShowLanding(false);
    setShowOnboarding(true);
  };

  const handleOnboardingComplete = (data: any) => {
    localStorage.setItem("onboarding_data", JSON.stringify(data));
    localStorage.setItem("onboarding_completed", "true");
    setShowOnboarding(false);
    setIsAuthenticated(true);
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

      {showLanding ? (
        <div className="min-h-screen bg-background flex items-center justify-center p-8">
          <div className="text-center space-y-12 max-w-4xl fade-in-up">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary to-tertiary mb-8 ambient-shadow">
              <Sparkles className="w-12 h-12 text-background" />
            </div>
            
            <div className="space-y-6">
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-serif text-primary leading-tight">
                Future Self Mentor
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Connect with the version of you who has already walked this path and emerged transformed
              </p>
            </div>

            <div className="space-y-4 pt-8">
              <Button
                onClick={handleStartJourney}
                size="lg"
                className="gap-3 rounded-full px-12 py-8 text-lg bg-gradient-to-r from-primary to-primary-container hover:opacity-90 ambient-shadow"
              >
                Begin Your Journey
                <ArrowRight className="w-5 h-5" />
              </Button>
              
              <p className="text-sm text-muted-foreground">
                Create your AI mentor in just a few steps
              </p>
            </div>
          </div>
        </div>
      ) : showOnboarding ? (
        <OnboardingFlow onComplete={handleOnboardingComplete} />
      ) : (
        <ChatInterface />
      )}
    </>
  );
}