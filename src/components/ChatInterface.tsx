import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Sparkles, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { journalService } from "@/services/journalService";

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
      await journalService.saveInsightFromChat(message, ["chat-insight"]);
      alert("Saved to journal!");
    } catch (error) {
      console.error("Failed to save to journal:", error);
      alert("Failed to save to journal");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Your Future Self</h1>
            <p className="text-sm text-muted-foreground">Here to guide you forward</p>
          </div>
        </div>
      </header>

      <ScrollArea ref={scrollAreaRef} className="flex-1">
        <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-4 animate-in fade-in-50 slide-in-from-bottom-2 duration-500",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              {message.role === "mentor" && (
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex-shrink-0 mt-1">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="flex flex-col gap-2 max-w-[75%]">
                <div
                  className={cn(
                    "rounded-2xl px-6 py-4 shadow-sm",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border"
                  )}
                >
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                  <p className={cn(
                    "text-xs mt-2",
                    message.role === "user" ? "text-primary-foreground/70" : "text-muted-foreground"
                  )}>
                    {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                {message.role === "mentor" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => saveToJournal(message.content)}
                    className="gap-2 text-xs text-muted-foreground hover:text-foreground self-start"
                  >
                    <BookOpen className="h-3 w-3" />
                    Save to Journal
                  </Button>
                )}
              </div>
              {message.role === "user" && (
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted flex-shrink-0 mt-1">
                  <span className="text-sm font-medium text-foreground">You</span>
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-4 animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex-shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="bg-card border border-border rounded-2xl px-6 py-4 shadow-sm">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex gap-3">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share what's on your mind..."
              className="min-h-[56px] max-h-32 resize-none bg-background"
              rows={1}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              size="icon"
              className="h-14 w-14 flex-shrink-0 rounded-xl bg-primary hover:bg-primary/90"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Press Enter to send • Shift + Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}