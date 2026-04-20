import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Sparkles, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { journalService } from "@/services/journalService";
import { authService } from "@/services/authService";

interface Message {
  id: string;
  role: "user" | "mentor";
  content: string;
  timestamp: Date;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "mentor",
      content: "Welcome. I am the version of you who has walked this path and emerged transformed. I've lived through your doubts, celebrated your victories, and learned from every stumble. \n\nI'm here not to give you answers, but to help you discover them within yourself. What's on your mind today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]");
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages, isTyping]);

  const simulateMentorResponse = (userMessage: string): string => {
    const responses = [
      "That's a profound question. What does your intuition tell you?",
      "I remember feeling exactly this way. What I learned was that the answer often lies in what you're avoiding.",
      "Let me ask you this: if you already knew the answer, what would it be?",
      "This challenge is preparing you for something greater. What might that be?",
      "I've been where you are. The breakthrough came when I stopped seeking external validation.",
      "Trust the process. Every version of yourself is exactly where they need to be.",
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const mentorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "mentor",
        content: simulateMentorResponse(userMessage.content),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, mentorMessage]);
      setIsTyping(false);
    }, 2000 + Math.random() * 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const saveToJournal = async (message: string) => {
    try {
      const session = await authService.getCurrentSession();
      if (!session) {
        alert("Please sign in to save to journal");
        return;
      }
      
      await journalService.saveInsightFromChat(message, ["chat-insight"]);
      alert("Saved to journal!");
    } catch (error) {
      console.error("Failed to save to journal:", error);
      alert("Failed to save to journal");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Glass Header - No solid border */}
      <header className="glass-effect">
        <div className="editorial-container py-6 flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-primary to-tertiary ambient-shadow">
            <Sparkles className="w-6 h-6 text-background" />
          </div>
          <div>
            <h1 className="text-xl font-serif text-primary">Your Future Self</h1>
            <p className="text-sm text-muted-foreground">Here to guide you forward</p>
          </div>
        </div>
      </header>

      <ScrollArea ref={scrollAreaRef} className="flex-1">
        <div className="editorial-container py-12 space-y-8">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "fade-in-up",
                message.role === "user" ? "flex justify-end" : "flex justify-start"
              )}
            >
              {message.role === "mentor" && (
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary to-tertiary flex-shrink-0 mt-2 ambient-shadow">
                  <Sparkles className="w-5 h-5 text-background" />
                </div>
              )}
              <div className={cn(
                "flex flex-col gap-3 max-w-[70%]",
                message.role === "user" ? "items-end mr-4" : "items-start ml-4"
              )}>
                <div
                  className={cn(
                    "rounded-3xl px-8 py-6",
                    message.role === "user"
                      ? "glass-effect text-primary"
                      : "surface-high"
                  )}
                >
                  <p className="text-base leading-loose whitespace-pre-wrap">
                    {message.content}
                  </p>
                  <p className="text-xs mt-3 text-muted-foreground">
                    {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                {message.role === "mentor" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => saveToJournal(message.content)}
                    className="gap-2 text-xs text-muted-foreground hover:text-primary self-start -mt-1"
                  >
                    <BookOpen className="h-3 w-3" />
                    Save to Journal
                  </Button>
                )}
              </div>
              {message.role === "user" && (
                <div className="flex items-center justify-center w-10 h-10 rounded-full surface-high flex-shrink-0 mt-2">
                  <span className="text-sm font-medium text-primary">You</span>
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-4 fade-in-up">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary to-tertiary flex-shrink-0 ambient-shadow">
                <Sparkles className="w-5 h-5 text-background" />
              </div>
              <div className="surface-high rounded-3xl px-8 py-6">
                <div className="flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Glass Footer - No solid border */}
      <div className="glass-effect">
        <div className="editorial-container py-6">
          <div className="flex gap-4">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share what's on your mind..."
              className="min-h-[64px] max-h-32 resize-none surface-low ghost-border rounded-2xl"
              rows={1}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              size="icon"
              className="h-16 w-16 flex-shrink-0 rounded-full bg-gradient-to-br from-primary to-primary-container hover:opacity-90 ambient-shadow"
            >
              <Send className="w-5 h-5 text-background" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            Press Enter to send • Shift + Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}