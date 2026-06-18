import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Loader2, User, MessageSquare, Trash2, ShieldAlert } from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: Date;
}

export default function AiChatAssistant({ apiKeysSet, theme = "light" }: { apiKeysSet: boolean, theme?: "light" | "dark" | "high-contrast" }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Greetings, seeker of wisdom! I am your AI Thirukkural Guru, inspired by Sage Thiruvalluvar. You may ask me any question about ancient morality, statecraft, love, or seek guidance on how to apply the 1,330 couplets of wisdom to modern life struggles. Check offline limitations in my footer.",
      timestamp: new Date(),
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to latest messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userText = inputVal.trim();
    setInputVal("");

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: userText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userText }),
      });
      const data = await res.json();
      if (data.success && data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            sender: "ai",
            text: data.reply,
            timestamp: new Date(),
          },
        ]);
      } else {
        throw new Error(data.error || "Failed context response");
      }
    } catch (err) {
      console.error("AI Chat synthesis err:", err);
      // Fallback answers for offline or connection issues
      let offlineResponse = "To seek general advice on how to improve relationships, follow truthfulness, build businesses, and navigate love, please add the GEMINI_API_KEY inside the Secrets Panel to connect my higher intelligence. Offline companion mode allows for basic local indexing in our sidebar.";
      
      const words = userText.toLowerCase();
      if (words.includes("friend") || words.includes("natpu") || words.includes("நட்பு")) {
        offlineResponse = "Regarding **Friendship (நட்பு)**, Sage Thiruvalluvar states in Chapter 79 that true friendship is not just having a laughing countenance, but stepping forward first to give timely correction. It doesn't need constant physical presence, but a shared affinity of soul (Kural 785).";
      } else if (words.includes("truth") || words.includes("meiy") || words.includes("உண்மை") || words.includes("வாய்மை")) {
        offlineResponse = "In **Truthfulness (வாய்மை - Chapter 30)**, Kural 291 states that truth is the speaking of words which are completely free from any drop of evil or harm. Even a lie can be considered truth if it results in pure, spotless benefit to a society without injuries (Kural 292).";
      } else if (words.includes("anger") || words.includes("vegam") || words.includes("சினம்")) {
        offlineResponse = "To manage **Anger (வெகுளாமை - Chapter 31)**, Kural 301 says he alone restrains anger who restrains it where it can do harm; where it cannot, what does it matter whether he restrains it or not? Anger kills your own smile and burns your relatives (Kural 305).";
      } else if (words.includes("education") || words.includes("learn") || words.includes("கல்வி")) {
        offlineResponse = "On **Education (கல்வி - Chapter 40)**, Kural 391 states: 'Learn flawlessly what you must; and having learned, let your conduct align with your learning.' Education is the only imperishable wealth a person possesses; all other wealth decays (Kural 400).";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: "ai",
          text: offlineResponse,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        sender: "ai",
        text: "The slate has been cleansed. Ask me anything about ancient Thirukkural morals, statecraft, or how to seek balance! I am ready.",
        timestamp: new Date(),
      },
    ]);
  };

  let containerClass = "bg-white border border-stone-200 shadow-xs";
  let headerClass = "border-stone-100 bg-stone-50/50";
  let titleClass = "text-stone-800";
  let subtitleClass = "text-stone-400";
  let buttonClass = "text-stone-400 hover:text-stone-600 hover:bg-stone-100";
  let viewportClass = "bg-[#FAF9F6]";
  let aiCardClass = "bg-white border-stone-200 text-stone-800";
  let userCardClass = "bg-stone-800 border-stone-800 text-stone-100";
  let loaderCardClass = "bg-white border-stone-200 text-stone-400";
  let footerClass = "border-stone-200 bg-white";
  let inputClass = "bg-stone-50 border border-stone-200 text-stone-700";
  let apiHeaderClass = "bg-stone-50 text-stone-500 border-stone-100";
  let offlineHeaderClass = "bg-amber-50 text-amber-800 border-amber-100";

  if (theme === "dark") {
    containerClass = "bg-slate-900 border border-slate-800 shadow-xl";
    headerClass = "border-slate-800 bg-slate-950/50";
    titleClass = "text-white";
    subtitleClass = "text-slate-400";
    buttonClass = "text-slate-400 hover:text-slate-200 hover:bg-slate-800";
    viewportClass = "bg-slate-950/80";
    aiCardClass = "bg-slate-900 border-slate-800 text-slate-100";
    userCardClass = "bg-amber-600 border-amber-600 text-white";
    loaderCardClass = "bg-slate-900 border-slate-800 text-slate-400";
    footerClass = "border-slate-800 bg-slate-900";
    inputClass = "bg-slate-950 border border-slate-800 text-slate-200 placeholder:text-slate-500 focus:ring-amber-500/15 focus:border-amber-500";
    apiHeaderClass = "bg-slate-950 text-emerald-400 border-slate-800";
    offlineHeaderClass = "bg-amber-500/10 text-amber-300 border-amber-553/20";
  } else if (theme === "high-contrast") {
    containerClass = "bg-black border border-yellow-405 shadow-none";
    headerClass = "border-yellow-400 bg-black";
    titleClass = "text-yellow-300";
    subtitleClass = "text-yellow-400";
    buttonClass = "text-yellow-300 hover:text-white border border-yellow-400 bg-black";
    viewportClass = "bg-black";
    aiCardClass = "bg-black border-2 border-yellow-400 text-yellow-300";
    userCardClass = "bg-yellow-400 border-2 border-yellow-400 text-black font-extrabold";
    loaderCardClass = "bg-black border border-yellow-400 text-yellow-305";
    footerClass = "border-yellow-400 bg-black";
    inputClass = "bg-black border-2 border-yellow-400 text-yellow-300 placeholder:text-yellow-500 focus:ring-yellow-400";
    apiHeaderClass = "bg-black text-yellow-300 border-yellow-400";
    offlineHeaderClass = "bg-black text-yellow-300 border-yellow-400";
  }

  return (
    <div className={`rounded-2xl flex flex-col h-[500px] ${containerClass}`}>
      {/* Scroll title */}
      <div className={`p-4 border-b flex items-center justify-between rounded-t-2xl ${headerClass}`}>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#8B0000] dark:text-amber-400 animate-pulse" />
          <div>
            <h3 className={`text-sm font-display font-semibold ${titleClass}`}>Ancient AI Moral Advisor</h3>
            <span className={`text-[10px] font-medium ${subtitleClass}`}>Chat with Valluvar-GPT</span>
          </div>
        </div>
        <button
          onClick={clearChat}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${buttonClass}`}
          title="Clear Chat Logs"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {apiKeysSet ? (
        <div className={`text-[10px] font-semibold px-4 py-2 border-b flex items-center gap-1.5 shrink-0 select-none ${apiHeaderClass}`}>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block animate-ping" />
          <span>Gemini Brain Active — Ready for advanced deep moral context reasoning.</span>
        </div>
      ) : (
        <div className={`text-[10px] font-bold px-4 py-2 border-b flex items-center gap-1.5 shrink-0 select-none ${offlineHeaderClass}`}>
          <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>Offline Chat Active — Configure GEMINI_API_KEY in Secrets for full learning answers.</span>
        </div>
      )}

      {/* Messages viewport */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin ${viewportClass}`}>
        {messages.map((m) => {
          const isAi = m.sender === "ai";
          return (
            <div
              key={m.id}
              className={`flex gap-2.5 max-w-[85%] ${isAi ? "self-start" : "self-end flex-row-reverse ml-auto"}`}
            >
              <div 
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border select-none ${
                  isAi ? "bg-[#8B0000] text-white border-[#8B0000]" : "bg-stone-850 text-stone-105 border-stone-800"
                }`}
              >
                {isAi ? "G" : <User className="w-4 h-4" />}
              </div>
              <div
                className={`p-3.5 rounded-2xl text-xs font-semibold leading-relaxed shadow-3xs border ${
                  isAi 
                    ? `${aiCardClass} rounded-tl-none` 
                    : `${userCardClass} rounded-tr-none`
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                <span className={`block text-[8px] mt-1.5 text-right font-mono ${
                  isAi ? (theme === "high-contrast" ? "text-yellow-405" : "text-stone-400") : "text-stone-300"
                }`}>
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex gap-2.5 self-start max-w-[80%] animate-pulse">
            <div className="w-7 h-7 rounded-lg bg-[#8B0000]/20 flex items-center justify-center border border-[#8B0000]/10 text-[#8B0000]">
              <Loader2 className="w-4 h-4 animate-spin text-[#8B0000]" />
            </div>
            <div className={`p-4 rounded-xl rounded-tl-none text-xs border font-medium ${loaderCardClass}`}>
              Guru is consulting ancient Tamil texts and scribes...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input controls */}
      <form onSubmit={handleSendMessage} className={`p-3 border-t rounded-b-2xl flex gap-2 ${footerClass}`}>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Ask e.g. 'How should I treat friends?' or 'What is Kural 4?'"
          className={`flex-1 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-[#8B0000]/15 focus:border-[#8B0000] ${inputClass}`}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !inputVal.trim()}
          className="bg-[#8B0000] hover:bg-[#720000] text-white p-2.5 rounded-xl transition-all disabled:opacity-30 cursor-pointer shadow-xs shrink-0 flex items-center justify-center"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
