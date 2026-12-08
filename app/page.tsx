'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import HeroScene from '@/components/3d/HeroScene';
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
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] selection:bg-[#DBEAFE] selection:text-[#1D4ED8] relative">
      {/* GLOBAL FULL WEBSITE BACKGROUND MOTION (GLITTER WARP) */}
      <GlitterWarp
        isFixed={true}
        speed={0.8}
        particleCount={300}
        warpFactor={1.15}
        colors={['#2563EB', '#0284C7', '#059669', '#D97706', '#4F46E5', '#1D4ED8']}
      />

      <div className="relative z-10">
        <Navbar />

        {/* 1. HERO SECTION WITH 3D DONUT EXPENSE RING */}
        <section className="relative min-h-screen flex items-center justify-center pt-20 pb-16 overflow-hidden">
          {/* Ambient atmospheric glows */}
          <div className="absolute top-1/4 -left-48 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-1/3 -right-48 w-96 h-96 bg-[#0284C7]/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-10 left-1/3 w-80 h-80 bg-[#D97706]/5 rounded-full blur-[140px] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 py-10">
            {/* Left Text Column (6 cols) */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              {/* Tagline Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-semibold backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-ping" />
                <span>&ldquo;A bank statement that talks back.&rdquo;</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-[#111827] leading-[1.1]">
                A Smarter Way to{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] via-[#0284C7] to-[#1D4ED8]">
                  Understand Your Money.
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-[#4B5563] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Finora is an AI-powered financial operating system designed for Indian users. It
                transforms your raw transactions into clear behavioral insights, machine learning
                predictions, and intelligent conversational guidance.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-xl shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
                >
                  <span>Start Tracking Your Money</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <a
                  href="#universe-demo"
                  className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-[#FFFFFF] hover:bg-[#F9FAFB] border border-[#E5E7EB] text-[#111827] font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Orbit className="w-4 h-4 text-[#2563EB]" />
                  <span>Explore 3D Donut Chart</span>
                </a>
              </div>

              {/* Metric Social Proof */}
              <div className="pt-6 border-t border-[#E5E7EB] grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-[#111827] font-mono">₹1,03,000</div>
                  <div className="text-[11px] text-[#6B7280]">Indian (INR) Native</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-[#2563EB] font-mono">3 ML Models</div>
                  <div className="text-[11px] text-[#6B7280]">Expense Forecasting</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-[#059669] font-mono">100% RLS</div>
                  <div className="text-[11px] text-[#6B7280]">PostgreSQL Privacy</div>
                </div>
              </div>
            </div>

            {/* Right 3D Viewport Column (6 cols) */}
            <div className="lg:col-span-6 h-[460px] sm:h-[560px] w-full relative">
              <div className="w-full h-full rounded-3xl overflow-hidden border border-[#E5E7EB] bg-gradient-radial from-[#FFFFFF] via-[#F9FAFB] to-[#EFF6FF] shadow-[0_4px_16px_rgba(17,24,39,0.08)] relative">
                {isClient ? (
                  <HeroScene />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#2563EB] font-mono text-xs">
                    INITIALIZING 3D ENGINE...
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

      {/* MOTIVATIONAL WEALTH PHILOSOPHY BENDING MARQUEE */}
      <BendingMarquee />

      {/* 2. THE PROBLEM SECTION (Section 22) */}
      <section className="py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-mono font-bold text-[#DC2626] uppercase tracking-widest">
            The Fundamental Gap in Modern Finance
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-[#111827] tracking-tight">
            Most finance apps only show numbers.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-[#0284C7]">
              Finora explains the numbers.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
            A traditional banking statement gives you a lifeless summary: &ldquo;Expenses: ₹18,400&rdquo;. But it never answers why your spending surged, how much you can safely invest, or what you will spend next month.
          </p>
        </div>

        {/* Contrast Cards with React Bits 3D Credit Card Effect */}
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
            <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#FECACA] text-[#4B5563] font-mono text-xs space-y-2">
              <div className="flex justify-between">
                <span>• Total Spent:</span>
                <span className="text-[#111827] font-bold">₹18,400</span>
              </div>
              <div className="flex justify-between">
                <span>• Closing Balance:</span>
                <span className="text-[#111827] font-bold">₹71,600</span>
              </div>
              <div className="text-[#DC2626] pt-1 border-t border-[#FECACA]">
                ❌ No predictive forecasting or velocity
              </div>
              <div className="text-[#DC2626]">
                ❌ No conversational question-answering
              </div>
              <div className="text-[#DC2626]">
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
            <div className="p-4 rounded-xl bg-[#F9FAFB] border border-[#BFDBFE] text-xs space-y-2.5 shadow-sm">
              <div className="text-[#2563EB] font-semibold flex items-center justify-between">
                <span>&ldquo;Where did I spend the most?&rdquo;</span>
                <span className="text-[10px] font-mono text-[#2563EB] font-normal">AI COPILOT</span>
              </div>
              <div className="text-[#4B5563] text-[11px]">
                → Food accounts for 42% (₹6,200). You had 1 unusual Zara spike of ₹5,600.
              </div>
              <div className="text-[#D97706] font-semibold pt-1 border-t border-[#E5E7EB] flex items-center justify-between">
                <span>&ldquo;What will I spend next month?&rdquo;</span>
                <span className="text-[10px] font-mono text-[#D97706] font-normal">ML ENGINE</span>
              </div>
              <div className="text-[#4B5563] text-[11px]">
                → Gradient Boosting ML predicts ~₹20,500 based on your 6-month velocity.
              </div>
            </div>
          </InteractiveCreditCard>
        </div>
      </section>

      {/* 3. 3D DONUT EXPENSE RING INTERACTIVE DEMO */}
      <section id="universe-demo" className="py-20 bg-[#FFFFFF]/80 border-y border-[#E5E7EB] relative overflow-hidden backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-mono font-bold">
              <Orbit className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>FINORA 3D DONUT EXPENSE RING</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#111827] tracking-tight">
              See Your Spending Moves in 3D Space
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563]">
              Orbit 360°, pop out category slices, and trace real-time expense ratios in Indian Rupees (₹) through your interactive 3D ring chart.
            </p>
          </div>

          {/* 3D Viewport */}
          <div className="w-full h-[580px] rounded-3xl overflow-hidden border border-[#E5E7EB] bg-[#F5F6F8] shadow-[0_4px_16px_rgba(17,24,39,0.06)] relative">
            {isClient ? (
              <MoneyUniverseScene />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#2563EB] font-mono text-xs">
                INITIALIZING 3D DONUT SPATIAL ENGINE...
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/universe"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#2563EB] font-bold text-xs transition-all shadow-sm"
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
          <span className="text-xs font-mono font-bold text-[#2563EB] uppercase tracking-widest">
            Complete Product Ecosystem
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-[#111827] tracking-tight">
            Designed as a True Financial Operating System
          </h2>
          <p className="text-sm text-[#4B5563]">
            Eight deeply integrated intelligence engines built to replace fragmented spreadsheet trackers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: '1. Smart Expense Tracking',
              desc: 'Seamless manual & automated ledger with Indian Rupee formatting (₹) and real-time category clustering.',
              icon: Wallet,
              color: 'text-[#2563EB]',
              bg: 'bg-[#EFF6FF]',
            },
            {
              title: '2. Ask Finora AI',
              desc: 'Conversational assistant answering complex financial queries grounded strictly in your real database facts.',
              icon: Bot,
              color: 'text-[#1D4ED8]',
              bg: 'bg-[#DBEAFE]',
            },
            {
              title: '3. ML Expense Predictions',
              desc: 'Ensemble comparing Linear Regression, Random Forest, and Gradient Boosting with MAE & RMSE metrics.',
              icon: Brain,
              color: 'text-[#D97706]',
              bg: 'bg-[#FFFBEB]',
            },
            {
              title: '4. Unusual Spending Detection',
              desc: 'Unsupervised Isolation Forest algorithm detects spending anomalies without false fraud alarms.',
              icon: ShieldCheck,
              color: 'text-[#DC2626]',
              bg: 'bg-[#FEF2F2]',
            },
            {
              title: '5. Budget Intelligence',
              desc: 'Monthly category budget caps with dynamic spend tracking and On Track / Over Budget indicators.',
              icon: BarChart3,
              color: 'text-[#059669]',
              bg: 'bg-[#ECFDF5]',
            },
            {
              title: '6. Financial Reports & Trends',
              desc: '6-Month multi-tier cashflow trajectory, largest transactions, average spend, and velocity trends.',
              icon: TrendingUp,
              color: 'text-[#0284C7]',
              bg: 'bg-[#E0F2FE]',
            },
            {
              title: '7. Milestone Goal Tracking',
              desc: 'Target savings for emergency buffers, gadgets, and trips with visual progress bars and contribution deposits.',
              icon: Layers,
              color: 'text-[#4F46E5]',
              bg: 'bg-[#EEF2FF]',
            },
            {
              title: '8. Bills & Subscriptions',
              desc: 'Countdown timers for upcoming OTT, rent, BESCOM power, and broadband bills with one-click paid markers.',
              icon: Cpu,
              color: 'text-[#D97706]',
              bg: 'bg-[#FFFBEB]',
            },
          ].map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D1D5DB] hover:scale-[1.02] transition-all shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`w-10 h-10 rounded-xl ${feat.bg} ${feat.color} flex items-center justify-center mb-4`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#111827] mb-2">{feat.title}</h3>
                  <p className="text-xs text-[#4B5563] leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. HOW FINORA WORKS (Section 22) */}
      <section id="how-it-works" className="py-20 bg-[#FFFFFF]/80 border-y border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono font-bold text-[#059669] uppercase tracking-widest">
              Simple 4-Step Intelligence Cycle
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#111827] tracking-tight">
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
                className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] relative group shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
              >
                <div className="text-3xl font-black font-mono text-[#2563EB]/30 group-hover:text-[#2563EB] transition-colors mb-3">
                  {step.step}
                </div>
                <h3 className="text-base font-bold text-[#111827] mb-2">{step.title}</h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CONVERSATIONAL AI PREVIEW SECTION (Section 22) */}
      <section id="ai-preview" className="py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-[#FFFFFF] border border-[#BFDBFE] shadow-[0_4px_16px_rgba(17,24,39,0.06)] relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-6 border-b border-[#E5E7EB]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-mono font-bold mb-2">
                <Bot className="w-4 h-4" />
                <span>HYBRID AI REASONING LAYER</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">
                Conversational Financial Intelligence
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                Zero fabricated facts. Every answer is grounded in your live PostgreSQL ledger.
              </p>
            </div>

            <Link
              href="/ai"
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white font-bold text-xs hover:bg-[#1D4ED8] transition-all shrink-0"
            >
              Try Live AI Assistant
            </Link>
          </div>

          {/* Simulated Dialogue */}
          <div className="space-y-4">
            {/* User */}
            <div className="flex gap-3 max-w-lg ml-auto flex-row-reverse">
              <div className="w-8 h-8 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                You
              </div>
              <div className="p-3.5 rounded-2xl bg-[#2563EB] text-white text-xs sm:text-sm rounded-tr-none">
                Where am I spending the most this month? Can I reduce it?
              </div>
            </div>

            {/* Finora AI */}
            <div className="flex gap-3 max-w-xl mr-auto">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-md">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] text-[#111827] text-xs sm:text-sm rounded-tl-none space-y-2">
                <p>
                  Your highest spending category this month is <strong>Food at ₹6,200</strong>, representing <strong>34%</strong> of your total expenditures. Your next highest is Shopping at ₹5,600.
                </p>
                <p className="text-[#4B5563] text-xs border-t border-[#E5E7EB] pt-2">
                  💡 <strong>Actionable Tip:</strong> Consolidating dinner deliveries via weekly bulk pantry deliveries could easily save ₹1,400, bringing you back below your ₹8,000 food budget cap.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION (Section 22 & 46) */}
      <section className="py-24 text-center px-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <h2 className="text-3xl sm:text-5xl font-black text-[#111827] tracking-tight">
            &ldquo;Understand your money before your money controls you.&rdquo;
          </h2>
          <p className="text-base text-[#4B5563] max-w-xl mx-auto">
            Join Finora today. Turn raw transactions into intelligent predictions, clear insights, and financial peace of mind.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-xl shadow-[#2563EB]/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span>Launch Finora Platform</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#D1D5DB] text-[#111827] font-semibold text-sm transition-all shadow-sm"
            >
              Sign In to Your Workspace
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E5E7EB] bg-[#FFFFFF] py-12 text-xs text-[#6B7280]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center font-bold text-white text-xs">
              F
            </div>
            <div>
              <span className="font-extrabold text-sm text-[#111827]">FINORA</span>
              <p className="text-[10px] text-[#6B7280]">AI-Powered Personal Finance Operating System</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link href="/dashboard" className="hover:text-[#111827]">Dashboard</Link>
            <Link href="/transaction" className="hover:text-[#111827]">Transactions</Link>
            <Link href="/reports" className="hover:text-[#111827]">Reports</Link>
            <Link href="/predictions" className="hover:text-[#111827]">ML Predictions</Link>
            <Link href="/ai" className="hover:text-[#111827]">Ask Finora AI</Link>
            <Link href="/universe" className="hover:text-[#111827]">3D Universe</Link>
            <Link href="/settings" className="hover:text-[#111827]">Settings</Link>
          </div>

          <p className="text-[11px] font-mono text-[#6B7280]">
            © 2026 FINORA. All Indian currency metrics formatted in ₹ INR.
          </p>
        </div>
      </footer>
      </div>
    </div>
  );
}
