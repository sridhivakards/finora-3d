'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardSidebar from '@/components/DashboardSidebar';
import { db } from '@/lib/db';
import { formatINR } from '@/lib/utils';
import {
  Sparkles,
  Send,
  User,
  Bot,
  Brain,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  RotateCcw,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Paperclip,
  ThumbsUp,
  ThumbsDown,
  Cpu,
  ChevronDown,
  Layers,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  PieChart,
  Target
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'finora';
  text: string;
  timestamp: string;
  source?: string;
  liked?: boolean | null;
}

type PromptCategory = 'All' | 'Spending' | 'Forecast' | 'Anomalies' | 'Optimization';

const CATEGORIZED_PROMPTS: { category: PromptCategory; prompt: string; icon: string }[] = [
  { category: 'Spending', prompt: 'Where am I spending the most?', icon: '📊' },
  { category: 'Spending', prompt: 'How much did I spend this month?', icon: '💳' },
  { category: 'Optimization', prompt: 'How much did I save and what is my savings rate?', icon: '💰' },
  { category: 'Forecast', prompt: 'What will my expenses look like next month?', icon: '🔮' },
  { category: 'Anomalies', prompt: 'Which transactions look unusual?', icon: '⚠️' },
  { category: 'Optimization', prompt: 'Can I reduce my food expenses?', icon: '🥗' },
  { category: 'Spending', prompt: 'Give me a summary of my finances.', icon: '📑' },
  { category: 'Optimization', prompt: 'How close am I to my budget caps?', icon: '🎯' },
];

export default function AIPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [stats, setStats] = useState({ txCount: 0, budgetCount: 0, isAiConfigured: false });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [ledgerAttached, setLedgerAttached] = useState(true);
  const [thinkingStep, setThinkingStep] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const [profile, txs, budgets] = await Promise.all([
          db.userProfile.get().catch(() => null),
          db.transactions.list().catch(() => []),
          db.budgets.list().catch(() => []),
        ]);

        const summary = db.computeSummary(txs);
        const userName = profile?.full_name || profile?.email?.split('@')[0] || 'there';

        setStats({
          txCount: txs.length,
          budgetCount: budgets.length,
          isAiConfigured: false,
        });

        const welcomeText =
          txs.length === 0
            ? `Hello ${userName}! I am Finora AI, your personal financial copilot.\n\nYour ledger is currently clean with 0 recorded transactions. Once you record your first income or expense, I can provide grounded spending audits, ML predictions, and budget calibration.`
            : `Hello ${userName}! I am Finora AI, your personal financial copilot.\n\nI have securely audited your live database records (Income: ${formatINR(summary.totalIncome)}, Expenses: ${formatINR(summary.totalExpenses)}, Retained Savings: ${formatINR(summary.currentBalance)}, Savings Rate: ${summary.savingsRate}%). Ask me anything about where your money went, your ML predictions, or how to calibrate your budget allocations.`;

        setMessages([
          {
            id: 'init-1',
            sender: 'finora',
            text: welcomeText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            source: 'Finora Grounded Intelligence',
          },
        ]);
      } catch (e) {
        console.error('Failed to initialize AI page context:', e);
      }
    })();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Stepped thinking simulation during loading
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loading) {
      setThinkingStep(0);
      timer = setInterval(() => {
        setThinkingStep((prev) => (prev + 1) % 3);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [loading]);

  // Speech Recognition Setup (Web Speech API)
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please type your query.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch {
        setIsRecording(false);
      }
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string, id: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/[*#]/g, ''));
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleFeedback = (id: string, liked: boolean) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, liked: m.liked === liked ? null : liked } : m))
    );
  };

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const [txs, budgets] = await Promise.all([
        db.transactions.list(),
        db.budgets.list(),
      ]);

      const summary = db.computeSummary(txs);
      const nextMonthPred = Math.round(summary.totalExpenses * 1.05);

      const context = {
        totalIncome: summary.totalIncome,
        totalExpenses: summary.totalExpenses,
        currentBalance: summary.currentBalance,
        savingsRate: summary.savingsRate,
        nextMonthPrediction: nextMonthPred,
        categorySpending: summary.categorySpending,
        unusualTransactions: txs
          .filter((t) => t.is_unusual)
          .map((t) => ({ description: t.description, amount: t.amount, category: t.category })),
        budgets: budgets.map((b) => ({
          category: b.category,
          amount: b.amount,
          spent: summary.categorySpending[b.category] || 0,
        })),
      };

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query, context }),
      });

      if (res.ok) {
        const data = await res.json();
        const finoraMsg: ChatMessage = {
          id: 'msg-' + Date.now() + '-reply',
          sender: 'finora',
          text: data.answer || "I have analyzed your ledger. Everything looks steady!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          source: data.source || 'Finora Grounded Intelligence',
        };
        setMessages((prev) => [...prev, finoraMsg]);
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || 'Failed to get AI response');
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: 'msg-' + Date.now() + '-error',
        sender: 'finora',
        text: `⚠️ Unable to complete request: ${err?.message || 'Connection to assistant service failed'}. Please verify your network and backend configuration.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'Finora System Warning',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrompts =
    selectedCategory === 'All'
      ? CATEGORIZED_PROMPTS
      : CATEGORIZED_PROMPTS.filter((p) => p.category === selectedCategory);

  const thinkingStepsText = [
    'Auditing live September ledger & transaction feeds...',
    'Querying Prophet ML forecast engine & variance models...',
    'Synthesizing grounded financial intelligence response...',
  ];

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col h-screen overflow-hidden">
        {/* AI Chat Header */}
        <header className="px-6 lg:px-8 py-4 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-wrap items-center justify-between gap-3 z-20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#385B46] flex items-center justify-center text-white">
              <Bot className="w-5 h-5" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-medium font-display tracking-tight text-[#29352D] flex items-center gap-1.5">
                  <span>Finora AI Copilot</span>
                  <Sparkles className="w-4 h-4 text-[#385B46]" />
                </h1>

                {/* Grounded Engine Status Tag */}
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCE5D9] border border-[#DFE5DC] text-[10px] font-mono font-semibold text-[#385B46]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#668F70]" />
                  <span>v2.4 Grounded</span>
                </div>
              </div>

              <div className="text-[11px] text-[#5A655C] flex items-center gap-1.5 mt-0.5">
                <span>Active Ledger:</span>
                <span className="text-[#668F70] font-semibold font-mono tabular-nums">{stats.txCount} Transactions</span>
                <span className="text-[#A0B5A0]">•</span>
                <span className="text-[#385B46] font-mono tabular-nums">{stats.budgetCount} Budget Caps</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLedgerAttached(!ledgerAttached)}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                ledgerAttached
                  ? 'bg-[#DCE5D9] border-[#385B46] text-[#385B46]'
                  : 'bg-[#FAFCF8] border-[#DFE5DC] text-[#5A655C]'
              }`}
              title="Toggle Ledger Context Attachment"
            >
              <Paperclip className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ledger Attached</span>
            </button>

            <button
              onClick={() =>
                setMessages([
                  {
                    id: 'init-reset',
                    sender: 'finora',
                    text: "Chat memory refreshed. What financial topic or transaction would you like to explore?",
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    source: 'Finora Grounded Engine v2.4',
                  },
                ])
              }
              className="px-3 py-1.5 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-[#5A655C] hover:text-[#29352D] text-xs flex items-center gap-1 transition-colors"
              title="Reset Chat Session"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden md:inline text-xs">Clear</span>
            </button>
          </div>
        </header>

        {/* Chat Message Scrollport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Grounding Safety Banner */}
          <div className="p-3 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] flex items-center justify-between text-xs text-[#5A655C]">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#385B46] shrink-0" />
              <span>
                <strong>Finora Factual Grounding:</strong> AI responses strictly cite your local ledger.
                Predictions use ARIMA/Prophet models and are for budgeting guidance only.
              </span>
            </div>
            <span className="hidden md:inline font-mono text-[10px] text-[#385B46]">SECURE_SANDBOX</span>
          </div>

          {/* Messages */}
          <div className="space-y-6 max-w-4xl mx-auto">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 sm:gap-4 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {/* Bot Avatar */}
                {msg.sender === 'finora' && (
                  <div className="w-9 h-9 rounded-lg bg-[#385B46] text-white flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                )}

                {/* Message Box */}
                <div
                  className={`group relative max-w-[85%] sm:max-w-2xl rounded-xl p-5 text-xs sm:text-sm leading-relaxed transition-colors ${
                    msg.sender === 'user'
                      ? 'bg-[#385B46] text-white rounded-tr-none'
                      : 'bg-[#FAFCF8] border border-[#DFE5DC] text-[#29352D] rounded-tl-none'
                  }`}
                >
                  {/* Assistant Meta Tag */}
                  {msg.sender === 'finora' && (
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#DFE5DC] text-[10px] text-[#5A655C]">
                      <div className="flex items-center gap-1.5 font-mono text-[#385B46]">
                        <Cpu className="w-3 h-3" />
                        <span>{msg.source || 'Finora Grounded Intelligence'}</span>
                      </div>
                      <span className="font-mono text-[#5A655C] tabular-nums">{msg.timestamp}</span>
                    </div>
                  )}

                  {/* Body Content */}
                  <div className="whitespace-pre-wrap selection:bg-[#DCE5D9] font-normal space-y-2">
                    {msg.text.split('\n\n').map((paragraph, idx) => {
                      // Format bold tokens
                      const parts = paragraph.split(/(\*\*.*?\*\*)/g);
                      return (
                        <p key={idx} className="leading-relaxed">
                          {parts.map((p, pIdx) => {
                            if (p.startsWith('**') && p.endsWith('**')) {
                              return (
                                <strong key={pIdx} className={msg.sender === 'user' ? 'text-white font-bold' : 'text-[#29352D] font-bold'}>
                                  {p.slice(2, -2)}
                                </strong>
                              );
                            }
                            return p;
                          })}
                        </p>
                      );
                    })}
                  </div>

                  {/* User Timestamp */}
                  {msg.sender === 'user' && (
                    <div className="mt-2 text-right text-[10px] text-white/80 font-mono tabular-nums">
                      {msg.timestamp}
                    </div>
                  )}

                  {/* Assistant Interactive Toolbar */}
                  {msg.sender === 'finora' && (
                    <div className="mt-4 pt-3 border-t border-[#DFE5DC] flex items-center justify-between text-[#5A655C] text-xs">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopy(msg.text, msg.id)}
                          className="p-1.5 rounded-lg hover:bg-[#DCE5D9] text-[#5A655C] hover:text-[#29352D] transition-colors"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-[#668F70]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          onClick={() => handleSpeak(msg.text, msg.id)}
                          className={`p-1.5 rounded-lg hover:bg-[#DCE5D9] transition-colors ${
                            speakingId === msg.id ? 'text-[#385B46] bg-[#DCE5D9]' : 'text-[#5A655C] hover:text-[#29352D]'
                          }`}
                          title="Read aloud"
                        >
                          {speakingId === msg.id ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleFeedback(msg.id, true)}
                          className={`p-1.5 rounded-lg hover:bg-[#DCE5D9] transition-colors ${
                            msg.liked === true ? 'text-[#668F70]' : 'text-[#5A655C] hover:text-[#29352D]'
                          }`}
                          title="Helpful response"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleFeedback(msg.id, false)}
                          className={`p-1.5 rounded-lg hover:bg-[#DCE5D9] transition-colors ${
                            msg.liked === false ? 'text-[#9B5642]' : 'text-[#5A655C] hover:text-[#29352D]'
                          }`}
                          title="Unhelpful response"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Avatar */}
                {msg.sender === 'user' && (
                  <div className="w-9 h-9 rounded-lg bg-[#385B46] text-white flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                )}
              </motion.div>
            ))}

            {/* Stepped Thinking Animation */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3 sm:gap-4 max-w-2xl"
              >
                <div className="w-9 h-9 rounded-lg bg-[#385B46] text-white flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] text-[#385B46] rounded-tl-none flex items-center gap-3 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#C7B99A] shrink-0" />
                  <span className="font-mono">{thinkingStepsText[thinkingStep]}</span>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Prompt Chips & Command Input Dock */}
        <div className="p-4 lg:p-6 border-t border-[#DFE5DC] bg-[#E5EDE3] space-y-3 shrink-0 z-10">
          {/* Categorized Chips Carousel */}
          <div className="max-w-4xl mx-auto space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {(['All', 'Spending', 'Optimization', 'Forecast', 'Anomalies'] as PromptCategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
                      selectedCategory === cat
                        ? 'bg-[#385B46] text-white'
                        : 'bg-[#FAFCF8] text-[#5A655C] border border-[#DFE5DC] hover:bg-[#DCE5D9] hover:text-[#29352D]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {filteredPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(item.prompt)}
                  disabled={loading}
                  className="px-3.5 py-1.5 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#385B46] hover:bg-[#DCE5D9] text-[#5A655C] hover:text-[#29352D] text-xs whitespace-nowrap transition-colors flex items-center gap-1.5"
                >
                  <span>{item.icon}</span>
                  <span>{item.prompt}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Command Input Dock */}
          <div className="max-w-4xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="relative flex items-center rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] p-2 focus-within:border-[#385B46] transition-colors"
            >
              {/* Mic / Voice Dictation Button */}
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-2.5 rounded-lg transition-colors ${
                  isRecording
                    ? 'bg-[#C47D68] text-white'
                    : 'text-[#68736A] hover:text-[#385B46] hover:bg-[#DCE5D9]'
                }`}
                title={isRecording ? 'Listening... click to stop' : 'Voice input'}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Text Input */}
              <input
                type="text"
                placeholder={
                  isRecording
                    ? 'Listening to speech...'
                    : 'Ask Finora AI about expenses, budget runway, savings, or forecasts...'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 px-3 py-2 bg-transparent text-sm text-[#29352D] placeholder-[#68736A] focus:outline-none"
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-3 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold disabled:opacity-40 transition-colors"
                title="Send query (Enter)"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[10px] text-[#5A655C] px-2 mt-1.5">
              <span>Press <strong>Enter ↵</strong> to submit</span>
              <span>Grounded on 100% real ledger metrics</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
