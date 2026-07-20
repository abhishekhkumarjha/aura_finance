import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  RefreshCw, 
  ArrowUpRight, 
  HelpCircle,
  TrendingDown,
  DollarSign
} from "lucide-react";
import { UserRole } from "../types.js";

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

interface CopilotViewProps {
  role: UserRole;
  onSendCopilotMessage: (msg: string, history: Message[]) => Promise<string>;
  initialQuery?: string;
  onClearQuery?: () => void;
}

export default function CopilotView({
  role,
  onSendCopilotMessage,
  initialQuery,
  onClearQuery
}: CopilotViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: "Welcome to AuraFinance Executive AI Advisory. I am your fully grounded Copilot. I have analyzed your live corporate ledgers, departmental operational budgets, active invoices, and compliance risk parameters for July 2026. How can I assist you with CFO forecasting or cybersecurity audits today?" }
  ]);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Suggested Prompts
  const suggestions = [
    { text: "Why did expenses increase this month?", query: "Analyze my recent expenses and explain the major drivers for expense increases." },
    { text: "Predict next month's revenue", query: "Predict next month's revenue margins based on outstanding invoices and MRR contract status." },
    { text: "Which department overspent?", query: "Review my department budgets and tell me who overspent, by how much, and how to fix it." },
    { text: "How can I reduce corporate costs?", query: "Suggest 3 high-impact cost reduction opportunities across my operations and infrastructure." }
  ];

  // Auto-fill from dashboard navigation quick queries
  useEffect(() => {
    if (initialQuery) {
      handleDirectSend(initialQuery);
      if (onClearQuery) onClearQuery();
    }
  }, [initialQuery]);

  // Scroll to bottom on message updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleDirectSend = async (queryText: string) => {
    if (!queryText.trim() || loading) return;

    const userMsg: Message = { role: 'user', text: queryText };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Package conversation history to keep the advisor contextual
      const responseText = await onSendCopilotMessage(queryText, messages);
      setMessages(prev => [...prev, { role: 'assistant', text: responseText }]);
    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'assistant', text: `⚠️ CFO Copilot is currently offline: ${e.message || "Timeout error"}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    const q = userInput;
    setUserInput("");
    handleDirectSend(q);
  };

  return (
    <div id="ai-copilot-panel" className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-210px)] min-h-[500px]">
      
      {/* LEFT PANEL: Advisory Suggestions */}
      <div className="lg:col-span-1 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between h-full">
        <div className="space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
              CFO Quick Advisor
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Select a template to query AI models grounded directly in July 2026 ledgers.</p>
          </div>

          <div className="space-y-2">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleDirectSend(s.query)}
                disabled={loading}
                className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-emerald-500/30 hover:bg-emerald-50/20 text-xs font-semibold text-slate-700 hover:text-slate-900 transition duration-150 cursor-pointer block"
              >
                {s.text}
              </button>
            ))}
          </div>
        </div>

        {/* Advisory footnote */}
        <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-2 text-[10px] text-slate-500 leading-relaxed">
          <p className="font-bold text-slate-700 uppercase tracking-wide text-[9px] flex items-center gap-1">
            <Bot className="w-3.5 h-3.5 text-slate-500" />
            Advisory Footnote
          </p>
          <p>
            AI recommendations are projections intended to augment executive decision workflows. Confirm final asset relocations and tax filings with certified accounting advisors.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL: Chat Terminal */}
      <div className="lg:col-span-3 bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col justify-between overflow-hidden h-full">
        
        {/* Terminal Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="font-bold text-slate-950 text-xs">Grounded Copilot Engine</span>
          </div>
          <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100 uppercase">
            Model: Gemini-3.5-flash
          </span>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[calc(100vh-380px)]">
          {messages.map((m, idx) => {
            const isAI = m.role === 'assistant';
            return (
              <div 
                key={idx} 
                className={`flex gap-3 max-w-[85%] ${isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
                  isAI 
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                    : 'bg-slate-900 border-slate-800 text-slate-100'
                }`}>
                  {isAI ? <Bot className="w-4 h-4" /> : <span className="font-bold text-xs uppercase">{role[0]}{role[1]}</span>}
                </div>

                {/* Bubble message */}
                <div className={`p-4 rounded-2xl space-y-1.5 text-xs shadow-xs leading-relaxed ${
                  isAI 
                    ? 'bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none' 
                    : 'bg-emerald-600 text-white rounded-tr-none'
                }`}>
                  <div className="font-bold text-[10px] opacity-60 uppercase tracking-wide">
                    {isAI ? "AuraFinance AI Advisor" : `${role}`}
                  </div>
                  {/* Handle formatting basics */}
                  <div className="whitespace-pre-line prose max-w-none text-xs">
                    {m.text}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-[85%] mr-auto">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 animate-spin">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-slate-500 text-xs rounded-tl-none animate-pulse flex items-center gap-2">
                🤖 Advisor is auditing financial logs...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Form Input bar */}
        <form onSubmit={handleFormSubmit} className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50/40">
          <input
            type="text"
            required
            placeholder="Ask anything about budgets, costs, or projections (e.g. 'predict August profit margin')"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading || !userInput.trim()}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer shadow-md shadow-emerald-600/10"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
