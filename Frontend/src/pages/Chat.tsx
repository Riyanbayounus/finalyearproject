import { useState, useRef, useEffect } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Sparkles, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  bookingData?: any; // Data from your backend's flights/hotels
}

const Chat = () => {
  const navigate = useNavigate();
  const [sessionId] = useState(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! 👋 I'm your travel assistant. I can help you plan a trip that fits your budget. What is your approximate travel budget?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = inputValue;
    setInputValue("");
    setLoading(true);

    // Create a placeholder bot message for streaming
    const botMessageId = Date.now() + 1;
    const botMsg: Message = {
      id: botMessageId,
      text: "",
      sender: "bot",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMsg]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentInput,
          sessionId: sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      if (!reader) {
        throw new Error("No reader available");
      }

      let streamDone = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done || streamDone) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              streamDone = true;
              break;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                accumulatedText += parsed.content;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === botMessageId
                      ? { ...msg, text: accumulatedText }
                      : msg
                  )
                );
                // Auto-scroll during streaming
                setTimeout(() => {
                  if (scrollRef.current) {
                    scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
                  }
                }, 0);
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }

      setLoading(false);
    } catch (err) {
      console.error("Chat Error:", err);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botMessageId
            ? {
                ...msg,
                text: "Sorry, I'm having trouble connecting. Please try again.",
              }
            : msg
        )
      );
      setLoading(false);
    }
  };

  const handleBooking = (data: any) => {
    // This updates the local storage so the Dashboard sees the new trip
    const searches = JSON.parse(localStorage.getItem("recentSearches") || "[]");
    localStorage.setItem("recentSearches", JSON.stringify([data, ...searches]));
    navigate("/book-now", { state: { bookingData: data } });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <DashboardSidebar />
        <main className="flex-1 flex flex-col p-6">
          <Card className="flex-1 flex flex-col max-w-4xl mx-auto w-full shadow-lg border-none overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
              <div className="flex items-center gap-3">
                <Sparkles className="h-6 w-6" />
                <CardTitle>TripGo AI Assistant</CardTitle>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0 bg-slate-50">
              <ScrollArea className="flex-1 p-6 h-[60vh]" ref={scrollRef}>
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div key={m.id} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${m.sender === "user" ? "bg-blue-600 text-white" : "bg-white border text-slate-800"}`}>
                        {m.sender === "bot" ? (
                          <div className="text-sm leading-relaxed prose prose-sm max-w-none [&_h3]:text-base [&_h3]:font-bold [&_h3]:mt-3 [&_h3]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-4 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:ml-4 [&_ul]:space-y-1 [&_li]:text-sm [&_strong]:font-semibold">
                            <ReactMarkdown>{m.text}</ReactMarkdown>
                          </div>
                        ) : (
                          <p className="text-sm leading-relaxed whitespace-pre-line">{m.text}</p>
                        )}
                        {m.bookingData && (
                          <div className="mt-4 pt-4 border-t border-slate-100">
                            <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Live Deal Found:</p>
                            <Button className="w-full bg-indigo-600 hover:bg-indigo-700" onClick={() => handleBooking(m.bookingData)}>
                              <CheckCircle className="mr-2 h-4 w-4" /> 
                              Book Now
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-white border text-slate-800 p-4 rounded-2xl shadow-sm">
                        <p className="text-sm text-slate-400 animate-pulse">Thinking...</p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-4 bg-white border-t">
                <div className="flex gap-2">
                  <Input 
                    className="flex-1 border-slate-200 focus:ring-blue-500"
                    placeholder="Type your message..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !loading && handleSend()}
                    disabled={loading}
                  />
                  <Button onClick={handleSend} className="bg-blue-600 hover:bg-blue-700" disabled={loading}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Chat;