'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardSidebar from '@/components/DashboardSidebar';
import { db } from '@/lib/db';
import { formatINR, formatDate } from '@/lib/utils';
import { FinancialGoal } from '@/lib/types';
import {
  Target,
  Plus,
  TrendingUp,
  Calendar,
  Sparkles,
  CheckCircle2,
  X,
  CreditCard,
  Gift,
  Award,
  Zap,
  ArrowRight,
  Flame,
  ShieldCheck,
  ChevronRight,
  Trash2,
  Compass,
  Laptop,
  Plane,
  Home,
  Car,
  Coins
} from 'lucide-react';
import confetti from 'canvas-confetti';

const GOAL_CATEGORIES = [
  'Savings',
  'Gadgets',
  'Travel',
  'Investments',
  'Emergency',
  'Real Estate',
  'Vehicle',
  'Other',
];

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Savings: Coins,
  Gadgets: Laptop,
  Travel: Plane,
  Investments: TrendingUp,
  Emergency: ShieldCheck,
  'Real Estate': Home,
  Vehicle: Car,
  Other: Target,
};

// Milestone Tier Helper
function getGoalTier(pct: number) {
  if (pct >= 100) {
    return {
      title: 'Conquered 🏆',
      color: '#059669',
      badgeBg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
      gradient: 'from-[#059669] to-[#10B981]',
    };
  }
  if (pct >= 75) {
    return {
      title: 'Diamond Ascendant',
      color: '#2563EB',
      badgeBg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
      gradient: 'from-[#2563EB] to-[#0284C7]',
    };
  }
  if (pct >= 50) {
    return {
      title: 'Gold Strategist',
      color: '#D97706',
      badgeBg: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
      gradient: 'from-[#D97706] to-[#F59E0B]',
    };
  }
  if (pct >= 25) {
    return {
      title: 'Silver Vanguard',
      color: '#4F46E5',
      badgeBg: 'bg-[#EEF2FF] text-[#4F46E5] border-[#C7D2FE]',
      gradient: 'from-[#4F46E5] to-[#2563EB]',
    };
  }
  return {
    title: 'Bronze Initiate',
    color: '#4B5563',
    badgeBg: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]',
    gradient: 'from-[#6B7280] to-[#4B5563]',
  };
}

// Circular Radial Progress Meter
function RadialGoalRing({
  percentage,
  size = 110,
  strokeWidth = 9,
  color = '#2563EB',
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg] overflow-visible">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-xl font-black font-mono tracking-tight text-[#111827]">
          {percentage}%
        </span>
        <span className="text-[9px] uppercase tracking-wider font-semibold text-[#6B7280]">
          Funded
        </span>
      </div>
    </div>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [contribGoal, setContribGoal] = useState<FinancialGoal | null>(null);
  const [contribAmount, setContribAmount] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [category, setCategory] = useState('Savings');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      setErrorMsg('');
      const data = await db.goals.list();
      setGoals(data);
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to load goals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount);
    const initial = parseFloat(currentAmount) || 0;
    if (!name.trim() || isNaN(target) || target <= 0) return;

    try {
      await db.goals.add({
        name: name.trim(),
        target_amount: target,
        current_amount: initial,
        target_date: targetDate,
        category,
      });
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, colors: ['#06b6d4', '#8b5cf6', '#10b981'] });
      setName('');
      setTargetAmount('');
      setCurrentAmount('');
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to create goal.');
    }
  };

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contribGoal) return;
    const amt = parseFloat(contribAmount);
    if (isNaN(amt) || amt <= 0) return;

    try {
      await db.goals.contribute(contribGoal.id, amt);
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 }, colors: ['#06b6d4', '#6366f1', '#10b981', '#fbbf24'] });
      setContribAmount('');
      setContribGoal(null);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to contribute.');
    }
  };

  const handleDeleteGoal = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await db.goals.delete(id);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to delete goal.');
    }
  };

  const totalTarget = goals.reduce((s, g) => s + g.target_amount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.current_amount, 0);
  const overallPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
  const remainingTotal = Math.max(0, totalTarget - totalSaved);

  // Calculate monthly savings velocity needed (based on earliest or avg target date)
  // Approximate months remaining to Dec 2026: ~3 months
  const avgMonthsRemaining = 4;
  const monthlySavingsPaceNeeded = Math.round(remainingTotal / avgMonthsRemaining);

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                TRENDING FINTECH VAULTS
              </span>
              <span className="text-xs text-[#4B5563]">• Capital Milestones & Wealth Pots</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-1 flex items-center gap-2">
              <span>Financial Goals</span>
              <Sparkles className="w-5 h-5 text-[#2563EB]" />
            </h1>
            <p className="text-xs text-[#4B5563]">
              Track progress toward wealth accumulation, tech milestones, and lifestyle goals.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Milestone</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8 flex-1">
          {/* Trending Luxury Fintech Master Vault Banner */}
          <div className="relative rounded-3xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/70 backdrop-blur-xl border border-[#BFDBFE]/80 p-6 lg:p-8 shadow-[0_8px_30px_rgba(37,99,235,0.07),inset_0_1px_0_rgba(255,255,255,0.9)] overflow-hidden">
            {/* Ambient Backlight */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#2563EB]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[#0284C7]/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#D97706]" />
                    PORTFOLIO WEALTH ENGINE
                  </span>
                  <span className="text-xs text-[#4B5563]">• {goals.length} Active Targets</span>
                </div>

                <div>
                  <h2 className="text-3xl lg:text-4xl font-black text-[#111827] tracking-tight">
                    {formatINR(totalSaved)}{' '}
                    <span className="text-base lg:text-lg font-normal text-[#6B7280]">
                      / {formatINR(totalTarget)} Target
                    </span>
                  </h2>
                  <p className="text-xs text-[#4B5563] mt-1">
                    You have achieved <strong>{overallPct}%</strong> of your active financial targets.
                    Remaining capital to deposit: <strong className="text-[#2563EB] font-mono">{formatINR(remainingTotal)}</strong>.
                  </p>
                </div>

                {/* Micro Metrics Pill Bar */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="px-3 py-1.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-xs flex items-center gap-2 text-[#4B5563]">
                    <Flame className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Runway Pace: <strong className="text-[#111827] font-mono">{formatINR(monthlySavingsPaceNeeded)}/mo</strong></span>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-xs flex items-center gap-2 text-[#4B5563]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                    <span>Disciplined Reserve: <strong className="text-[#059669]">Healthy</strong></span>
                  </div>
                </div>
              </div>

              {/* Master Circular Progress Visual */}
              <div className="flex items-center gap-6 p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB] shadow-sm shrink-0">
                <RadialGoalRing percentage={overallPct} size={110} strokeWidth={9} color="#2563EB" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
                    Total Milestones
                  </div>
                  <div className="text-2xl font-black font-mono text-[#111827]">
                    {overallPct}%
                  </div>
                  <div className="text-[11px] text-[#4B5563]">
                    {remainingTotal === 0 ? 'All Goals Conquered!' : `${formatINR(remainingTotal)} to go`}
                  </div>
                </div>
              </div>
            </div>

            {/* Stepped Progress Segment Bar */}
            <div className="mt-6 pt-4 border-t border-[#E5E7EB]">
              <div className="w-full h-3 rounded-full bg-[#F3F4F6] overflow-hidden p-0.5 border border-[#E5E7EB]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPct}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#0284C7] to-[#4F46E5]"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#6B7280] mt-2 font-mono">
                <span>0% START</span>
                <span>25% VANGUARD</span>
                <span>50% STRATEGIST</span>
                <span>75% ASCENDANT</span>
                <span>100% CONQUERED</span>
              </div>
            </div>
          </div>

          {/* Goals Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#4B5563]">
                Active Vault Milestones ({goals.length})
              </h2>
              <span className="text-[11px] text-[#6B7280]">
                Click &quot;Boost Deposit&quot; to inject capital
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((g) => {
                const remaining = Math.max(0, g.target_amount - g.current_amount);
                const pct = Math.min(100, Math.round((g.current_amount / g.target_amount) * 100));
                const tier = getGoalTier(pct);
                const CategoryIcon = CATEGORY_ICONS[g.category || 'Savings'] || Target;

                // Calculate days remaining
                const targetTimestamp = new Date(g.target_date).getTime();
                const nowTimestamp = new Date().getTime();
                const diffDays = Math.max(1, Math.round((targetTimestamp - nowTimestamp) / (1000 * 60 * 60 * 24)));
                const approxMonths = Math.max(1, Math.round(diffDays / 30));
                const neededPerMonth = Math.round(remaining / approxMonths);

                return (
                  <motion.div
                    key={g.id}
                    whileHover={{ scale: 1.02, translateY: -4 }}
                    className="p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] hover:border-[#BFDBFE] transition-all shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_12px_32px_rgba(37,99,235,0.1)] flex flex-col justify-between relative overflow-hidden group"
                  >
                    {/* Top colored accent line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1 transition-opacity opacity-70 group-hover:opacity-100"
                      style={{
                        background: `linear-gradient(90deg, ${tier.color}, transparent)`,
                      }}
                    />

                    <div>
                      {/* Top Bar: Category, Tier & Delete */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB]">
                            <CategoryIcon className="w-4 h-4 text-[#2563EB]" />
                          </span>
                          <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${tier.badgeBg}`}>
                            {tier.title}
                          </span>
                        </div>

                        <button
                          onClick={(e) => handleDeleteGoal(g.id, e)}
                          className="p-1 rounded text-[#9CA3AF] hover:text-[#DC2626] transition-colors"
                          title="Delete Milestone"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Goal Title */}
                      <h3 className="text-lg font-bold text-[#111827] mb-1 group-hover:text-[#2563EB] transition-colors">
                        {g.name}
                      </h3>

                      {/* Date & Countdown */}
                      <div className="flex items-center gap-2 text-xs text-[#4B5563] mb-4">
                        <Calendar className="w-3.5 h-3.5 text-[#6B7280]" />
                        <span>Due {formatDate(g.target_date)}</span>
                        <span className="text-[#D1D5DB]">•</span>
                        <span className="text-[#2563EB] font-medium">{diffDays} days left</span>
                      </div>

                      {/* Circular Gauge + Financial Metrics */}
                      <div className="flex items-center justify-between gap-4 py-3 border-y border-[#E5E7EB] my-2">
                        <div className="space-y-1">
                          <div className="text-[11px] text-[#4B5563]">Current Capital:</div>
                          <div className="text-xl font-bold font-mono text-[#059669]">
                            {formatINR(g.current_amount)}
                          </div>
                          <div className="text-xs text-[#4B5563]">
                            Target: <span className="font-semibold text-[#111827] font-mono">{formatINR(g.target_amount)}</span>
                          </div>
                          <div className="text-[11px] text-[#2563EB] font-medium pt-1">
                            {remaining === 0 ? (
                              <span className="text-[#059669] font-bold">Completed 🎉</span>
                            ) : (
                              <span>{formatINR(remaining)} remaining</span>
                            )}
                          </div>
                        </div>

                        <RadialGoalRing
                          percentage={pct}
                          size={84}
                          strokeWidth={7}
                          color={tier.color}
                        />
                      </div>

                      {/* Required Velocity Metric */}
                      {remaining > 0 && (
                        <div className="mt-3 p-2.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between text-[11px]">
                          <span className="text-[#4B5563]">Savings Pace Needed:</span>
                          <span className="font-mono font-bold text-[#2563EB]">
                            {formatINR(neededPerMonth)} / month
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quick Boost Button */}
                    <div className="mt-5 pt-3">
                      <button
                        onClick={() => {
                          setContribGoal(g);
                          setContribAmount('');
                        }}
                        className="w-full py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#2563EB] border border-[#BFDBFE] hover:border-[#2563EB] text-xs font-semibold text-[#2563EB] hover:text-white flex items-center justify-center gap-2 shadow-sm transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Boost Deposit to Vault</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* ========================================================================= */}
      {/* QUICK BOOST DEPOSIT MODAL                                                 */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {contribGoal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_8px_28px_rgba(17,24,39,0.14)] relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="font-bold text-[#111827] text-base">Boost Goal Capital</h3>
                </div>
                <button
                  onClick={() => setContribGoal(null)}
                  className="text-[#6B7280] hover:text-[#111827]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                <div className="text-xs text-[#4B5563]">Contributing to:</div>
                <div className="text-base font-bold text-[#111827]">{contribGoal.name}</div>
                <div className="text-xs text-[#2563EB] font-mono">
                  Current: {formatINR(contribGoal.current_amount)} / {formatINR(contribGoal.target_amount)}
                </div>
              </div>

              <form onSubmit={handleContribute} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
                    Deposit Amount (₹ INR)
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    step={100}
                    placeholder="e.g. 5000"
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-sm font-semibold text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                {/* Quick chip buttons */}
                <div className="flex items-center gap-2">
                  {[500, 1000, 5000, 10000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setContribAmount(String(val))}
                      className="flex-1 py-1.5 rounded-lg bg-[#F9FAFB] hover:bg-[#EFF6FF] text-[11px] font-semibold text-[#4B5563] hover:text-[#2563EB] border border-[#E5E7EB]"
                    >
                      +₹{val >= 1000 ? `${val / 1000}k` : val}
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setContribGoal(null)}
                    className="flex-1 py-2.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-xs font-semibold text-[#4B5563]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35"
                  >
                    Confirm Deposit 🚀
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* CREATE NEW FINANCIAL GOAL MODAL                                           */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_8px_28px_rgba(17,24,39,0.14)]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="font-bold text-[#111827] text-base">Create Financial Milestone</h3>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-[#6B7280] hover:text-[#111827]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="mt-4 space-y-3.5 text-xs">
                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Milestone Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MacBook Pro M4, Bali Vacation, Emergency Fund"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  >
                    {GOAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Target Amount (₹ INR)</label>
                  <input
                    type="number"
                    required
                    min={500}
                    step={500}
                    placeholder="e.g. 100000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl font-mono text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">
                    Initial Saved Amount (₹ INR - Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    placeholder="e.g. 15000"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl font-mono text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Target Completion Date</label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] font-semibold text-[#4B5563]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35"
                  >
                    Launch Milestone
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
