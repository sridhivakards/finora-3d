'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardSidebar from '@/components/DashboardSidebar';
import { db } from '@/lib/db';
import { formatINR, formatDate } from '@/lib/utils';
import { Budget, TransactionCategory, Transaction } from '@/lib/types';
import {
  Target,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  X,
  Sparkles,
  Zap,
  Utensils,
  Car,
  ShoppingBag,
  HeartPulse,
  Film,
  GraduationCap,
  Layers,
  ChevronRight,
  Sliders,
  DollarSign,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

const CATEGORIES: TransactionCategory[] = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Education',
  'Other',
];

interface CategoryMeta {
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  glowColor: string;
  bgGlow: string;
  badgeBg: string;
  badgeBorder: string;
}

const CATEGORY_META: Record<TransactionCategory, CategoryMeta> = {
  Food: {
    icon: Utensils,
    color: '#385B46',
    glowColor: 'rgba(56, 91, 70, 0.15)',
    bgGlow: 'from-[#DCE5D9] via-[#DCE5D9]/40 to-transparent',
    badgeBg: 'bg-[#DCE5D9] text-[#385B46]',
    badgeBorder: 'border-[#DFE5DC]',
  },
  Shopping: {
    icon: ShoppingBag,
    color: '#C47D68',
    glowColor: 'rgba(196, 125, 104, 0.15)',
    bgGlow: 'from-[#E5EDE3] via-[#E5EDE3]/40 to-transparent',
    badgeBg: 'bg-[#FAFCF8] text-[#9B5642]',
    badgeBorder: 'border-[#C47D68]',
  },
  Transport: {
    icon: Car,
    color: '#788C72',
    glowColor: 'rgba(120, 140, 114, 0.15)',
    bgGlow: 'from-[#E5EDE3] via-[#E5EDE3]/40 to-transparent',
    badgeBg: 'bg-[#E5EDE3] text-[#5A655C]',
    badgeBorder: 'border-[#DFE5DC]',
  },
  Bills: {
    icon: Zap,
    color: '#C7B99A',
    glowColor: 'rgba(199, 185, 154, 0.15)',
    bgGlow: 'from-[#E5EDE3] via-[#E5EDE3]/40 to-transparent',
    badgeBg: 'bg-[#E5EDE3] text-[#5A655C]',
    badgeBorder: 'border-[#C7B99A]',
  },
  Health: {
    icon: HeartPulse,
    color: '#668F70',
    glowColor: 'rgba(102, 143, 112, 0.15)',
    bgGlow: 'from-[#DCE5D9] via-[#DCE5D9]/40 to-transparent',
    badgeBg: 'bg-[#DCE5D9] text-[#385B46]',
    badgeBorder: 'border-[#668F70]',
  },
  Entertainment: {
    icon: Film,
    color: '#A0B5A0',
    glowColor: 'rgba(160, 181, 160, 0.15)',
    bgGlow: 'from-[#E5EDE3] via-[#E5EDE3]/40 to-transparent',
    badgeBg: 'bg-[#E5EDE3] text-[#5A655C]',
    badgeBorder: 'border-[#A0B5A0]',
  },
  Education: {
    icon: GraduationCap,
    color: '#385B46',
    glowColor: 'rgba(56, 91, 70, 0.15)',
    bgGlow: 'from-[#DCE5D9] via-[#DCE5D9]/40 to-transparent',
    badgeBg: 'bg-[#DCE5D9] text-[#385B46]',
    badgeBorder: 'border-[#DFE5DC]',
  },
  Salary: {
    icon: DollarSign,
    color: '#668F70',
    glowColor: 'rgba(102, 143, 112, 0.15)',
    bgGlow: 'from-[#DCE5D9] via-[#DCE5D9]/40 to-transparent',
    badgeBg: 'bg-[#DCE5D9] text-[#385B46]',
    badgeBorder: 'border-[#668F70]',
  },
  Investment: {
    icon: TrendingUp,
    color: '#788C72',
    glowColor: 'rgba(120, 140, 114, 0.15)',
    bgGlow: 'from-[#E5EDE3] via-[#E5EDE3]/40 to-transparent',
    badgeBg: 'bg-[#E5EDE3] text-[#5A655C]',
    badgeBorder: 'border-[#DFE5DC]',
  },
  Other: {
    icon: Layers,
    color: '#5A655C',
    glowColor: 'rgba(90, 101, 92, 0.15)',
    bgGlow: 'from-[#E5EDE3] via-[#E5EDE3]/40 to-transparent',
    badgeBg: 'bg-[#E5EDE3] text-[#5A655C]',
    badgeBorder: 'border-[#DFE5DC]',
  },
};

// SVG Circular Progress Arc Gauge
function CircularGauge({
  percentage,
  size = 90,
  strokeWidth = 7,
  color = '#385B46',
  trackColor = '#DFE5DC',
  label,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg] overflow-visible">
        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Active progress arc */}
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
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-sm font-semibold font-mono tabular-nums tracking-tight text-[#29352D]">
          {percentage}%
        </span>
        {label && <span className="text-[9px] text-[#5A655C] font-medium -mt-0.5">{label}</span>}
      </div>
    </div>
  );
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categorySpending, setCategorySpending] = useState<Record<string, number>>({});
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // React Bits Modal Card State
  const [activeModalBudget, setActiveModalBudget] = useState<Budget | null>(null);
  const [sliderAmount, setSliderAmount] = useState<number>(0);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // New budget modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedCat, setSelectedCat] = useState<TransactionCategory>('Food');
  const [targetAmount, setTargetAmount] = useState('');

  const currentMonth = new Date().toISOString().slice(0, 7);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      setErrorMsg('');
      const [b, txs] = await Promise.all([
        db.budgets.list(),
        db.transactions.list(),
      ]);
      setBudgets(b);
      setTransactions(txs);
      const sum = db.computeSummary(txs);
      setCategorySpending(sum.categorySpending);
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to load budget data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // When active modal opens, sync slider
  useEffect(() => {
    if (activeModalBudget) {
      setSliderAmount(activeModalBudget.amount);
      setSavedFeedback(false);
    }
  }, [activeModalBudget]);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(targetAmount);
    if (isNaN(amt) || amt <= 0) return;
    setSaving(true);
    try {
      await db.budgets.upsert({
        category: selectedCat,
        amount: amt,
        month: currentMonth,
      });
      setTargetAmount('');
      setCreateModalOpen(false);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to save budget.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateActiveBudget = async (newAmt: number) => {
    if (!activeModalBudget) return;
    setSaving(true);
    try {
      await db.budgets.upsert({
        category: activeModalBudget.category,
        amount: newAmt,
        month: activeModalBudget.month || currentMonth,
      });
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2000);
      await loadData();
      setActiveModalBudget((prev) => (prev ? { ...prev, amount: newAmt } : null));
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to update budget.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBudget = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await db.budgets.delete(id);
      if (activeModalBudget?.id === id) setActiveModalBudget(null);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to delete budget.');
    }
  };

  const totalBudgetCap = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpentAcrossBudgets = budgets.reduce((acc, b) => acc + (categorySpending[b.category] || 0), 0);
  const totalRemaining = totalBudgetCap - totalSpentAcrossBudgets;
  const overallUsedPct = totalBudgetCap > 0 ? Math.round((totalSpentAcrossBudgets / totalBudgetCap) * 100) : 0;

  // Days left in current month
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();
  const daysRemaining = Math.max(1, daysInMonth - currentDay + 1);

  // Existing categories with budget
  const existingCategories = new Set(budgets.map((b) => b.category));
  const unbudgetedCategories = CATEGORIES.filter((c) => !existingCategories.has(c));

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                TELEMETRY
              </span>
              <span className="text-xs text-[#5A655C]">• Intelligent Monthly Allocation Caps</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1 flex items-center gap-2">
              <span>Monthly Budgets</span>
              <Sparkles className="w-5 h-5 text-[#385B46]" />
            </h1>
            <p className="text-xs text-[#5A655C]">
              Interactive telemetry cards: tap any card to adjust limits, monitor runway, and audit transactions.
            </p>
          </div>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Budget</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8 flex-1">
          {/* Top Macro Telemetry Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative overflow-hidden">
              <div className="text-xs text-[#5A655C] font-medium">Total Monthly Budget</div>
              <div className="text-2xl font-medium text-[#29352D] mt-1 font-mono tabular-nums">
                {formatINR(totalBudgetCap)}
              </div>
              <div className="text-[11px] text-[#385B46] mt-2 flex items-center gap-1">
                <span>{budgets.length} active category caps</span>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative overflow-hidden">
              <div className="text-xs text-[#5A655C] font-medium">Allocated Spend So Far</div>
              <div className="text-2xl font-medium text-[#29352D] mt-1 font-mono tabular-nums">
                {formatINR(totalSpentAcrossBudgets)}
              </div>
              <div className="text-[11px] text-[#788C72] mt-2 flex items-center gap-1">
                <span>{overallUsedPct}% of aggregate cap consumed</span>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative overflow-hidden">
              <div className="text-xs text-[#5A655C] font-medium">Remaining Buffer</div>
              <div className={`text-2xl font-medium mt-1 font-mono tabular-nums ${totalRemaining >= 0 ? 'text-[#668F70]' : 'text-[#9B5642]'}`}>
                {totalRemaining >= 0 ? formatINR(totalRemaining) : `-${formatINR(Math.abs(totalRemaining))}`}
              </div>
              <div className="text-[11px] text-[#5A655C] mt-2 flex items-center gap-1">
                <span>{daysRemaining} days left in cycle</span>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative overflow-hidden">
              <div className="text-xs text-[#5A655C] font-medium">Safe Daily Allowance</div>
              <div className="text-2xl font-medium text-[#385B46] mt-1 font-mono tabular-nums">
                {formatINR(Math.max(0, Math.round(totalRemaining / daysRemaining)))}
                <span className="text-xs text-[#5A655C] font-normal"> /day</span>
              </div>
              <div className="text-[11px] text-[#668F70] mt-2 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Pacing within safe limits</span>
              </div>
            </div>
          </div>

          {/* Unbudgeted Categories Quick-Add Banner (if any) */}
          {unbudgetedCategories.length > 0 && (
            <div className="p-4 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#29352D] font-medium">
                <Target className="w-4 h-4 text-[#385B46]" />
                <span>Quick-Add Unbudgeted Categories:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {unbudgetedCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCat(cat);
                      setCreateModalOpen(true);
                    }}
                    className="px-3 py-1 rounded-full bg-[#E5EDE3] hover:bg-[#DCE5D9] text-[#5A655C] hover:text-[#385B46] border border-[#DFE5DC] text-[11px] font-medium transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{cat}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Category Budget Cards Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A655C]">
                Category Budget Telemetry ({budgets.length} Monitored)
              </h2>
              <span className="text-[11px] text-[#5A655C]">Tap card to inspect & calibrate</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {budgets.map((b) => {
                const spent = categorySpending[b.category] || 0;
                const remaining = b.amount - spent;
                const isOver = remaining < 0;
                const pct = Math.min(100, Math.round((spent / b.amount) * 100));
                const meta = CATEGORY_META[b.category] || CATEGORY_META.Other;
                const Icon = meta.icon;

                let status: 'Safe' | 'Caution' | 'Exceeded' = 'Safe';
                let statusBadge = 'bg-[#DCE5D9] text-[#385B46] border-[#668F70]';
                let gaugeColor = meta.color;

                if (isOver) {
                  status = 'Exceeded';
                  statusBadge = 'bg-[#FAFCF8] text-[#9B5642] border-[#C47D68]';
                  gaugeColor = '#C47D68';
                } else if (pct >= 80) {
                  status = 'Caution';
                  statusBadge = 'bg-[#E5EDE3] text-[#9B5642] border-[#C7B99A]';
                  gaugeColor = '#C7B99A';
                }

                // Daily runway
                const dailyRunway = Math.max(0, Math.round(remaining / daysRemaining));

                return (
                  <motion.div
                    key={b.id}
                    layoutId={`budget-card-${b.id}`}
                    onClick={() => setActiveModalBudget(b)}
                    whileHover={{ translateY: -2 }}
                    className="group cursor-pointer rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#A0B5A0] p-5 transition-colors relative overflow-hidden flex flex-col justify-between"
                  >
                    {/* Top colored line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1"
                      style={{
                        backgroundColor: gaugeColor,
                      }}
                    />

                    {/* Top Header with Icon, Name & Status */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center border border-[#DFE5DC] bg-[#E5EDE3]"
                            style={{
                              color: meta.color,
                            }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base font-medium font-display text-[#29352D] group-hover:text-[#385B46] transition-colors">
                              {b.category}
                            </h3>
                            <div className="text-[11px] text-[#5A655C] flex items-center gap-1.5 font-mono tabular-nums">
                              <span>Cap: {formatINR(b.amount)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${statusBadge}`}
                          >
                            {status}
                          </span>
                          <button
                            onClick={(e) => handleDeleteBudget(b.id, e)}
                            className="p-1 rounded text-[#68736A] hover:text-[#9B5642] transition-colors"
                            title="Remove Category Cap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Middle Circular Gauge + Metric breakdown */}
                      <div className="flex items-center justify-between gap-4 py-3 border-y border-[#DFE5DC] my-2">
                        <div className="space-y-1">
                          <div className="text-xs text-[#5A655C]">Spent This Month</div>
                          <div className="text-lg font-medium text-[#29352D] font-mono tabular-nums">
                            {formatINR(spent)}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums">
                            {isOver ? (
                              <span className="text-[#9B5642] font-semibold">
                                +{formatINR(Math.abs(remaining))} over
                              </span>
                            ) : (
                              <span className="text-[#668F70] font-semibold">
                                {formatINR(remaining)} remaining
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Circular Gauge */}
                        <div className="shrink-0">
                          <CircularGauge
                            percentage={pct}
                            size={72}
                            strokeWidth={6}
                            color={gaugeColor}
                            label="used"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom Velocity + Click Prompt */}
                    <div className="pt-2 flex items-center justify-between text-xs text-[#5A655C]">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums">
                        <Clock className="w-3 h-3 text-[#68736A]" />
                        <span>Runway: <strong className="text-[#29352D]">{formatINR(dailyRunway)}/day</strong></span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] font-medium text-[#385B46] group-hover:translate-x-0.5 transition-transform">
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* EXPANDED MODAL CARD */}
      <AnimatePresence>
        {activeModalBudget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/40 backdrop-blur-sm">
            <motion.div
              layoutId={`budget-card-${activeModalBudget.id}`}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-xl bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-6 sm:p-8 relative overflow-hidden"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveModalBudget(null)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#E5EDE3] hover:bg-[#DCE5D9] text-[#5A655C] hover:text-[#29352D] flex items-center justify-center transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {(() => {
                const spent = categorySpending[activeModalBudget.category] || 0;
                const remaining = activeModalBudget.amount - spent;
                const isOver = remaining < 0;
                const pct = Math.min(100, Math.round((spent / activeModalBudget.amount) * 100));
                const meta = CATEGORY_META[activeModalBudget.category] || CATEGORY_META.Other;
                const Icon = meta.icon;
                const dailyRunway = Math.max(0, Math.round(remaining / daysRemaining));

                // Filter transactions in this category
                const catTxs = transactions
                  .filter((t) => t.category === activeModalBudget.category && t.transaction_type === 'expense')
                  .slice(0, 4);

                let gaugeColor = meta.color;
                if (isOver) gaugeColor = '#C47D68';
                else if (pct >= 80) gaugeColor = '#C7B99A';

                return (
                  <div className="space-y-6 relative z-10">
                    {/* Header */}
                    <div className="flex items-center gap-4 pr-10">
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center border border-[#DFE5DC] bg-[#E5EDE3]"
                        style={{
                          color: meta.color,
                        }}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                            CATEGORY TELEMETRY
                          </span>
                          <span className="text-xs text-[#5A655C]">Monthly Cycle</span>
                        </div>
                        <h2 className="text-2xl font-medium font-display text-[#29352D] mt-0.5">
                          {activeModalBudget.category} Budget
                        </h2>
                      </div>
                    </div>

                    {/* Gauge & Metrics Trio */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#E5EDE3]/60 border border-[#DFE5DC]">
                      <div className="flex flex-col items-center justify-center py-2 sm:border-r sm:border-[#DFE5DC]">
                        <CircularGauge
                          percentage={pct}
                          size={96}
                          strokeWidth={8}
                          color={gaugeColor}
                          label="capacity"
                        />
                      </div>

                      <div className="sm:col-span-2 flex flex-col justify-center space-y-2.5 px-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5A655C]">Budget Limit:</span>
                          <span className="font-semibold text-[#29352D] font-mono tabular-nums text-sm">
                            {formatINR(activeModalBudget.amount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5A655C]">Current Spend:</span>
                          <span className="font-semibold text-[#385B46] font-mono tabular-nums text-sm">
                            {formatINR(spent)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-1.5 border-t border-[#DFE5DC]">
                          <span className="text-[#5A655C]">
                            {isOver ? 'Over Limit By:' : 'Remaining Buffer:'}
                          </span>
                          <span
                            className={`font-semibold font-mono tabular-nums text-sm ${
                              isOver ? 'text-[#9B5642]' : 'text-[#668F70]'
                            }`}
                          >
                            {isOver ? `+${formatINR(Math.abs(remaining))}` : formatINR(remaining)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5A655C]">Daily Runway ({daysRemaining}d left):</span>
                          <span className="font-semibold text-[#29352D] font-mono tabular-nums">
                            {formatINR(dailyRunway)} / day
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Live Budget Adjustment Slider */}
                    <div className="space-y-3 p-4 rounded-xl bg-[#E5EDE3]/60 border border-[#DFE5DC]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-[#385B46]" />
                          <span className="text-xs font-semibold text-[#29352D] uppercase tracking-wider">
                            Interactive Limit Calibration
                          </span>
                        </div>
                        <span className="text-sm font-semibold font-mono tabular-nums text-[#385B46]">
                          {formatINR(sliderAmount)}
                        </span>
                      </div>

                      {/* Slider Input */}
                      <input
                        type="range"
                        min={1000}
                        max={30000}
                        step={500}
                        value={sliderAmount}
                        onChange={(e) => setSliderAmount(Number(e.target.value))}
                        className="w-full h-2 bg-[#DCE5D9] rounded-lg appearance-none cursor-pointer accent-[#385B46]"
                      />

                      <div className="flex items-center justify-between text-[11px] text-[#5A655C] font-mono tabular-nums">
                        <span>₹1,000</span>
                        <span>₹15,000</span>
                        <span>₹30,000</span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setSliderAmount((prev) => Math.max(1000, prev - 1000))}
                          className="px-3 py-1 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-xs text-[#5A655C]"
                        >
                          -₹1,000
                        </button>
                        <button
                          type="button"
                          onClick={() => setSliderAmount((prev) => prev + 1000)}
                          className="px-3 py-1 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-xs text-[#5A655C]"
                        >
                          +₹1,000
                        </button>
                        <button
                          type="button"
                          onClick={() => setSliderAmount((prev) => prev + 5000)}
                          className="px-3 py-1 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-xs text-[#5A655C]"
                        >
                          +₹5,000
                        </button>
                        <div className="flex-1" />
                        <button
                          type="button"
                          onClick={() => handleUpdateActiveBudget(sliderAmount)}
                          className="px-4 py-1.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{savedFeedback ? 'Saved!' : 'Save Limit'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Category Transaction Feed */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#29352D]">
                          Recent {activeModalBudget.category} Expenses
                        </span>
                        <span className="text-[11px] text-[#5A655C]">
                          {catTxs.length} items recorded
                        </span>
                      </div>

                      {catTxs.length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#E5EDE3]/50 border border-[#DFE5DC] text-center text-xs text-[#5A655C]">
                          No expenses recorded in this category yet.
                        </div>
                      ) : (
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {catTxs.map((t) => (
                            <div
                              key={t.id}
                              className="p-2.5 rounded-xl bg-[#E5EDE3]/50 border border-[#DFE5DC] flex items-center justify-between text-xs hover:border-[#A0B5A0] transition-colors"
                            >
                              <div>
                                <div className="font-medium text-[#29352D]">{t.description}</div>
                                <div className="text-[10px] text-[#5A655C]">
                                  {formatDate(t.transaction_date)}
                                </div>
                              </div>
                              <span className="font-mono tabular-nums font-semibold text-[#9B5642]">
                                -{formatINR(t.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE NEW CATEGORY BUDGET MODAL */}
      <AnimatePresence>
        {createModalOpen && (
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
                  <h3 className="font-medium font-display text-[#29352D] text-base">Set Category Cap</h3>
                </div>
                <button
                  onClick={() => setCreateModalOpen(false)}
                  className="text-[#5A655C] hover:text-[#29352D]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveBudget} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#5A655C] mb-1">
                    Spending Category
                  </label>
                  <select
                    value={selectedCat}
                    onChange={(e) => setSelectedCat(e.target.value as TransactionCategory)}
                    className="w-full px-3 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-xs text-[#29352D] focus:outline-none focus:border-[#385B46]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5A655C] mb-1">
                    Monthly Spending Limit (₹ INR)
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    step={100}
                    placeholder="e.g. 8000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-sm font-mono tabular-nums font-semibold text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(false)}
                    className="flex-1 py-2.5 rounded-full bg-[#E5EDE3] hover:bg-[#DCE5D9] text-xs font-semibold text-[#5A655C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs transition-colors"
                  >
                    Save Allocation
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
