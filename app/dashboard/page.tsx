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
  Food: '#385B46',          // Primary Forest Green
  Shopping: '#C47D68',      // Expense Terracotta
  Transport: '#788C72',     // Muted Olive
  Bills: '#C7B99A',         // Warm Beige
  Health: '#668F70',        // Positive Sage Green
  Entertainment: '#A0B5A0', // Secondary Green
  Education: '#385B46',     // Forest Green
  Salary: '#668F70',        // Sage Green
  Investment: '#788C72',    // Olive Green
  Other: '#5A655C'          // Charcoal Muted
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
      Food: '#2C4938',
      Shopping: '#9B5642',
      Transport: '#5A655C',
      Bills: '#788C72',
      Health: '#385B46',
      Entertainment: '#5A655C',
      Education: '#2C4938',
      Salary: '#385B46',
      Investment: '#5A655C',
      Other: '#29352D',
    };

    return entries.map(([name, value]) => {
      const color = CATEGORY_COLORS[name] || '#385B46';
      const glowColor = glowMap[name] || '#2C4938';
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
      <div className="min-h-screen bg-[#F3F6F1] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#385B46] font-mono text-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-[#385B46]" />
          Loading your financial data...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F3F6F1] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#9B5642] font-semibold mb-2">Failed to load dashboard</p>
          <p className="text-[#5A655C] text-sm mb-4">{error}</p>
          <button onClick={loadData} className="px-4 py-2 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC] text-sm">Retry</button>
        </div>
      </div>
    );
  }

  const isEmpty = transactions.length === 0;

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex relative overflow-hidden selection:bg-[#DCE5D9] selection:text-[#385B46]">
      {/* GLOBAL BACKGROUND CONTAINER */}
      {isClient && <GlitterWarp isFixed={true} />}

      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col relative z-10">
        {/* Top Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCE5D9] border border-[#DFE5DC] text-[#385B46] text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#C7B99A]" />
                <span>Finora OS • Financial Intelligence</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1">
              Financial{' '}
              <span className="text-[#385B46]">
                Dashboard
              </span>
            </h1>
            <p className="text-xs text-[#5A655C]">Your personal financial overview</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/universe"
              className="px-4 py-2 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] text-[#385B46] hover:bg-[#DCE5D9] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Orbit className="w-3.5 h-3.5 text-[#385B46] animate-spin-slow" />
              <span>3D Universe</span>
            </Link>
            <button
              onClick={() => setModalOpen(true)}
              className="px-5 py-2 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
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
            <div className="py-20 flex flex-col items-center justify-center text-center max-w-lg mx-auto bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-8">
              <div className="w-16 h-16 rounded-xl bg-[#DCE5D9] border border-[#DFE5DC] flex items-center justify-center text-[#385B46] mb-4">
                <Inbox className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-medium font-display text-[#29352D] mb-2">
                Your financial picture starts here.
              </h2>
              <p className="text-sm text-[#5A655C] mb-6">
                Add your first transaction to unlock real-time financial insights, AI analysis, and machine learning expense predictions.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setModalOpen(true)}
                  className="px-6 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-sm transition-colors"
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
                <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#668F70] transition-colors group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#5A655C]">Total Income</span>
                    <div className="w-8 h-8 rounded-lg bg-[#E5EDE3] border border-[#DFE5DC] text-[#668F70] flex items-center justify-center">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-medium tracking-tight text-[#29352D] font-mono tabular-nums">
                    {formatINR(summary.totalIncome)}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#668F70] font-medium">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Monthly Inflow</span>
                  </div>
                </div>

                {/* 2. Total Expenses */}
                <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#C47D68] transition-colors group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#5A655C]">Total Expenses</span>
                    <div className="w-8 h-8 rounded-lg bg-[#E5EDE3] border border-[#DFE5DC] text-[#9B5642] flex items-center justify-center">
                      <TrendingDown className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-medium tracking-tight text-[#29352D] font-mono tabular-nums">
                    {formatINR(summary.totalExpenses)}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#9B5642] font-medium">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    <span>Total Outflow</span>
                  </div>
                </div>

                {/* 3. Current Balance */}
                <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#385B46] transition-colors group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#5A655C]">Current Balance</span>
                    <div className="w-8 h-8 rounded-lg bg-[#DCE5D9] border border-[#DFE5DC] text-[#385B46] flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-medium tracking-tight text-[#385B46] font-mono tabular-nums">
                    {formatINR(summary.currentBalance)}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#385B46] font-medium">
                    <span>Net Available Liquidity</span>
                  </div>
                </div>

                {/* 4. Savings Rate */}
                <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#788C72] transition-colors group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#5A655C]">Savings Rate</span>
                    <div className="w-8 h-8 rounded-lg bg-[#E5EDE3] border border-[#DFE5DC] text-[#788C72] flex items-center justify-center">
                      <PiggyBank className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-medium tracking-tight text-[#788C72] font-mono tabular-nums">
                    {summary.savingsRate}%
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#788C72] font-medium">
                    <span>Above 20% Goal</span>
                  </div>
                </div>

                {/* 5. Next Month Prediction */}
                <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] hover:border-[#C7B99A] transition-colors group relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#5A655C]">ML Forecast</span>
                    <div className="w-8 h-8 rounded-lg bg-[#E5EDE3] border border-[#DFE5DC] text-[#788C72] flex items-center justify-center">
                      <Brain className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-medium tracking-tight text-[#29352D] font-mono tabular-nums">
                    {nextMonthPrediction > 0 ? formatINR(nextMonthPrediction) : '—'}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5A655C] font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-[#C7B99A]" />
                    <span>{nextMonthPrediction > 0 ? 'Gradient Boosting Est.' : 'Add data for forecast'}</span>
                  </div>
                </div>
              </div>

              {/* Charts Section: Income vs Expenses & Category Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Income vs Expenses Chart (7 cols) */}
                <div className="lg:col-span-7 p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-base font-medium font-display text-[#29352D]">Income vs Expenses</h3>
                      <p className="text-xs text-[#5A655C]">Cashflow trajectory & spending variance</p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* View Switcher: Line Trend vs Bar Total */}
                      <div className="flex items-center p-0.5 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] text-[11px] font-medium">
                        <button
                          type="button"
                          onClick={() => setChartMode('line')}
                          className={`px-3 py-1 rounded-full transition-colors ${
                            chartMode === 'line'
                              ? 'bg-[#385B46] text-white font-semibold'
                              : 'text-[#5A655C] hover:text-[#29352D]'
                          }`}
                        >
                          Line Trend
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartMode('bar')}
                          className={`px-3 py-1 rounded-full transition-colors ${
                            chartMode === 'bar'
                              ? 'bg-[#385B46] text-white font-semibold'
                              : 'text-[#5A655C] hover:text-[#29352D]'
                          }`}
                        >
                          Bar Total
                        </button>
                      </div>

                      <div className="flex items-center gap-3 text-xs font-medium">
                        <span className="flex items-center gap-1.5 text-[#668F70]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#668F70]" />
                          Income
                        </span>
                        <span className="flex items-center gap-1.5 text-[#9B5642]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#C47D68]" />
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
                              <stop offset="5%" stopColor="#668F70" stopOpacity={0.22} />
                              <stop offset="95%" stopColor="#668F70" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#C47D68" stopOpacity={0.2} />
                              <stop offset="95%" stopColor="#C47D68" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#DFE5DC" />
                          <XAxis dataKey="month" stroke="#DFE5DC" tick={{ fill: '#5A655C', fontSize: 12 }} />
                          <YAxis
                            stroke="#DFE5DC"
                            tick={{ fill: '#5A655C', fontSize: 11 }}
                            tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                          />
                          <Tooltip
                            cursor={{ stroke: 'rgba(56, 91, 70, 0.35)', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                            contentStyle={{
                              backgroundColor: '#FAFCF8',
                              borderColor: '#DFE5DC',
                              borderRadius: '10px',
                              color: '#29352D',
                              fontSize: '12px',
                            }}
                            itemStyle={{ fontWeight: 600 }}
                            labelStyle={{ color: '#29352D', fontWeight: 700 }}
                            formatter={(value: any, name: any) => [
                              formatINR(Number(value)),
                              name === 'Income' ? 'Monthly Income' : 'Monthly Expenses',
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="Income"
                            stroke="#668F70"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#incomeGrad)"
                            activeDot={{ r: 6, fill: '#668F70', stroke: '#FAFCF8', strokeWidth: 2 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="Expenses"
                            stroke="#C47D68"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#expenseGrad)"
                            activeDot={{ r: 6, fill: '#C47D68', stroke: '#FAFCF8', strokeWidth: 2 }}
                          />
                        </AreaChart>
                      ) : (
                        <BarChart data={barData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                          <XAxis dataKey="name" stroke="#DFE5DC" tick={{ fill: '#5A655C', fontSize: 12 }} />
                          <YAxis
                            stroke="#DFE5DC"
                            tick={{ fill: '#5A655C', fontSize: 11 }}
                            tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                          />
                          <Tooltip
                            cursor={{
                              fill: 'rgba(220, 229, 217, 0.4)',
                              stroke: '#DFE5DC',
                              strokeWidth: 1,
                              rx: 8,
                            }}
                            contentStyle={{
                              backgroundColor: '#FAFCF8',
                              borderColor: '#DFE5DC',
                              borderRadius: '10px',
                              color: '#29352D',
                              fontSize: '12px',
                            }}
                            itemStyle={{ color: '#385B46', fontWeight: 600 }}
                            labelStyle={{ color: '#29352D', fontWeight: 700 }}
                            formatter={(value: any) => [formatINR(Number(value)), '']}
                          />
                          <Bar
                            dataKey="Income"
                            fill="#668F70"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={60}
                            activeBar={{ fill: '#385B46', stroke: '#385B46', strokeWidth: 1 }}
                          />
                          <Bar
                            dataKey="Expenses"
                            fill="#C47D68"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={60}
                            activeBar={{ fill: '#9B5642', stroke: '#9B5642', strokeWidth: 1 }}
                          />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 360° 3D Donut Chart: Spending by Category (5 cols) */}
                <div className="lg:col-span-5 p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#385B46]" />
                        <h3 className="text-base font-medium font-display text-[#29352D]">Spending by Category</h3>
                      </div>
                      <p className="text-xs text-[#5A655C]">360° 3D monthly expense allocation</p>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                      {expense3DData.length} Categories
                    </span>
                  </div>

                  <div className="h-80 w-full relative flex items-center justify-center my-1 rounded-xl overflow-hidden bg-[#F3F6F1] border border-[#DFE5DC]">
                    {expense3DData.length === 0 ? (
                      <p className="text-xs text-[#5A655C]">No expense categories to show</p>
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

                  {/* Category Legend Pills with Percentages */}
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#DFE5DC]">
                    {expense3DData.map((item) => {
                      const totalExp = summary.totalExpenses || 1;
                      const pct = ((item.amount / totalExp) * 100).toFixed(1);
                      return (
                        <div
                          key={item.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] text-[11px]"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: item.color, color: item.color }}
                          />
                          <span className="text-[#5A655C] font-medium">{item.name}:</span>
                          <span className="font-semibold text-[#29352D] font-mono tabular-nums">{formatINR(item.amount)}</span>
                          <span className="text-[10px] text-[#385B46] font-mono tabular-nums">({pct}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Financial Health Section (Section 7) */}
              <div className="p-6 lg:p-8 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] relative overflow-hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#DFE5DC]">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-[#DCE5D9] border border-[#DFE5DC] flex items-center justify-center text-[#385B46] font-medium font-mono tabular-nums text-2xl">
                      {health.score}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                          {health.rating}
                        </span>
                        <span className="text-xs text-[#5A655C]">Deterministic Health Diagnostic</span>
                      </div>
                      <h3 className="text-xl font-medium font-display text-[#29352D] mt-1">
                        Financial Health Indicator: {health.score} / 100
                      </h3>
                      <p className="text-sm text-[#5A655C] mt-1 max-w-2xl">
                        &quot;{health.explanation}&quot;
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/ai"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#DCE5D9] hover:bg-[#A0B5A0]/40 border border-[#DFE5DC] text-[#385B46] text-xs font-semibold transition-colors w-fit"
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
                      className="p-4 rounded-xl bg-[#E5EDE3]/60 border border-[#DFE5DC] flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-[#29352D]">{factor.name}</span>
                        <span
                          className={`text-xs font-semibold font-mono tabular-nums px-2 py-0.5 rounded-full ${
                            factor.impact === 'positive'
                              ? 'bg-[#DCE5D9] text-[#385B46]'
                              : factor.impact === 'warning'
                              ? 'bg-[#FAFCF8] border border-[#C47D68] text-[#9B5642]'
                              : 'bg-[#FAFCF8] border border-[#C7B99A] text-[#5A655C]'
                          }`}
                        >
                          {factor.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-[#5A655C] leading-relaxed">{factor.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Transactions List with Outlier Warnings */}
              <div className="p-6 lg:p-8 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-medium font-display text-[#29352D]">Recent Transactions</h3>
                    <p className="text-xs text-[#5A655C]">Real-time ledger entries</p>
                  </div>
                  <Link
                    href="/transaction"
                    className="text-xs font-semibold text-[#385B46] hover:text-[#2C4938] flex items-center gap-1"
                  >
                    <span>View All Transactions</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="divide-y divide-[#DFE5DC]">
                  {transactions.slice(0, 6).map((tx) => (
                    <div
                      key={tx.id}
                      className="py-3.5 flex items-center justify-between hover:bg-[#DCE5D9]/45 px-2 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center border border-[#DFE5DC] ${
                            tx.transaction_type === 'income'
                              ? 'bg-[#DCE5D9] text-[#668F70]'
                              : 'bg-[#E5EDE3] text-[#9B5642]'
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
                            <span className="text-sm font-semibold text-[#29352D]">
                              {tx.description}
                            </span>
                            {tx.is_unusual && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E5EDE3] border border-[#C7B99A] text-[10px] font-semibold text-[#9B5642]">
                                <AlertTriangle className="w-3 h-3 text-[#C47D68]" />
                                Unusual
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-[#5A655C]">
                            <span>{tx.category}</span>
                            <span>•</span>
                            <span>{formatDate(tx.transaction_date)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-sm font-semibold font-mono tabular-nums ${
                            tx.transaction_type === 'income'
                              ? 'text-[#668F70]'
                              : 'text-[#9B5642]'
                          }`}
                        >
                          {tx.transaction_type === 'income' ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </div>
                        {tx.anomaly_reason && (
                          <div className="text-[10px] text-[#9B5642] max-w-xs truncate">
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
