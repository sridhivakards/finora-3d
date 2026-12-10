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
    color: '#2563EB',
    glowColor: 'rgba(37, 99, 235, 0.25)',
    bgGlow: 'from-[#EFF6FF] via-[#EFF6FF]/40 to-transparent',
    badgeBg: 'bg-[#EFF6FF] text-[#2563EB]',
    badgeBorder: 'border-[#BFDBFE]',
  },
  Shopping: {
    icon: ShoppingBag,
    color: '#4F46E5',
    glowColor: 'rgba(79, 70, 229, 0.25)',
    bgGlow: 'from-[#EEF2FF] via-[#EEF2FF]/40 to-transparent',
    badgeBg: 'bg-[#EEF2FF] text-[#4F46E5]',
    badgeBorder: 'border-[#C7D2FE]',
  },
  Transport: {
    icon: Car,
    color: '#0284C7',
    glowColor: 'rgba(2, 132, 199, 0.25)',
    bgGlow: 'from-[#E0F2FE] via-[#E0F2FE]/40 to-transparent',
    badgeBg: 'bg-[#E0F2FE] text-[#0284C7]',
    badgeBorder: 'border-[#BAE6FD]',
  },
  Bills: {
    icon: Zap,
    color: '#D97706',
    glowColor: 'rgba(217, 119, 6, 0.25)',
    bgGlow: 'from-[#FFFBEB] via-[#FFFBEB]/40 to-transparent',
    badgeBg: 'bg-[#FFFBEB] text-[#D97706]',
    badgeBorder: 'border-[#FDE68A]',
  },
  Health: {
    icon: HeartPulse,
    color: '#059669',
    glowColor: 'rgba(5, 150, 105, 0.25)',
    bgGlow: 'from-[#ECFDF5] via-[#ECFDF5]/40 to-transparent',
    badgeBg: 'bg-[#ECFDF5] text-[#059669]',
    badgeBorder: 'border-[#A7F3D0]',
  },
  Entertainment: {
    icon: Film,
    color: '#DB2777',
    glowColor: 'rgba(219, 39, 119, 0.25)',
    bgGlow: 'from-[#FDF2F8] via-[#FDF2F8]/40 to-transparent',
    badgeBg: 'bg-[#FDF2F8] text-[#DB2777]',
    badgeBorder: 'border-[#FBCFE8]',
  },
  Education: {
    icon: GraduationCap,
    color: '#1D4ED8',
    glowColor: 'rgba(29, 78, 216, 0.25)',
    bgGlow: 'from-[#EFF6FF] via-[#EFF6FF]/40 to-transparent',
    badgeBg: 'bg-[#EFF6FF] text-[#1D4ED8]',
    badgeBorder: 'border-[#BFDBFE]',
  },
  Salary: {
    icon: DollarSign,
    color: '#059669',
    glowColor: 'rgba(5, 150, 105, 0.25)',
    bgGlow: 'from-[#ECFDF5] via-[#ECFDF5]/40 to-transparent',
    badgeBg: 'bg-[#ECFDF5] text-[#059669]',
    badgeBorder: 'border-[#A7F3D0]',
  },
  Investment: {
    icon: TrendingUp,
    color: '#4F46E5',
    glowColor: 'rgba(79, 70, 229, 0.25)',
    bgGlow: 'from-[#EEF2FF] via-[#EEF2FF]/40 to-transparent',
    badgeBg: 'bg-[#EEF2FF] text-[#4F46E5]',
    badgeBorder: 'border-[#C7D2FE]',
  },
  Other: {
    icon: Layers,
    color: '#4B5563',
    glowColor: 'rgba(75, 85, 99, 0.25)',
    bgGlow: 'from-[#F3F4F6] via-[#F9FAFB] to-transparent',
    badgeBg: 'bg-[#F3F4F6] text-[#4B5563]',
    badgeBorder: 'border-[#E5E7EB]',
  },
};

// SVG Circular Progress Arc Gauge
function CircularGauge({
  percentage,
  size = 90,
  strokeWidth = 7,
  color = '#2563EB',
  trackColor = '#E5E7EB',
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
        <span className="text-sm font-black font-mono tracking-tight text-[#111827]">
          {percentage}%
        </span>
        {label && <span className="text-[9px] text-[#6B7280] font-medium -mt-0.5">{label}</span>}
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
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                REACT BITS MODAL CARDS
              </span>
              <span className="text-xs text-[#4B5563]">• Intelligent Monthly Allocation Caps</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-1 flex items-center gap-2">
              <span>Monthly Budgets</span>
              <Sparkles className="w-5 h-5 text-[#2563EB]" />
            </h1>
            <p className="text-xs text-[#4B5563]">
              Interactive telemetry cards: tap any card to adjust limits, monitor runway, and audit transactions.
            </p>
          </div>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Budget</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8 flex-1">
          {/* Top Macro Telemetry Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/65 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#2563EB]/5 rounded-full blur-2xl pointer-events-none" />
              <div className="text-xs text-[#4B5563] font-medium">Total Monthly Budget</div>
              <div className="text-2xl font-black text-[#111827] mt-1 font-mono">
                {formatINR(totalBudgetCap)}
              </div>
              <div className="text-[11px] text-[#2563EB] mt-2 flex items-center gap-1">
                <span>{budgets.length} active category caps</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EEF2FF]/65 backdrop-blur-xl border border-[#C7D2FE]/80 shadow-[0_8px_24px_rgba(79,70,229,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#4F46E5]/5 rounded-full blur-2xl pointer-events-none" />
              <div className="text-xs text-[#4B5563] font-medium">Allocated Spend So Far</div>
              <div className="text-2xl font-black text-[#111827] mt-1 font-mono">
                {formatINR(totalSpentAcrossBudgets)}
              </div>
              <div className="text-[11px] text-[#4F46E5] mt-2 flex items-center gap-1">
                <span>{overallUsedPct}% of aggregate cap consumed</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#ECFDF5]/65 backdrop-blur-xl border border-[#A7F3D0]/70 shadow-[0_8px_24px_rgba(5,150,105,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#059669]/5 rounded-full blur-2xl pointer-events-none" />
              <div className="text-xs text-[#4B5563] font-medium">Remaining Buffer</div>
              <div className={`text-2xl font-black mt-1 font-mono ${totalRemaining >= 0 ? 'text-[#059669]' : 'text-[#DC2626]'}`}>
                {totalRemaining >= 0 ? formatINR(totalRemaining) : `-${formatINR(Math.abs(totalRemaining))}`}
              </div>
              <div className="text-[11px] text-[#4B5563] mt-2 flex items-center gap-1">
                <span>{daysRemaining} days left in cycle (Sept)</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/65 backdrop-blur-xl border border-[#BFDBFE]/80 shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] relative overflow-hidden">
              <div className="text-xs text-[#4B5563] font-medium">Safe Daily Allowance</div>
              <div className="text-2xl font-black text-[#2563EB] mt-1 font-mono">
                {formatINR(Math.max(0, Math.round(totalRemaining / daysRemaining)))}
                <span className="text-xs text-[#6B7280] font-normal"> /day</span>
              </div>
              <div className="text-[11px] text-[#059669] mt-2 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Pacing within safe limits</span>
              </div>
            </div>
          </div>

          {/* Unbudgeted Categories Quick-Add Banner (if any) */}
          {unbudgetedCategories.length > 0 && (
            <div className="p-4 rounded-xl bg-white/75 backdrop-blur-xl border border-[#DCE6F7] flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
              <div className="flex items-center gap-2 text-[#111827]">
                <Target className="w-4 h-4 text-[#2563EB]" />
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
                    className="px-2.5 py-1 rounded-lg bg-[#F9FAFB] hover:bg-[#EFF6FF] text-[#4B5563] hover:text-[#2563EB] border border-[#E5E7EB] hover:border-[#BFDBFE] text-[11px] font-medium transition-all flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{cat}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Modal Cards Grid (@reactbits-starter/modal-cards-tw style) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#4B5563]">
                Category Budget Telemetry ({budgets.length} Monitored)
              </h2>
              <span className="text-[11px] text-[#6B7280]">Tap card to inspect & calibrate</span>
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
                let statusBadge = 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]';
                let gaugeColor = meta.color;

                if (isOver) {
                  status = 'Exceeded';
                  statusBadge = 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]';
                  gaugeColor = '#DC2626';
                } else if (pct >= 80) {
                  status = 'Caution';
                  statusBadge = 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]';
                  gaugeColor = '#D97706';
                }

                // Daily runway
                const dailyRunway = Math.max(0, Math.round(remaining / daysRemaining));

                return (
                  <motion.div
                    key={b.id}
                    layoutId={`budget-card-${b.id}`}
                    onClick={() => setActiveModalBudget(b)}
                    whileHover={{ scale: 1.02, translateY: -3 }}
                    whileTap={{ scale: 0.98 }}
                    className="group cursor-pointer rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 hover:to-[#EFF6FF]/85 backdrop-blur-xl border border-[#DCE6F7] hover:border-[#BFDBFE] p-5 shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_12px_32px_rgba(37,99,235,0.1)] transition-all relative overflow-hidden flex flex-col justify-between"
                  >
                    {/* Top ambient colored line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1 transition-opacity opacity-70 group-hover:opacity-100"
                      style={{
                        background: `linear-gradient(90deg, ${gaugeColor}, transparent)`,
                      }}
                    />

                    {/* Top Header with Icon, Name & Status */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center border"
                            style={{
                              backgroundColor: `${meta.color}12`,
                              borderColor: `${meta.color}30`,
                              color: meta.color,
                            }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                              {b.category}
                            </h3>
                            <div className="text-[11px] text-[#6B7280] flex items-center gap-1.5">
                              <span>Cap: {formatINR(b.amount)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge}`}
                          >
                            {status}
                          </span>
                          <button
                            onClick={(e) => handleDeleteBudget(b.id, e)}
                            className="p-1 rounded text-[#9CA3AF] hover:text-[#DC2626] transition-colors"
                            title="Remove Category Cap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Middle Circular Gauge + Metric breakdown */}
                      <div className="flex items-center justify-between gap-4 py-3 border-y border-[#E5E7EB] my-2">
                        <div className="space-y-1">
                          <div className="text-xs text-[#4B5563]">Spent This Month</div>
                          <div className="text-lg font-bold text-[#111827] font-mono">
                            {formatINR(spent)}
                          </div>
                          <div className="text-[11px] text-[#4B5563]">
                            {isOver ? (
                              <span className="text-[#DC2626] font-semibold">
                                +{formatINR(Math.abs(remaining))} over
                              </span>
                            ) : (
                              <span className="text-[#059669] font-semibold">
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
                    <div className="pt-2 flex items-center justify-between text-xs text-[#4B5563]">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Clock className="w-3 h-3 text-[#6B7280]" />
                        <span>Runway: <strong className="text-[#111827]">{formatINR(dailyRunway)}/day</strong></span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] font-medium text-[#2563EB] group-hover:translate-x-0.5 transition-transform">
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

      {/* ========================================================================= */}
      {/* REACT BITS EXPANDED MODAL CARD (MODAL-CARDS-TW)                          */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {activeModalBudget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-xl">
            <motion.div
              layoutId={`budget-card-${activeModalBudget.id}`}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-xl bg-[#FFFFFF] border border-[#BFDBFE] rounded-3xl p-6 sm:p-8 shadow-[0_12px_36px_rgba(17,24,39,0.16)] relative overflow-hidden"
            >
              {/* Subtle Ambient Radial Glow */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-[#2563EB]/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
              <div className="absolute bottom-0 left-0 w-60 h-60 bg-[#0284C7]/5 rounded-full blur-3xl pointer-events-none -ml-16 -mb-16" />

              {/* Close Button */}
              <button
                onClick={() => setActiveModalBudget(null)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#4B5563] hover:text-[#111827] flex items-center justify-center transition-colors z-10"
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
                if (isOver) gaugeColor = '#DC2626';
                else if (pct >= 80) gaugeColor = '#D97706';

                return (
                  <div className="space-y-6 relative z-10">
                    {/* Header */}
                    <div className="flex items-center gap-4 pr-10">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm"
                        style={{
                          backgroundColor: `${meta.color}15`,
                          borderColor: `${meta.color}40`,
                          color: meta.color,
                        }}
                      >
                        <Icon className="w-7 h-7" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                            CATEGORY TELEMETRY
                          </span>
                          <span className="text-xs text-[#6B7280]">September 2026 Cycle</span>
                        </div>
                        <h2 className="text-2xl font-black text-[#111827] mt-0.5">
                          {activeModalBudget.category} Budget
                        </h2>
                      </div>
                    </div>

                    {/* Gauge & Metrics Trio */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB]">
                      <div className="flex flex-col items-center justify-center py-2 sm:border-r sm:border-[#E5E7EB]">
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
                          <span className="text-[#4B5563]">Budget Limit:</span>
                          <span className="font-bold text-[#111827] font-mono text-sm">
                            {formatINR(activeModalBudget.amount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#4B5563]">Current Spend:</span>
                          <span className="font-bold text-[#2563EB] font-mono text-sm">
                            {formatINR(spent)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-1.5 border-t border-[#E5E7EB]">
                          <span className="text-[#4B5563]">
                            {isOver ? 'Over Limit By:' : 'Remaining Buffer:'}
                          </span>
                          <span
                            className={`font-black font-mono text-sm ${
                              isOver ? 'text-[#DC2626]' : 'text-[#059669]'
                            }`}
                          >
                            {isOver ? `+${formatINR(Math.abs(remaining))}` : formatINR(remaining)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#4B5563]">Daily Runway ({daysRemaining}d left):</span>
                          <span className="font-semibold text-[#111827] font-mono">
                            {formatINR(dailyRunway)} / day
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Live Budget Adjustment Slider */}
                    <div className="space-y-3 p-4 rounded-2xl bg-[#F9FAFB] border border-[#E5E7EB]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-[#2563EB]" />
                          <span className="text-xs font-bold text-[#111827] uppercase tracking-wider">
                            Interactive Limit Calibration
                          </span>
                        </div>
                        <span className="text-sm font-black font-mono text-[#2563EB]">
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
                        className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                      />

                      <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                        <span>₹1,000</span>
                        <span>₹15,000</span>
                        <span>₹30,000</span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setSliderAmount((prev) => Math.max(1000, prev - 1000))}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] hover:bg-[#F3F4F6] text-xs text-[#4B5563]"
                        >
                          -₹1,000
                        </button>
                        <button
                          type="button"
                          onClick={() => setSliderAmount((prev) => prev + 1000)}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] hover:bg-[#F3F4F6] text-xs text-[#4B5563]"
                        >
                          +₹1,000
                        </button>
                        <button
                          type="button"
                          onClick={() => setSliderAmount((prev) => prev + 5000)}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#E5E7EB] hover:bg-[#F3F4F6] text-xs text-[#4B5563]"
                        >
                          +₹5,000
                        </button>
                        <div className="flex-1" />
                        <button
                          type="button"
                          onClick={() => handleUpdateActiveBudget(sliderAmount)}
                          className="px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-md shadow-[#2563EB]/25 hover:scale-[1.02] transition-all flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{savedFeedback ? 'Saved!' : 'Save Limit'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Category Transaction Feed */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#111827]">
                          Recent {activeModalBudget.category} Expenses
                        </span>
                        <span className="text-[11px] text-[#6B7280]">
                          {catTxs.length} items recorded
                        </span>
                      </div>

                      {catTxs.length === 0 ? (
                        <div className="p-3 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-center text-xs text-[#6B7280]">
                          No expenses recorded in this category yet.
                        </div>
                      ) : (
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {catTxs.map((t) => (
                            <div
                              key={t.id}
                              className="p-2.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between text-xs hover:border-[#D1D5DB] transition-colors"
                            >
                              <div>
                                <div className="font-medium text-[#111827]">{t.description}</div>
                                <div className="text-[10px] text-[#6B7280]">
                                  {formatDate(t.transaction_date)}
                                </div>
                              </div>
                              <span className="font-mono font-bold text-[#DC2626]">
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

      {/* ========================================================================= */}
      {/* CREATE NEW CATEGORY BUDGET MODAL                                          */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {createModalOpen && (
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
                  <h3 className="font-bold text-[#111827] text-base">Set Category Cap</h3>
                </div>
                <button
                  onClick={() => setCreateModalOpen(false)}
                  className="text-[#6B7280] hover:text-[#111827]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveBudget} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
                    Spending Category
                  </label>
                  <select
                    value={selectedCat}
                    onChange={(e) => setSelectedCat(e.target.value as TransactionCategory)}
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-xs text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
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
                    className="w-full px-3 py-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-sm font-semibold text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-xs font-semibold text-[#4B5563]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35"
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
