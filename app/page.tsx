'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MoneyUniverseScene from '@/components/3d/MoneyUniverseScene';
import GlitterWarp from '@/components/ui/GlitterWarp';
import BendingMarquee from '@/components/ui/BendingMarquee';
import InteractiveCreditCard from '@/components/ui/InteractiveCreditCard';
import { formatINR } from '@/lib/utils';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Brain,
  Orbit,
  TrendingUp,
  Cpu,
  CheckCircle2,
  Lock,
  ChevronRight,
  Database,
  BarChart3,
  Bot,
  Layers,
  ArrowDownRight,
  Wallet
} from 'lucide-react';

export default function LandingPage() {
  const [isClient, setIsClient] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'ml' | 'ai'>('overview');

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] selection:bg-[#DCE5D9] selection:text-[#385B46] relative">
      {/* GLOBAL BACKGROUND CONTAINER */}
      <GlitterWarp isFixed={true} />

      <div className="relative z-10">
        <Navbar />

        {/* 1. HERO SECTION */}
        <section className="relative min-h-[86vh] flex items-center justify-center pt-24 pb-16 overflow-hidden">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10 py-10">
            <div className="max-w-3xl mx-auto space-y-6 text-center">
              {/* Tagline Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#DCE5D9] border border-[#DFE5DC] text-[#385B46] text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#C7B99A]" />
                <span>&ldquo;A bank statement that talks back.&rdquo;</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-medium font-display tracking-[-0.025em] text-[#29352D] leading-[1.08]">
                A Smarter Way to{' '}
                <span className="text-[#385B46]">
                  Understand Your Money.
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-[#5A655C] max-w-prose mx-auto leading-relaxed font-sans font-normal">
                Finora is an AI-powered financial operating system designed for Indian users. It
                transforms your raw transactions into clear behavioral insights, machine learning
                predictions, and intelligent conversational guidance.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 group"
                >
                  <span>Start Tracking Your Money</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <a
                  href="#universe-demo"
                  className="w-full sm:w-auto px-6 py-4 rounded-full bg-[#FAFCF8] hover:bg-[#DCE5D9] border border-[#DFE5DC] text-[#29352D] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <Orbit className="w-4 h-4 text-[#385B46]" />
                  <span>Explore 3D Donut Chart</span>
                </a>
              </div>

              {/* Metric Social Proof */}
              <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-4 relative overflow-hidden">
                  <div className="text-xl sm:text-2xl font-medium text-[#29352D] font-mono tabular-nums">₹1,03,000</div>
                  <div className="text-[11px] text-[#5A655C] mt-0.5">Indian (INR) Native</div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#668F70]" />
                </div>
                <div className="bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-4 relative overflow-hidden">
                  <div className="text-xl sm:text-2xl font-medium text-[#385B46] font-mono tabular-nums">3 ML Models</div>
                  <div className="text-[11px] text-[#5A655C] mt-0.5">Expense Forecasting</div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#C47D68]" />
                </div>
                <div className="bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-4 relative overflow-hidden">
                  <div className="text-xl sm:text-2xl font-medium text-[#668F70] font-mono tabular-nums">100% RLS</div>
                  <div className="text-[11px] text-[#5A655C] mt-0.5">PostgreSQL Privacy</div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#C7B99A]" />
                </div>
              </div>
            </div>
          </div>
        </section>

      {/* MOTIVATIONAL WEALTH PHILOSOPHY BENDING MARQUEE */}
      <BendingMarquee />

      {/* 2. THE PROBLEM SECTION (Section 22) */}
      <section className="py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-semibold text-[#9B5642] uppercase tracking-widest">
            The Fundamental Gap in Modern Finance
          </span>
          <h2 className="text-3xl sm:text-5xl font-medium font-display text-[#29352D] tracking-[-0.02em]">
            Most finance apps only show numbers.
            <br />
            <span className="text-[#385B46]">
              Finora explains the numbers.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#5A655C] leading-relaxed">
            A traditional banking statement gives you a lifeless summary: &ldquo;Expenses: ₹18,400&rdquo;. But it never answers why your spending surged, how much you can safely invest, or what you will spend next month.
          </p>
        </div>

        {/* Contrast Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 items-stretch">
          {/* Traditional Banking Card */}
          <InteractiveCreditCard
            variant="traditional"
            badge="TRADITIONAL BANKING APPS"
            title="Passive Data Display"
            subtitle="Static retrospective numbers with zero predictive context"
            cardNumber="•••• •••• •••• 1840"
            holderName="LEGACY BANK USER"
            expiry="09/24"
            footerNote="Users leave more confused and anxious about where their paycheck disappeared."
          >
            <div className="p-4 rounded-xl bg-[#E5EDE3] border border-[#DFE5DC] text-[#5A655C] font-mono text-xs space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span>• Total Spent:</span>
                <span className="text-[#29352D] font-semibold">₹18,400</span>
              </div>
              <div className="flex justify-between">
                <span>• Closing Balance:</span>
                <span className="text-[#29352D] font-semibold">₹71,600</span>
              </div>
              <div className="text-[#9B5642] pt-1 border-t border-[#DFE5DC]">
                ❌ No predictive forecasting or velocity
              </div>
              <div className="text-[#9B5642]">
                ❌ No conversational question-answering
              </div>
              <div className="text-[#9B5642]">
                ❌ Lifeless ledger with zero behavioral context
              </div>
            </div>
          </InteractiveCreditCard>

          {/* Finora Financial Intelligence Card */}
          <InteractiveCreditCard
            variant="finora"
            badge="FINORA FINANCIAL INTELLIGENCE"
            title="Proactive Financial OS"
            subtitle="Grounded conversational copilot & machine learning forecaster"
            cardNumber="4291 •••• •••• 9000"
            holderName="DHILIKESH // FINORA TITANIUM"
            expiry="09/30"
            footerNote="Instant clarity, explainable ML models, and actionable wealth recommendations."
          >
            <div className="p-4 rounded-xl bg-[#E5EDE3] border border-[#DFE5DC] text-xs space-y-2.5">
              <div className="text-[#385B46] font-semibold flex items-center justify-between">
                <span>&ldquo;Where did I spend the most?&rdquo;</span>
                <span className="text-[10px] font-mono text-[#385B46] font-normal">AI COPILOT</span>
              </div>
              <div className="text-[#5A655C] text-[11px]">
                → Food accounts for 42% (₹6,200). You had 1 unusual Zara spike of ₹5,600.
              </div>
              <div className="text-[#788C72] font-semibold pt-1 border-t border-[#DFE5DC] flex items-center justify-between">
                <span>&ldquo;What will I spend next month?&rdquo;</span>
                <span className="text-[10px] font-mono text-[#788C72] font-normal">ML ENGINE</span>
              </div>
              <div className="text-[#5A655C] text-[11px]">
                → Gradient Boosting ML predicts ~₹20,500 based on your 6-month velocity.
              </div>
            </div>
          </InteractiveCreditCard>
        </div>
      </section>

      {/* 3. 3D DONUT EXPENSE RING INTERACTIVE DEMO */}
      <section id="universe-demo" className="py-20 bg-[#E5EDE3]/50 border-y border-[#DFE5DC] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#DCE5D9] border border-[#DFE5DC] text-[#385B46] text-xs font-mono font-semibold">
              <Orbit className="w-3.5 h-3.5 text-[#385B46]" />
              <span>FINORA 3D DONUT EXPENSE RING</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium font-display text-[#29352D] tracking-[-0.02em]">
              See Your Spending Moves in 3D Space
            </h2>
            <p className="text-sm sm:text-base text-[#5A655C]">
              Orbit 360°, pop out category slices, and trace real-time expense ratios in Indian Rupees (₹) through your interactive 3D ring chart.
            </p>
          </div>

          {/* 3D Viewport */}
          <div className="w-full h-[580px] rounded-xl overflow-hidden border border-[#DFE5DC] bg-[#FAFCF8] relative">
            {isClient ? (
              <MoneyUniverseScene />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#385B46] font-mono text-xs">
                INITIALIZING 3D DONUT SPATIAL ENGINE...
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/universe"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAFCF8] hover:bg-[#DCE5D9] border border-[#DFE5DC] text-[#385B46] font-semibold text-xs transition-colors"
            >
              <span>Launch Fullscreen 3D Donut Experience</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. FEATURES GRID (Section 22) */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono font-semibold text-[#385B46] uppercase tracking-widest">
            Complete Product Ecosystem
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium font-display text-[#29352D] tracking-[-0.02em]">
            Designed as a True Financial Operating System
          </h2>
          <p className="text-sm text-[#5A655C]">
            Eight deeply integrated intelligence engines built to replace fragmented spreadsheet trackers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: '1. Smart Expense Tracking',
              desc: 'Seamless manual & automated ledger with Indian Rupee formatting (₹) and real-time category clustering.',
              icon: Wallet,
              color: 'text-[#385B46]',
              bg: 'bg-[#DCE5D9]',
            },
            {
              title: '2. Ask Finora AI',
              desc: 'Conversational assistant answering complex financial queries grounded strictly in your real database facts.',
              icon: Bot,
              color: 'text-[#385B46]',
              bg: 'bg-[#E5EDE3]',
            },
            {
              title: '3. ML Expense Predictions',
              desc: 'Ensemble comparing Linear Regression, Random Forest, and Gradient Boosting with MAE & RMSE metrics.',
              icon: Brain,
              color: 'text-[#788C72]',
              bg: 'bg-[#DCE5D9]',
            },
            {
              title: '4. Unusual Spending Detection',
              desc: 'Unsupervised Isolation Forest algorithm detects spending anomalies without false fraud alarms.',
              icon: ShieldCheck,
              color: 'text-[#9B5642]',
              bg: 'bg-[#E5EDE3]',
            },
            {
              title: '5. Budget Intelligence',
              desc: 'Monthly category budget caps with dynamic spend tracking and On Track / Over Budget indicators.',
              icon: BarChart3,
              color: 'text-[#668F70]',
              bg: 'bg-[#DCE5D9]',
            },
            {
              title: '6. Financial Reports & Trends',
              desc: '6-Month multi-tier cashflow trajectory, largest transactions, average spend, and velocity trends.',
              icon: TrendingUp,
              color: 'text-[#385B46]',
              bg: 'bg-[#E5EDE3]',
            },
            {
              title: '7. Milestone Goal Tracking',
              desc: 'Target savings for emergency buffers, gadgets, and trips with visual progress bars and contribution deposits.',
              icon: Layers,
              color: 'text-[#788C72]',
              bg: 'bg-[#DCE5D9]',
            },
            {
              title: '8. Bills & Subscriptions',
              desc: 'Countdown timers for upcoming OTT, rent, BESCOM power, and broadband bills with one-click paid markers.',
              icon: Cpu,
              color: 'text-[#5A655C]',
              bg: 'bg-[#E5EDE3]',
            },
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#A0B5A0] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-10 h-10 rounded-lg ${feat.bg} ${feat.color} flex items-center justify-center mb-4`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-medium font-display text-[#29352D] mb-2">{feat.title}</h3>
                  <p className="text-xs text-[#5A655C] leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HOW FINORA WORKS (Section 22) */}
      <section id="how-it-works" className="py-20 bg-[#E5EDE3]/50 border-y border-[#DFE5DC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono font-semibold text-[#668F70] uppercase tracking-widest">
              Simple 4-Step Intelligence Cycle
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium font-display text-[#29352D] tracking-[-0.02em]">
              Your Money Has a Story. Finora Helps You Read It
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {[
              {
                step: '01',
                title: 'Add Transactions',
                desc: 'Record or sync your income and expenses with automatic Indian currency formatting.',
              },
              {
                step: '02',
                title: 'Behavior Analysis',
                desc: 'Finora evaluates category proportions, recurring liabilities, and budget burn rates.',
              },
              {
                step: '03',
                title: 'AI & ML Reasoning',
                desc: 'Scikit-learn forecasts next month while Isolation Forest inspects spending outliers.',
              },
              {
                step: '04',
                title: 'Take Smarter Actions',
                desc: 'Optimize food spends, fund emergency reserves, and maintain a 78+ Financial Health Score.',
              },
            ].map((step, idx) => (
              <div
                key={idx}
                className="p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative group"
              >
                <div className="text-3xl font-medium font-mono text-[#A0B5A0] group-hover:text-[#385B46] transition-colors mb-3">
                  {step.step}
                </div>
                <h3 className="text-base font-medium font-display text-[#29352D] mb-2">{step.title}</h3>
                <p className="text-xs text-[#5A655C] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CONVERSATIONAL AI PREVIEW SECTION (Section 22) */}
      <section id="ai-preview" className="py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-6 border-b border-[#DFE5DC]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCE5D9] text-[#385B46] text-xs font-mono font-semibold mb-2">
                <Bot className="w-4 h-4" />
                <span>HYBRID AI REASONING LAYER</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium font-display text-[#29352D]">
                Conversational Financial Intelligence
              </h2>
              <p className="text-xs sm:text-sm text-[#5A655C] mt-1">
                Zero fabricated facts. Every answer is grounded in your live PostgreSQL ledger.
              </p>
            </div>

            <Link
              href="/ai"
              className="px-5 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs transition-colors shrink-0"
            >
              Try Live AI Assistant
            </Link>
          </div>

          {/* Simulated Dialogue */}
          <div className="space-y-4">
            {/* User */}
            <div className="flex gap-3 max-w-lg ml-auto flex-row-reverse">
              <div className="w-8 h-8 rounded-lg bg-[#385B46] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                You
              </div>
              <div className="p-3.5 rounded-xl bg-[#385B46] text-white text-xs sm:text-sm rounded-tr-none">
                Where am I spending the most this month? Can I reduce it?
              </div>
            </div>

            {/* Finora AI */}
            <div className="flex gap-3 max-w-xl mr-auto">
              <div className="w-8 h-8 rounded-lg bg-[#DCE5D9] border border-[#DFE5DC] text-[#385B46] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-xl bg-[#E5EDE3] border border-[#DFE5DC] text-[#29352D] text-xs sm:text-sm rounded-tl-none space-y-2">
                <p>
                  Your highest spending category this month is <strong>Food at ₹6,200</strong>, representing <strong>34%</strong> of your total expenditures. Your next highest is Shopping at ₹5,600.
                </p>
                <p className="text-[#5A655C] text-xs border-t border-[#DFE5DC] pt-2">
                  💡 <strong>Actionable Tip:</strong> Consolidating dinner deliveries via weekly bulk pantry deliveries could easily save ₹1,400, bringing you back below your ₹8,000 food budget cap.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION (Section 22 & 46) */}
      <section className="py-24 text-center px-4 relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <h2 className="text-3xl sm:text-5xl font-medium font-display text-[#29352D] tracking-[-0.02em]">
            &ldquo;Understand your money before your money controls you.&rdquo;
          </h2>
          <p className="text-base text-[#5A655C] max-w-prose mx-auto">
            Join Finora today. Turn raw transactions into intelligent predictions, clear insights, and financial peace of mind.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>Launch Finora Platform</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-4 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-[#29352D] font-semibold text-sm transition-colors"
            >
              Sign In to Your Workspace
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#DFE5DC] bg-[#E5EDE3] py-12 text-xs text-[#5A655C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#385B46] flex items-center justify-center font-bold text-white text-xs">
              F
            </div>
            <div>
              <span className="font-semibold font-display text-sm text-[#29352D]">FINORA</span>
              <p className="text-[10px] text-[#5A655C]">AI-Powered Personal Finance Operating System</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link href="/dashboard" className="hover:text-[#29352D]">Dashboard</Link>
            <Link href="/transaction" className="hover:text-[#29352D]">Transactions</Link>
            <Link href="/reports" className="hover:text-[#29352D]">Reports</Link>
            <Link href="/predictions" className="hover:text-[#29352D]">ML Predictions</Link>
            <Link href="/ai" className="hover:text-[#29352D]">Ask Finora AI</Link>
            <Link href="/universe" className="hover:text-[#29352D]">3D Universe</Link>
            <Link href="/settings" className="hover:text-[#29352D]">Settings</Link>
          </div>

          <p className="text-[11px] font-mono text-[#5A655C]">
            © 2026 FINORA. All Indian currency metrics formatted in ₹ INR.
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}
