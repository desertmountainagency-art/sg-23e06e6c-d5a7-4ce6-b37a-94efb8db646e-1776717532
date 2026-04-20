import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ArrowLeft, Sparkles, Target, Heart, Calendar, CheckCircle2 } from "lucide-react";

type OnboardingData = {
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
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    goals: "",
    aspirations: "",
    challenges: "",
    timeline: "5",
    traits: []
  });

  const updateData = (field: keyof OnboardingData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const toggleTrait = (trait: string) => {
    setData(prev => ({
      ...prev,
      traits: prev.traits.includes(trait)
        ? prev.traits.filter(t => t !== trait)
        : [...prev.traits, trait]
    }));
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleComplete = () => {
    onComplete(data);
  };

  const isStepValid = () => {
    switch (step) {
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
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl shadow-lg border-primary/10">
        <CardContent className="p-8">
          {/* Progress indicator */}
          <div className="flex gap-2 mb-8">
            {[1, 2, 3, 4].map((num) => (
              <div
                key={num}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  num <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>

          {/* Step 1: Welcome & Name */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="text-center space-y-3 mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-4xl font-serif text-primary">Welcome to Your Journey</h1>
                <p className="text-muted-foreground text-lg max-w-md mx-auto">
                  Let's create your future self mentor — a guide who has already walked the path you're on.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-base">What should your future self call you?</Label>
                  <Input
                    id="name"
                    value={data.name}
                    onChange={(e) => updateData("name", e.target.value)}
                    placeholder="Your name"
                    className="mt-2 h-12 text-lg"
                    autoFocus
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goals & Aspirations */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="space-y-2 mb-6">
                <div className="inline-flex items-center gap-2 text-primary mb-2">
                  <Target className="w-6 h-6" />
                  <h2 className="text-2xl font-serif">Your Vision</h2>
                </div>
                <p className="text-muted-foreground">
                  Share your dreams and what success means to you.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="goals" className="text-base">What are your primary goals?</Label>
                  <Textarea
                    id="goals"
                    value={data.goals}
                    onChange={(e) => updateData("goals", e.target.value)}
                    placeholder="Career growth, personal relationships, health, creative projects..."
                    className="mt-2 min-h-32 resize-none"
                    autoFocus
                  />
                </div>

                <div>
                  <Label htmlFor="aspirations" className="text-base">What does your ideal life look like?</Label>
                  <Textarea
                    id="aspirations"
                    value={data.aspirations}
                    onChange={(e) => updateData("aspirations", e.target.value)}
                    placeholder="Describe how you want to live, who you want to become..."
                    className="mt-2 min-h-32 resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Timeline, Challenges & Traits */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="space-y-2 mb-6">
                <div className="inline-flex items-center gap-2 text-primary mb-2">
                  <Heart className="w-6 h-6" />
                  <h2 className="text-2xl font-serif">Shape Your Mentor</h2>
                </div>
                <p className="text-muted-foreground">
                  Define the wisdom and qualities of your future self.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <Label className="text-base flex items-center gap-2 mb-3">
                    <Calendar className="w-5 h-5" />
                    How far into the future is your mentor?
                  </Label>
                  <RadioGroup value={data.timeline} onValueChange={(val) => updateData("timeline", val)}>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "1", label: "1 Year", desc: "Near-term goals" },
                        { value: "5", label: "5 Years", desc: "Transformed life" },
                        { value: "10", label: "10 Years", desc: "Deep wisdom" }
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            data.timeline === option.value
                              ? "border-primary bg-primary/5"
                              : "border-muted hover:border-primary/50"
                          }`}
                        >
                          <RadioGroupItem value={option.value} className="sr-only" />
                          <span className="font-semibold text-lg">{option.label}</span>
                          <span className="text-sm text-muted-foreground">{option.desc}</span>
                        </label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="challenges" className="text-base">What challenges are you facing now?</Label>
                  <Textarea
                    id="challenges"
                    value={data.challenges}
                    onChange={(e) => updateData("challenges", e.target.value)}
                    placeholder="Obstacles, fears, patterns you want to break..."
                    className="mt-2 min-h-24 resize-none"
                  />
                </div>

                <div>
                  <Label className="text-base">Key traits of your future self (choose at least 3)</Label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {TRAIT_OPTIONS.map((trait) => (
                      <Badge
                        key={trait}
                        variant={data.traits.includes(trait) ? "default" : "outline"}
                        className={`cursor-pointer px-4 py-2 text-sm transition-all ${
                          data.traits.includes(trait)
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "hover:bg-primary/10 hover:border-primary"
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
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="text-center space-y-3 mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/20 mb-4">
                  <CheckCircle2 className="w-8 h-8 text-accent" />
                </div>
                <h2 className="text-3xl font-serif text-primary">Meet Your Future Self</h2>
                <p className="text-muted-foreground">
                  Here's the mentor we've created together.
                </p>
              </div>

              <div className="space-y-4 bg-muted/30 p-6 rounded-lg">
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-1">Identity</h3>
                  <p className="text-lg">
                    <span className="font-semibold">{data.name}</span> from {data.timeline} {data.timeline === "1" ? "year" : "years"} in the future
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-1">Core Qualities</h3>
                  <div className="flex flex-wrap gap-2">
                    {data.traits.map(trait => (
                      <Badge key={trait} variant="secondary" className="px-3 py-1">
                        {trait}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-1">Journey Completed</h3>
                  <p className="text-sm leading-relaxed">{data.goals}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-1">Obstacles Overcome</h3>
                  <p className="text-sm leading-relaxed">{data.challenges}</p>
                </div>
              </div>

              <p className="text-center text-muted-foreground text-sm">
                Your mentor knows your journey because they've lived it. They're ready to guide you.
              </p>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 1}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>

            {step < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground"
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