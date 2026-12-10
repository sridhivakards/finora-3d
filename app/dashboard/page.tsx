'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import DashboardSidebar from '@/components/DashboardSidebar';
import AddTransactionModal from '@/components/AddTransactionModal';
import DonutChart3D, { ExpenseCategory } from '@/components/3d/DonutChart3D';
import GlitterWarp from '@/components/ui/GlitterWarp';
import { db, FinancialSummary } from '@/lib/db';
import { FinoraStore } from '@/lib/storage';
import { formatINR, formatDate } from '@/lib/utils';
import { Transaction, FinancialHealthScore } from '@/lib/types';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Brain,
  ShieldCheck,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Orbit,
  ChevronRight,
  Inbox
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const CATEGORY_COLORS: Record<string, string> = {
  Food: '#2563EB',          // Primary Brand Blue
  Shopping: '#4F46E5',      // Indigo
  Transport: '#0284C7',     // Sky Blue
  Bills: '#D97706',         // Warm Amber
  Health: '#059669',        // Emerald Green
  Entertainment: '#7C3AED', // Violet
  Education: '#0369A1',     // Deep Ocean Blue
  Salary: '#10B981',        // Emerald
  Investment: '#0D9488',    // Teal
  Other: '#4B5563'          // Slate
};

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0,
    savingsRate: 0,
    categorySpending: {},
    transactionCount: 0,
  });
  const [nextMonthPrediction, setNextMonthPrediction] = useState(0);
  const [health, setHealth] = useState<FinancialHealthScore>({
    score: 0,
    rating: 'Fair',
    explanation: 'Add transactions to see your financial health score.',
    factors: []
  });
  const [cashflowTrend, setCashflowTrend] = useState<{ month: string; Income: number; Expenses: number }[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');
      // 1. Instant local render (0ms - zero wait)
      const localTxs = FinoraStore.getTransactions();
      const sum = db.computeSummary(localTxs);
      setTransactions(localTxs);
      setSummary(sum);
      setLoading(false);

      const score = Math.min(99, Math.max(15,
        50 +
        (sum.savingsRate >= 50 ? 25 : sum.savingsRate >= 25 ? 18 : sum.savingsRate > 0 ? 8 : -15) +
        (localTxs.filter(t => t.is_unusual).length === 0 ? 10 : -5)
      ));
      const rating: FinancialHealthScore['rating'] =
        score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 45 ? 'Fair' : 'Poor';
      setHealth({
        score,
        rating,
        explanation: localTxs.length === 0
          ? 'Add transactions to generate your financial health score.'
          : `Your financial health score is ${score}/100. Savings rate: ${sum.savingsRate}%.`,
        factors: []
      });

      // 2. In background, sync with cloud db if available
      const [txs, trend] = await Promise.all([
        db.transactions.list(),
        db.transactions.getMonthlyTrend(),
      ]);
      const updatedSum = db.computeSummary(txs);
      setTransactions(txs);
      setSummary(updatedSum);
      setCashflowTrend(trend);

      // Fetch ML prediction
      if (txs.length > 0) {
        const expenseTotals = trend.map(t => t.Expenses).filter(v => v > 0);
        if (expenseTotals.length > 0) {
          try {
            const predRes = await fetch('/api/predict', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ expenses: expenseTotals }),
            });
            if (predRes.ok) {
              const predData = await predRes.json();
              setNextMonthPrediction(predData.predicted_next_month ?? 0);
            }
          } catch { /* prediction unavailable */ }
        }
      }
    } catch (err: any) {
      // Keep displaying local store data
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsClient(true);
    loadData();
  }, []);

  // 360° 3D Donut Chart Category Data
  const expense3DData: ExpenseCategory[] = useMemo(() => {
    const entries = Object.entries(summary.categorySpending).filter(([_, v]) => v > 0);
    if (entries.length === 0) return [];

    const glowMap: Record<string, string> = {
      Food: '#1D4ED8',
      Shopping: '#4338CA',
      Transport: '#0369A1',
      Bills: '#B45309',
      Health: '#047857',
      Entertainment: '#6D28D9',
      Education: '#075985',
      Salary: '#059669',
      Investment: '#0F766E',
      Other: '#374151',
    };

    return entries.map(([name, value]) => {
      const color = CATEGORY_COLORS[name] || '#2563EB';
      const glowColor = glowMap[name] || '#1D4ED8';
      const count = transactions.filter((t) => t.category === name).length;
      return {
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        amount: Number(value),
        color,
        glowColor,
        transactionsCount: count,
      };
    });
  }, [summary.categorySpending, transactions]);

  const [chartMode, setChartMode] = useState<'line' | 'bar'>('line');

  // Income vs Expenses Bar Chart data
  const barData = [
    {
      name: 'Cash Flow',
      Income: summary.totalIncome,
      Expenses: summary.totalExpenses
    }
  ];

  // cashflowTrend is now loaded from Supabase in loadData()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#2563EB] font-mono text-sm">
          <span className="w-3 h-3 rounded-full bg-[#2563EB] animate-ping" />
          Loading your financial data...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#DC2626] font-semibold mb-2">Failed to load dashboard</p>
          <p className="text-[#4B5563] text-sm mb-4">{error}</p>
          <button onClick={loadData} className="px-4 py-2 rounded-xl bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] text-sm">Retry</button>
        </div>
      </div>
    );
  }

  const isEmpty = transactions.length === 0;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex relative overflow-hidden selection:bg-[#DBEAFE] selection:text-[#1D4ED8]">
      {/* GLOBAL FULL WEBSITE BACKGROUND MOTION (GLITTER WARP) */}
      {isClient && (
        <GlitterWarp
          isFixed={true}
          speed={0.6}
          particleCount={200}
          warpFactor={1.1}
          colors={['#2563EB', '#0284C7', '#059669', '#D97706', '#4F46E5', '#1D4ED8']}
        />
      )}

      {/* Ambient atmospheric glows */}
      <div className="fixed top-1/4 -left-48 w-96 h-96 bg-[#2563EB]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed top-1/3 -right-48 w-96 h-96 bg-[#0284C7]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-10 left-1/3 w-80 h-80 bg-[#D97706]/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col relative z-10">
        {/* Top Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-semibold backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-[#059669] animate-ping" />
                <span>Finora OS • Financial Intelligence</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#111827] mt-1">
              Financial{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] via-[#0284C7] to-[#1D4ED8]">
                Dashboard
              </span>
            </h1>
            <p className="text-xs text-[#4B5563]">Your personal financial overview</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/universe"
              className="px-3.5 py-2 rounded-xl bg-white/80 backdrop-blur-md border border-[#DCE6F7] text-[#2563EB] hover:bg-white hover:border-[#BFDBFE] text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Orbit className="w-3.5 h-3.5 text-[#2563EB] animate-spin-slow" />
              <span>3D Universe</span>
            </Link>
            <button
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Transaction</span>
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-6 lg:p-10 space-y-8 flex-1">
          {isEmpty ? (
            /* Section 32: Empty Dashboard State */
            <div className="py-20 flex flex-col items-center justify-center text-center max-w-lg mx-auto bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/65 backdrop-blur-xl border border-[#DCE6F7] rounded-2xl p-8 shadow-[0_8px_30px_rgba(37,99,235,0.07),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] mb-4">
                <Inbox className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-[#111827] mb-2">
                Your financial picture starts here.
              </h2>
              <p className="text-sm text-[#4B5563] mb-6">
                Add your first transaction to unlock real-time financial insights, AI analysis, and machine learning expense predictions.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm shadow-lg shadow-[#2563EB]/20"
                >
                  + Add First Transaction
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 5 Main Financial Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* 1. Total Income */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#ECFDF5]/65 border border-[#A7F3D0]/70 hover:border-[#059669]/50 backdrop-blur-xl transition-all shadow-[0_8px_24px_rgba(5,150,105,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_10px_28px_rgba(5,150,105,0.12)] group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#4B5563]">Total Income</span>
                    <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black tracking-tight text-[#111827] font-mono">
                    {formatINR(summary.totalIncome)}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#059669] font-medium">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Monthly Inflow</span>
                  </div>
                </div>

                {/* 2. Total Expenses */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#FEF2F2]/65 border border-[#FECACA]/70 hover:border-[#DC2626]/50 backdrop-blur-xl transition-all shadow-[0_8px_24px_rgba(220,38,38,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_10px_28px_rgba(220,38,38,0.12)] group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#4B5563]">Total Expenses</span>
                    <div className="w-8 h-8 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <TrendingDown className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black tracking-tight text-[#111827] font-mono">
                    {formatINR(summary.totalExpenses)}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#DC2626] font-medium">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    <span>Total Outflow</span>
                  </div>
                </div>

                {/* 3. Current Balance */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/75 border border-[#BFDBFE]/80 hover:border-[#2563EB]/50 backdrop-blur-xl transition-all shadow-[0_8px_24px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_10px_28px_rgba(37,99,235,0.12)] group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#4B5563]">Current Balance</span>
                    <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black tracking-tight text-[#2563EB] font-mono">
                    {formatINR(summary.currentBalance)}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#2563EB] font-medium">
                    <span>Net Available Liquidity</span>
                  </div>
                </div>

                {/* 4. Savings Rate */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EEF2FF]/75 border border-[#C7D2FE]/80 hover:border-[#4F46E5]/50 backdrop-blur-xl transition-all shadow-[0_8px_24px_rgba(79,70,229,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_10px_28px_rgba(79,70,229,0.12)] group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#4B5563]">Savings Rate</span>
                    <div className="w-8 h-8 rounded-lg bg-[#EEF2FF] border border-[#C7D2FE] text-[#4F46E5] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <PiggyBank className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black tracking-tight text-[#4F46E5] font-mono">
                    {summary.savingsRate}%
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4F46E5] font-medium">
                    <span>Above 20% Goal</span>
                  </div>
                </div>

                {/* 5. Next Month Prediction */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#FFFBEB]/75 border border-[#FDE68A]/80 hover:border-[#D97706]/50 backdrop-blur-xl transition-all shadow-[0_8px_24px_rgba(217,119,6,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] hover:shadow-[0_10px_28px_rgba(217,119,6,0.12)] group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#D97706]/10 rounded-full blur-xl pointer-events-none" />
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#4B5563]">ML Forecast</span>
                    <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Brain className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-black tracking-tight text-[#D97706] font-mono">
                    {nextMonthPrediction > 0 ? formatINR(nextMonthPrediction) : '—'}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#D97706] font-medium">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{nextMonthPrediction > 0 ? 'Gradient Boosting Est.' : 'Add data for forecast'}</span>
                  </div>
                </div>
              </div>

              {/* Charts Section: Income vs Expenses & Category Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Income vs Expenses Chart (7 cols) - Line & Bar with zero white cursor background */}
                <div className="lg:col-span-7 p-6 rounded-3xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 border border-[#DCE6F7] backdrop-blur-xl shadow-[0_8px_28px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-base font-bold text-[#111827]">Income vs Expenses</h3>
                      <p className="text-xs text-[#4B5563]">Cashflow trajectory & spending variance</p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* View Switcher: Line Trend vs Bar Total */}
                      <div className="flex items-center p-0.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] text-[11px] font-medium">
                        <button
                          type="button"
                          onClick={() => setChartMode('line')}
                          className={`px-2.5 py-1 rounded-md transition-all ${
                            chartMode === 'line'
                              ? 'bg-[#EFF6FF] text-[#2563EB] font-bold border border-[#BFDBFE]'
                              : 'text-[#4B5563] hover:text-[#111827]'
                          }`}
                        >
                          Line Trend
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartMode('bar')}
                          className={`px-2.5 py-1 rounded-md transition-all ${
                            chartMode === 'bar'
                              ? 'bg-[#EFF6FF] text-[#2563EB] font-bold border border-[#BFDBFE]'
                              : 'text-[#4B5563] hover:text-[#111827]'
                          }`}
                        >
                          Bar Total
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-medium">
                        <span className="flex items-center gap-1.5 text-[#059669]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
                          Income
                        </span>
                        <span className="flex items-center gap-1.5 text-[#DC2626]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                          Expenses
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      {chartMode === 'line' ? (
                        <AreaChart data={cashflowTrend} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                          <defs>
                            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#DC2626" stopOpacity={0.2} />
                              <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                          <XAxis dataKey="month" stroke="#D1D5DB" tick={{ fill: '#6B7280', fontSize: 12 }} />
                          <YAxis
                            stroke="#D1D5DB"
                            tick={{ fill: '#6B7280', fontSize: 11 }}
                            tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                          />
                          <Tooltip
                            cursor={{ stroke: 'rgba(37, 99, 235, 0.35)', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E5E7EB',
                              borderRadius: '12px',
                              color: '#111827',
                              fontSize: '12px',
                              boxShadow: '0 4px 16px rgba(17, 24, 39, 0.08)',
                            }}
                            itemStyle={{ fontWeight: 600 }}
                            labelStyle={{ color: '#111827', fontWeight: 700 }}
                            formatter={(value: any, name: any) => [
                              formatINR(Number(value)),
                              name === 'Income' ? 'Monthly Income' : 'Monthly Expenses',
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="Income"
                            stroke="#059669"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#incomeGrad)"
                            activeDot={{ r: 6, fill: '#059669', stroke: '#FFFFFF', strokeWidth: 2 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="Expenses"
                            stroke="#DC2626"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#expenseGrad)"
                            activeDot={{ r: 6, fill: '#DC2626', stroke: '#FFFFFF', strokeWidth: 2 }}
                          />
                        </AreaChart>
                      ) : (
                        <BarChart data={barData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                          <XAxis dataKey="name" stroke="#D1D5DB" tick={{ fill: '#6B7280', fontSize: 12 }} />
                          <YAxis
                            stroke="#D1D5DB"
                            tick={{ fill: '#6B7280', fontSize: 11 }}
                            tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                          />
                          <Tooltip
                            cursor={{
                              fill: 'rgba(37, 99, 235, 0.04)',
                              stroke: 'rgba(37, 99, 235, 0.2)',
                              strokeWidth: 1,
                              rx: 8,
                            }}
                            contentStyle={{
                              backgroundColor: '#FFFFFF',
                              borderColor: '#E5E7EB',
                              borderRadius: '12px',
                              color: '#111827',
                              fontSize: '12px',
                              boxShadow: '0 4px 16px rgba(17, 24, 39, 0.08)',
                            }}
                            itemStyle={{ color: '#2563EB', fontWeight: 600 }}
                            labelStyle={{ color: '#111827', fontWeight: 700 }}
                            formatter={(value: any) => [formatINR(Number(value)), '']}
                          />
                          <Bar
                            dataKey="Income"
                            fill="#059669"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={60}
                            activeBar={{ fill: '#047857', stroke: '#059669', strokeWidth: 1 }}
                          />
                          <Bar
                            dataKey="Expenses"
                            fill="#DC2626"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={60}
                            activeBar={{ fill: '#B91C1C', stroke: '#DC2626', strokeWidth: 1 }}
                          />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 360° 3D Donut Chart: Spending by Category (5 cols) */}
                <div className="lg:col-span-5 p-6 rounded-3xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 border border-[#DCE6F7] backdrop-blur-xl shadow-[0_8px_28px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse" />
                        <h3 className="text-base font-bold text-[#111827]">Spending by Category</h3>
                      </div>
                      <p className="text-xs text-[#4B5563]">360° 3D monthly expense allocation</p>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                      {expense3DData.length} Categories
                    </span>
                  </div>

                  <div className="h-80 w-full relative flex items-center justify-center my-1 rounded-xl overflow-hidden bg-gradient-to-br from-[#F8FAFF]/80 via-[#EFF6FF]/45 to-white/70 border border-[#DCE6F7]">
                    {expense3DData.length === 0 ? (
                      <p className="text-xs text-[#6B7280]">No expense categories to show</p>
                    ) : (
                      <DonutChart3D
                        data={expense3DData}
                        height="100%"
                        showControls={false}
                        centerTitle="TOTAL SPEND"
                        centerSubtitle="MONTHLY ALLOCATION"
                        bottomTag="360° 3D DONUT // DRAG TO ROTATE // CLICK SLICE TO POP OUT"
                        sidePopupPosition="right"
                        cameraDistance={8.3}
                        countUnit="txs"
                      />
                    )}
                  </div>

                  {/* Category Legend Pills with Percentages & Glowing Dots */}
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#DCE6F7]">
                    {expense3DData.map((item) => {
                      const totalExp = summary.totalExpenses || 1;
                      const pct = ((item.amount / totalExp) * 100).toFixed(1);
                      return (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/75 backdrop-blur-md border border-[#DCE6F7] hover:border-[#BFDBFE] text-[11px] transition-colors"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: item.color, color: item.color }}
                          />
                          <span className="text-[#4B5563] font-medium">{item.name}:</span>
                          <span className="font-bold text-[#111827] font-mono">{formatINR(item.amount)}</span>
                          <span className="text-[10px] text-[#2563EB] font-mono">({pct}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Financial Health Section (Section 7) */}
              <div className="p-6 lg:p-8 rounded-3xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/70 border border-[#BFDBFE]/80 backdrop-blur-xl shadow-[0_8px_28px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-[#2563EB]/5 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#E5E7EB]">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] font-black text-2xl shadow-sm">
                      {health.score}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                          {health.rating}
                        </span>
                        <span className="text-xs text-[#4B5563]">Deterministic Health Diagnostic</span>
                      </div>
                      <h3 className="text-xl font-black text-[#111827] mt-1">
                        Financial Health Indicator: {health.score} / 100
                      </h3>
                      <p className="text-sm text-[#4B5563] mt-1 max-w-2xl">
                        &quot;{health.explanation}&quot;
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/ai"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#2563EB] text-xs font-bold transition-colors w-fit"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Ask Finora AI to Improve Score</span>
                  </Link>
                </div>

                {/* Factors Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  {health.factors.map((factor, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-[#111827]">{factor.name}</span>
                        <span
                          className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                            factor.impact === 'positive'
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : factor.impact === 'warning'
                              ? 'bg-[#FEF2F2] text-[#DC2626]'
                              : 'bg-[#FFFBEB] text-[#D97706]'
                          }`}
                        >
                          {factor.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-[#4B5563] leading-relaxed">{factor.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Transactions List with Outlier Warnings */}
              <div className="p-6 lg:p-8 rounded-3xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 border border-[#DCE6F7] backdrop-blur-xl shadow-[0_8px_28px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-[#111827]">Recent Transactions</h3>
                    <p className="text-xs text-[#4B5563]">Real-time ledger entries</p>
                  </div>
                  <Link
                    href="/transaction"
                    className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1"
                  >
                    <span>View All Transactions</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="divide-y divide-[#E5E7EB]">
                  {transactions.slice(0, 6).map((tx) => (
                    <div
                      key={tx.id}
                      className="py-3.5 flex items-center justify-between hover:bg-[#F5F6F8] px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            tx.transaction_type === 'income'
                              ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                              : 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]'
                          }`}
                        >
                          {tx.transaction_type === 'income' ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#111827]">
                              {tx.description}
                            </span>
                            {tx.is_unusual && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[10px] font-semibold text-[#D97706]">
                                <AlertTriangle className="w-3 h-3 text-[#D97706]" />
                                Unusual
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-[#6B7280]">
                            <span>{tx.category}</span>
                            <span>•</span>
                            <span>{formatDate(tx.transaction_date)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-sm font-bold font-mono ${
                            tx.transaction_type === 'income'
                              ? 'text-[#059669]'
                              : 'text-[#DC2626]'
                          }`}
                        >
                          {tx.transaction_type === 'income' ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </div>
                        {tx.anomaly_reason && (
                          <div className="text-[10px] text-[#D97706] max-w-xs truncate">
                            {tx.anomaly_reason}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => { loadData(); }}
      />
    </div>
  );
}
