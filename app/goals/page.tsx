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
      color: '#668F70',
      badgeBg: 'bg-[#DCE5D9] text-[#385B46] border-[#668F70]',
      gradient: 'from-[#668F70] to-[#385B46]',
    };
  }
  if (pct >= 75) {
    return {
      title: 'Diamond Ascendant',
      color: '#385B46',
      badgeBg: 'bg-[#DCE5D9] text-[#385B46] border-[#DFE5DC]',
      gradient: 'from-[#385B46] to-[#668F70]',
    };
  }
  if (pct >= 50) {
    return {
      title: 'Gold Strategist',
      color: '#C7B99A',
      badgeBg: 'bg-[#E5EDE3] text-[#5A655C] border-[#C7B99A]',
      gradient: 'from-[#C7B99A] to-[#788C72]',
    };
  }
  if (pct >= 25) {
    return {
      title: 'Silver Vanguard',
      color: '#788C72',
      badgeBg: 'bg-[#E5EDE3] text-[#5A655C] border-[#DFE5DC]',
      gradient: 'from-[#788C72] to-[#A0B5A0]',
    };
  }
  return {
    title: 'Bronze Initiate',
    color: '#5A655C',
    badgeBg: 'bg-[#E5EDE3] text-[#5A655C] border-[#DFE5DC]',
    gradient: 'from-[#A0B5A0] to-[#788C72]',
  };
}

// Circular Radial Progress Meter
function RadialGoalRing({
  percentage,
  size = 110,
  strokeWidth = 9,
  color = '#385B46',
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
          stroke="#DFE5DC"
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
        <span className="text-xl font-medium font-mono tabular-nums tracking-tight text-[#29352D]">
          {percentage}%
        </span>
        <span className="text-[9px] uppercase tracking-wider font-semibold text-[#5A655C]">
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
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, colors: ['#385B46', '#668F70', '#A0B5A0', '#C7B99A'] });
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
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 }, colors: ['#385B46', '#668F70', '#A0B5A0', '#C7B99A'] });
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
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                MILESTONE VAULTS
              </span>
              <span className="text-xs text-[#5A655C]">• Capital Milestones & Wealth Pots</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1 flex items-center gap-2">
              <span>Financial Goals</span>
              <Sparkles className="w-5 h-5 text-[#385B46]" />
            </h1>
            <p className="text-xs text-[#5A655C]">
              Track progress toward wealth accumulation, tech milestones, and lifestyle goals.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Milestone</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8 flex-1">
          {/* Master Vault Banner */}
          <div className="relative rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] p-6 lg:p-8 overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC] flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#C7B99A]" />
                    PORTFOLIO WEALTH ENGINE
                  </span>
                  <span className="text-xs text-[#5A655C]">• {goals.length} Active Targets</span>
                </div>

                <div>
                  <h2 className="text-3xl lg:text-4xl font-medium font-mono tabular-nums text-[#29352D] tracking-tight">
                    {formatINR(totalSaved)}{' '}
                    <span className="text-base lg:text-lg font-normal text-[#5A655C]">
                      / {formatINR(totalTarget)} Target
                    </span>
                  </h2>
                  <p className="text-xs text-[#5A655C] mt-1">
                    You have achieved <strong>{overallPct}%</strong> of your active financial targets.
                    Remaining capital to deposit: <strong className="text-[#385B46] font-mono tabular-nums">{formatINR(remainingTotal)}</strong>.
                  </p>
                </div>

                {/* Micro Metrics Pill Bar */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="px-3 py-1.5 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] text-xs flex items-center gap-2 text-[#5A655C]">
                    <Flame className="w-3.5 h-3.5 text-[#C47D68]" />
                    <span>Runway Pace: <strong className="text-[#29352D] font-mono tabular-nums">{formatINR(monthlySavingsPaceNeeded)}/mo</strong></span>
                  </div>
                  <div className="px-3 py-1.5 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] text-xs flex items-center gap-2 text-[#5A655C]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#668F70]" />
                    <span>Disciplined Reserve: <strong className="text-[#668F70]">Healthy</strong></span>
                  </div>
                </div>
              </div>

              {/* Master Circular Progress Visual */}
              <div className="flex items-center gap-6 p-4 rounded-xl bg-[#E5EDE3]/60 border border-[#DFE5DC] shrink-0">
                <RadialGoalRing percentage={overallPct} size={110} strokeWidth={9} color="#385B46" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#385B46] uppercase tracking-wider">
                    Total Milestones
                  </div>
                  <div className="text-2xl font-medium font-mono tabular-nums text-[#29352D]">
                    {overallPct}%
                  </div>
                  <div className="text-[11px] text-[#5A655C]">
                    {remainingTotal === 0 ? 'All Goals Conquered!' : `${formatINR(remainingTotal)} to go`}
                  </div>
                </div>
              </div>
            </div>

            {/* Stepped Progress Segment Bar */}
            <div className="mt-6 pt-4 border-t border-[#DFE5DC]">
              <div className="w-full h-3 rounded-full bg-[#E5EDE3] overflow-hidden p-0.5 border border-[#DFE5DC]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${overallPct}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  className="h-full rounded-full bg-[#385B46]"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#5A655C] mt-2 font-mono">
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
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A655C]">
                Active Vault Milestones ({goals.length})
              </h2>
              <span className="text-[11px] text-[#5A655C]">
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
                    whileHover={{ translateY: -2 }}
                    className="p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#A0B5A0] transition-colors flex flex-col justify-between relative overflow-hidden group"
                  >
                    {/* Top colored accent line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1"
                      style={{
                        backgroundColor: tier.color,
                      }}
                    />

                    <div>
                      {/* Top Bar: Category, Tier & Delete */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-[#E5EDE3] border border-[#DFE5DC] flex items-center justify-center text-[#385B46]">
                            <CategoryIcon className="w-4 h-4 text-[#385B46]" />
                          </span>
                          <span className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${tier.badgeBg}`}>
                            {tier.title}
                          </span>
                        </div>

                        <button
                          onClick={(e) => handleDeleteGoal(g.id, e)}
                          className="p-1 rounded text-[#68736A] hover:text-[#9B5642] transition-colors"
                          title="Delete Milestone"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Goal Title */}
                      <h3 className="text-lg font-medium font-display text-[#29352D] mb-1 group-hover:text-[#385B46] transition-colors">
                        {g.name}
                      </h3>

                      {/* Date & Countdown */}
                      <div className="flex items-center gap-2 text-xs text-[#5A655C] mb-4">
                        <Calendar className="w-3.5 h-3.5 text-[#68736A]" />
                        <span>Due {formatDate(g.target_date)}</span>
                        <span className="text-[#A0B5A0]">•</span>
                        <span className="text-[#385B46] font-medium font-mono tabular-nums">{diffDays} days left</span>
                      </div>

                      {/* Circular Gauge + Financial Metrics */}
                      <div className="flex items-center justify-between gap-4 py-3 border-y border-[#DFE5DC] my-2">
                        <div className="space-y-1">
                          <div className="text-[11px] text-[#5A655C]">Current Capital:</div>
                          <div className="text-xl font-medium font-mono tabular-nums text-[#668F70]">
                            {formatINR(g.current_amount)}
                          </div>
                          <div className="text-xs text-[#5A655C]">
                            Target: <span className="font-semibold text-[#29352D] font-mono tabular-nums">{formatINR(g.target_amount)}</span>
                          </div>
                          <div className="text-[11px] text-[#385B46] font-medium pt-1 font-mono tabular-nums">
                            {remaining === 0 ? (
                              <span className="text-[#668F70] font-semibold">Completed 🎉</span>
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
                        <div className="mt-3 p-2.5 rounded-xl bg-[#E5EDE3]/60 border border-[#DFE5DC] flex items-center justify-between text-[11px]">
                          <span className="text-[#5A655C]">Savings Pace Needed:</span>
                          <span className="font-mono tabular-nums font-semibold text-[#385B46]">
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
                        className="w-full py-2.5 rounded-full bg-[#DCE5D9] hover:bg-[#385B46] border border-[#DFE5DC] hover:border-[#385B46] text-xs font-semibold text-[#385B46] hover:text-white flex items-center justify-center gap-2 transition-colors"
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

      {/* QUICK BOOST DEPOSIT MODAL */}
      <AnimatePresence>
        {contribGoal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-6 relative"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#DFE5DC]">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-[#385B46]" />
                  <h3 className="font-medium font-display text-[#29352D] text-base">Boost Goal Capital</h3>
                </div>
                <button
                  onClick={() => setContribGoal(null)}
                  className="text-[#5A655C] hover:text-[#29352D]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                <div className="text-xs text-[#5A655C]">Contributing to:</div>
                <div className="text-base font-medium font-display text-[#29352D]">{contribGoal.name}</div>
                <div className="text-xs text-[#385B46] font-mono tabular-nums">
                  Current: {formatINR(contribGoal.current_amount)} / {formatINR(contribGoal.target_amount)}
                </div>
              </div>

              <form onSubmit={handleContribute} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5A655C] mb-1">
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
                    className="w-full px-3 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-sm font-mono tabular-nums font-semibold text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                  />
                </div>

                {/* Quick chip buttons */}
                <div className="flex items-center gap-2">
                  {[500, 1000, 5000, 10000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setContribAmount(String(val))}
                      className="flex-1 py-1.5 rounded-full bg-[#E5EDE3] hover:bg-[#DCE5D9] text-[11px] font-semibold font-mono text-[#5A655C] hover:text-[#385B46] border border-[#DFE5DC]"
                    >
                      +₹{val >= 1000 ? `${val / 1000}k` : val}
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setContribGoal(null)}
                    className="flex-1 py-2.5 rounded-full bg-[#E5EDE3] hover:bg-[#DCE5D9] text-xs font-semibold text-[#5A655C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs transition-colors"
                  >
                    Confirm Deposit 🚀
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE NEW FINANCIAL GOAL MODAL */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-6"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#DFE5DC]">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#385B46]" />
                  <h3 className="font-medium font-display text-[#29352D] text-base">Create Financial Milestone</h3>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-[#5A655C] hover:text-[#29352D]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateGoal} className="mt-4 space-y-3.5 text-xs">
                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Milestone Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MacBook Pro M4, Bali Vacation, Emergency Fund"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                  />
                </div>

                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] focus:outline-none focus:border-[#385B46]"
                  >
                    {GOAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Target Amount (₹ INR)</label>
                  <input
                    type="number"
                    required
                    min={500}
                    step={500}
                    placeholder="e.g. 100000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl font-mono tabular-nums text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                  />
                </div>

                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">
                    Initial Saved Amount (₹ INR - Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    placeholder="e.g. 15000"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl font-mono tabular-nums text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                  />
                </div>

                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Target Completion Date</label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] focus:outline-none focus:border-[#385B46]"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 py-2.5 rounded-full bg-[#E5EDE3] hover:bg-[#DCE5D9] font-semibold text-[#5A655C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold transition-colors"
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
