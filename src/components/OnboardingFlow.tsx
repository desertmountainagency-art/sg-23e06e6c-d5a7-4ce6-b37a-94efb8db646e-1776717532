import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ArrowLeft, Sparkles, Target, Heart, Calendar, CheckCircle2, Shield } from "lucide-react";
import { authService } from "@/services/authService";

type OnboardingData = {
  email: string;
  password: string;
  name: string;
  goals: string;
  aspirations: string;
  challenges: string;
  timeline: "1" | "5" | "10";
  traits: string[];
};

const TRAIT_OPTIONS = [
  "Confident", "Compassionate", "Disciplined", "Creative", "Patient",
  "Resilient", "Wise", "Adventurous", "Balanced", "Inspiring",
  "Authentic", "Decisive", "Generous", "Focused", "Peaceful"
];

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    email: "",
    password: "",
    name: "",
    goals: "",
    aspirations: "",
    challenges: "",
    timeline: "5",
    traits: []
  });
  const [authError, setAuthError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const updateData = (field: keyof OnboardingData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    if (field === "email" || field === "password") {
      setAuthError("");
    }
  };

  const toggleTrait = (trait: string) => {
    setData(prev => ({
      ...prev,
      traits: prev.traits.includes(trait)
        ? prev.traits.filter(t => t !== trait)
        : [...prev.traits, trait]
    }));
  };

  const handleAuth = async () => {
    setAuthError("");
    setIsAuthenticating(true);

    const { user, error } = await authService.signUp(data.email, data.password);

    setIsAuthenticating(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (user) {
      setStep(1);
    }
  };

  const handleNext = () => {
    if (step < 5) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleComplete = () => {
    onComplete(data);
  };

  const isStepValid = () => {
    switch (step) {
      case 0:
        return data.email.includes("@") && data.password.length >= 6;
      case 1:
        return data.name.trim().length > 0;
      case 2:
        return data.goals.trim().length > 10 && data.aspirations.trim().length > 10;
      case 3:
        return data.challenges.trim().length > 10 && data.traits.length >= 3;
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <Card className="w-full max-w-3xl glass-effect ambient-shadow">
        <CardContent className="p-12">
          {/* Progress indicator */}
          <div className="flex gap-3 mb-12">
            {[0, 1, 2, 3, 4].map((num) => (
              <div
                key={num}
                className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                  num <= step ? "bg-primary" : "bg-surface-high"
                }`}
              />
            ))}
          </div>

          {/* Step 0: Authentication */}
          {step === 0 && (
            <div className="space-y-8 fade-in-up">
              <div className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-tertiary mb-6 ambient-shadow">
                  <Shield className="w-10 h-10 text-background" />
                </div>
                <h1 className="text-5xl md:text-6xl font-serif text-primary leading-tight">
                  Create Your Account
                </h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
                  Your personal journey begins here. Create a secure account to save your progress and insights.
                </p>
              </div>

              <div className="space-y-6 max-w-md mx-auto">
                <div>
                  <Label htmlFor="email" className="text-base text-muted-foreground">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => updateData("email", e.target.value)}
                    placeholder="you@example.com"
                    className="h-14 text-lg surface-low ghost-border rounded-2xl"
                    autoFocus
                  />
                </div>

                <div>
                  <Label htmlFor="password" className="text-base text-muted-foreground">
                    Password (minimum 6 characters)
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={data.password}
                    onChange={(e) => updateData("password", e.target.value)}
                    placeholder="••••••••"
                    className="h-14 text-lg surface-low ghost-border rounded-2xl"
                  />
                </div>

                {authError && (
                  <div className="p-4 rounded-2xl surface-high border border-red-500/20 text-red-500 text-sm">
                    {authError}
                  </div>
                )}

                <p className="text-xs text-muted-foreground text-center leading-relaxed">
                  By creating an account, you agree to save your personal development journey securely with us.
                </p>
              </div>
            </div>
          )}

          {/* Step 1: Welcome & Name */}
          {step === 1 && (
            <div className="space-y-8 fade-in-up">
              <div className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary to-tertiary mb-6 ambient-shadow">
                  <Sparkles className="w-10 h-10 text-background" />
                </div>
                <h1 className="text-5xl md:text-6xl font-serif text-primary leading-tight">
                  Welcome to Your Journey
                </h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
                  Let's create your future self mentor — a guide who has already walked the path you're on.
                </p>
              </div>

              <div className="space-y-4 max-w-md mx-auto">
                <Label htmlFor="name" className="text-base text-muted-foreground">
                  What should your future self call you?
                </Label>
                <Input
                  id="name"
                  value={data.name}
                  onChange={(e) => updateData("name", e.target.value)}
                  placeholder="Your name"
                  className="h-14 text-lg surface-low ghost-border rounded-2xl"
                  autoFocus
                />
              </div>
            </div>
          )}

          {/* Step 2: Goals & Aspirations */}
          {step === 2 && (
            <div className="space-y-8 fade-in-up">
              <div className="space-y-3 mb-8">
                <div className="inline-flex items-center gap-3 text-primary mb-2">
                  <Target className="w-7 h-7" />
                  <h2 className="text-4xl font-serif">Your Vision</h2>
                </div>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  Share your dreams and what success means to you.
                </p>
              </div>

              <div className="space-y-8">
                <div>
                  <Label htmlFor="goals" className="text-base text-muted-foreground mb-3 block">
                    What are your primary goals?
                  </Label>
                  <Textarea
                    id="goals"
                    value={data.goals}
                    onChange={(e) => updateData("goals", e.target.value)}
                    placeholder="Career growth, personal relationships, health, creative projects..."
                    className="min-h-36 resize-none surface-low ghost-border rounded-2xl"
                    autoFocus
                  />
                </div>

                <div>
                  <Label htmlFor="aspirations" className="text-base text-muted-foreground mb-3 block">
                    What does your ideal life look like?
                  </Label>
                  <Textarea
                    id="aspirations"
                    value={data.aspirations}
                    onChange={(e) => updateData("aspirations", e.target.value)}
                    placeholder="Describe how you want to live, who you want to become..."
                    className="min-h-36 resize-none surface-low ghost-border rounded-2xl"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Timeline, Challenges & Traits */}
          {step === 3 && (
            <div className="space-y-8 fade-in-up">
              <div className="space-y-3 mb-8">
                <div className="inline-flex items-center gap-3 text-secondary mb-2">
                  <Heart className="w-7 h-7" />
                  <h2 className="text-4xl font-serif text-primary">Shape Your Mentor</h2>
                </div>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  Define the wisdom and qualities of your future self.
                </p>
              </div>

              <div className="space-y-8">
                <div>
                  <Label className="text-base text-muted-foreground flex items-center gap-3 mb-4">
                    <Calendar className="w-5 h-5" />
                    How far into the future is your mentor?
                  </Label>
                  <RadioGroup value={data.timeline} onValueChange={(val) => updateData("timeline", val)}>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { value: "1", label: "1 Year", desc: "Near-term goals" },
                        { value: "5", label: "5 Years", desc: "Transformed life" },
                        { value: "10", label: "10 Years", desc: "Deep wisdom" }
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`flex flex-col p-6 rounded-2xl cursor-pointer transition-all ${
                            data.timeline === option.value
                              ? "glass-effect text-primary"
                              : "surface-high hover:surface-highest"
                          }`}
                        >
                          <RadioGroupItem value={option.value} className="sr-only" />
                          <span className="font-semibold text-xl mb-1">{option.label}</span>
                          <span className="text-sm text-muted-foreground">{option.desc}</span>
                        </label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="challenges" className="text-base text-muted-foreground mb-3 block">
                    What challenges are you facing now?
                  </Label>
                  <Textarea
                    id="challenges"
                    value={data.challenges}
                    onChange={(e) => updateData("challenges", e.target.value)}
                    placeholder="Obstacles, fears, patterns you want to break..."
                    className="min-h-28 resize-none surface-low ghost-border rounded-2xl"
                  />
                </div>

                <div>
                  <Label className="text-base text-muted-foreground mb-4 block">
                    Key traits of your future self (choose at least 3)
                  </Label>
                  <div className="flex flex-wrap gap-3">
                    {TRAIT_OPTIONS.map((trait) => (
                      <Badge
                        key={trait}
                        variant={data.traits.includes(trait) ? "default" : "outline"}
                        className={`cursor-pointer px-5 py-2.5 text-sm rounded-full transition-all ${
                          data.traits.includes(trait)
                            ? "bg-secondary text-secondary-foreground hover:opacity-90"
                            : "surface-high hover:surface-highest ghost-border"
                        }`}
                        onClick={() => toggleTrait(trait)}
                      >
                        {trait}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Summary */}
          {step === 4 && (
            <div className="space-y-8 fade-in-up">
              <div className="text-center space-y-4 mb-10">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-tertiary to-secondary mb-6 ambient-shadow">
                  <CheckCircle2 className="w-10 h-10 text-background" />
                </div>
                <h2 className="text-5xl font-serif text-primary leading-tight">
                  Meet Your Future Self
                </h2>
                <p className="text-muted-foreground text-lg">
                  Here's the mentor we've created together.
                </p>
              </div>

              <div className="space-y-6 surface-high p-8 rounded-3xl">
                <div>
                  <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-widest mb-2">
                    Identity
                  </h3>
                  <p className="text-lg leading-relaxed">
                    <span className="font-semibold text-primary">{data.name}</span> from {data.timeline} {data.timeline === "1" ? "year" : "years"} in the future
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-widest mb-3">
                    Core Qualities
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {data.traits.map(trait => (
                      <Badge key={trait} className="px-4 py-2 bg-secondary text-secondary-foreground rounded-full">
                        {trait}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-widest mb-2">
                    Journey Completed
                  </h3>
                  <p className="text-sm leading-relaxed">{data.goals}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-widest mb-2">
                    Obstacles Overcome
                  </h3>
                  <p className="text-sm leading-relaxed">{data.challenges}</p>
                </div>
              </div>

              <p className="text-center text-muted-foreground text-sm leading-relaxed pt-4">
                Your mentor knows your journey because they've lived it. They're ready to guide you.
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-12 pt-8">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={step === 0}
              className="gap-2 rounded-full px-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>

            {step === 0 ? (
              <Button
                onClick={handleAuth}
                disabled={!isStepValid() || isAuthenticating}
                className="gap-2 rounded-full px-8 bg-gradient-to-r from-primary to-primary-container hover:opacity-90 ambient-shadow"
              >
                {isAuthenticating ? "Creating Account..." : "Create Account"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : step < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="gap-2 rounded-full px-8 bg-gradient-to-r from-primary to-primary-container hover:opacity-90 ambient-shadow"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                className="gap-2 rounded-full px-8 bg-gradient-to-r from-tertiary to-secondary hover:opacity-90 ambient-shadow"
              >
                Start Your Journey
                <Sparkles className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}