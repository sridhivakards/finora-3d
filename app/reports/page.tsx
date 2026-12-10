'use client';

import React, { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import { db, FinancialSummary } from '@/lib/db';
import { formatINR } from '@/lib/utils';
import { Transaction } from '@/lib/types';
import {
  PieChart as PieIcon,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
  Cell
} from 'recharts';

export default function ReportsPage() {
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalExpenses: 0,
    currentBalance: 0,
    savingsRate: 0,
    categorySpending: {},
    transactionCount: 0,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [trendData, setTrendData] = useState<{ month: string; Income: number; Expenses: number; Savings: number }[]>([]);
  const [histogramMode, setHistogramMode] = useState<'cashflow' | 'bins'>('cashflow');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [txs, trend] = await Promise.all([
          db.transactions.list(),
          db.transactions.getMonthlyTrend(),
        ]);
        const s = db.computeSummary(txs);
        setSummary(s);
        setTransactions(txs);
        setTrendData(trend.map(t => ({ ...t, Savings: t.Income - t.Expenses })));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Frequency Binned Histogram Distribution from real data
  const expensesOnly = transactions.filter((t) => t.transaction_type === 'expense');
  const expenseBins = [
    { range: '< ₹500',       label: 'Micro Purchases',   count: expensesOnly.filter(t => t.amount < 500).length,                      total: expensesOnly.filter(t => t.amount < 500).reduce((s,t) => s+t.amount,0),         color: '#0284C7' },
    { range: '₹500 - ₹1.5k', label: 'Daily Essentials',  count: expensesOnly.filter(t => t.amount >= 500 && t.amount < 1500).length,   total: expensesOnly.filter(t => t.amount >= 500 && t.amount < 1500).reduce((s,t) => s+t.amount,0), color: '#2563EB' },
    { range: '₹1.5k - ₹5k',  label: 'Bills & Lifestyle', count: expensesOnly.filter(t => t.amount >= 1500 && t.amount < 5000).length,  total: expensesOnly.filter(t => t.amount >= 1500 && t.amount < 5000).reduce((s,t) => s+t.amount,0), color: '#4F46E5' },
    { range: '> ₹5k',         label: 'Major Spikes',      count: expensesOnly.filter(t => t.amount >= 5000).length,                     total: expensesOnly.filter(t => t.amount >= 5000).reduce((s,t) => s+t.amount,0),        color: '#DC2626' },
  ];

  // Highest spending category
  const sortedCategories = Object.entries(summary.categorySpending).sort((a, b) => b[1] - a[1]);
  const highestCat = sortedCategories[0] || ['—', 0];
  const highestCatPct = summary.totalExpenses > 0 ? Math.round((Number(highestCat[1]) / summary.totalExpenses) * 100) : 0;

  // Largest transaction
  const largestTx = expensesOnly.length > 0
    ? expensesOnly.reduce((max, t) => (t.amount > max.amount ? t : max), expensesOnly[0])
    : null;
  const avgExpense = expensesOnly.length > 0 ? Math.round(summary.totalExpenses / expensesOnly.length) : 0;

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                ANALYTICS
              </span>
              <span className="text-xs text-[#4B5563]">• Financial Intelligence Reports</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-1">
              Financial Reports & Trends
            </h1>
            <p className="text-xs text-[#4B5563]">
              Granular analytics, category velocity, and historical cash flow trends
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] text-xs text-[#4B5563] font-mono shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Cycle: September 2026</span>
          </div>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-6">
          {/* Top Monthly Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#ECFDF5]/65 backdrop-blur-xl border border-[#A7F3D0]/70 shadow-[0_8px_24px_rgba(5,150,105,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Total Income</span>
              <div className="text-2xl font-black text-[#059669] mt-1">
                {formatINR(summary.totalIncome)}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">Primary salary credits</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#FEF2F2]/65 backdrop-blur-xl border border-[#FECACA]/70 shadow-[0_8px_24px_rgba(220,38,38,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Total Expenses</span>
              <div className="text-2xl font-black text-[#DC2626] mt-1">
                {formatINR(summary.totalExpenses)}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">10 logged transactions</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/75 backdrop-blur-xl border border-[#BFDBFE]/80 shadow-[0_8px_24px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Net Savings</span>
              <div className="text-2xl font-black text-[#2563EB] mt-1">
                {formatINR(summary.currentBalance)}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">Retained liquid capital</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EEF2FF]/75 backdrop-blur-xl border border-[#C7D2FE]/80 shadow-[0_8px_24px_rgba(79,70,229,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Savings Rate</span>
              <div className="text-2xl font-black text-[#4F46E5] mt-1">
                {summary.savingsRate}%
              </div>
              <p className="text-[11px] text-[#059669] font-semibold mt-1">
                Surpasses 20% benchmark
              </p>
            </div>
          </div>

          {/* Human Readable Insights Callout (Section 10) */}
          <div className="p-5 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#FFFFFF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#111827]">Finora Algorithmic Insight</h4>
              <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">
                {largestTx ? (
                  <>
                    &ldquo;<strong>{highestCat[0]}</strong> accounts for{' '}
                    <strong>{highestCatPct}%</strong> of your expenses this month (
                    {formatINR(Number(highestCat[1]))}). Your largest single expense was{' '}
                    <strong>{largestTx.description}</strong> ({formatINR(largestTx.amount)}). Average
                    ticket size per transaction is {formatINR(avgExpense)}.&rdquo;
                  </>
                ) : (
                  <>No expenses recorded yet. Once you add transactions, Finora will automatically analyze highest categories, ticket sizes, and spending distributions.</>
                )}
              </p>
            </div>
          </div>

          {/* Cashflow & Expense Distribution Histogram */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#2563EB]" />
                  <h3 className="text-base font-bold text-[#111827]">Financial Distribution Histogram</h3>
                </div>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Clear, easy-to-read vertical frequency distribution of your money
                </p>
              </div>

              {/* Histogram Mode Toggle */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] self-start sm:self-auto">
                <button
                  onClick={() => setHistogramMode('cashflow')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    histogramMode === 'cashflow'
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  Monthly Cashflow
                </button>
                <button
                  onClick={() => setHistogramMode('bins')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    histogramMode === 'bins'
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  Expense Size Bins
                </button>
              </div>
            </div>

            {/* Legend Indicators */}
            {histogramMode === 'cashflow' ? (
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono pt-1">
                <span className="flex items-center gap-1.5 text-[#059669]">
                  <span className="w-3 h-3 rounded-md bg-[#059669]" />
                  Income (Inflow)
                </span>
                <span className="flex items-center gap-1.5 text-[#DC2626]">
                  <span className="w-3 h-3 rounded-md bg-[#DC2626]" />
                  Expenses (Outflow)
                </span>
                <span className="flex items-center gap-1.5 text-[#2563EB]">
                  <span className="w-3 h-3 rounded-md bg-[#2563EB]" />
                  Net Savings Retained
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono pt-1">
                {expenseBins.map((bin) => (
                  <span key={bin.range} className="flex items-center gap-1.5 text-[#4B5563]">
                    <span className="w-3 h-3 rounded-md" style={{ backgroundColor: bin.color }} />
                    <span>{bin.label}:</span>
                    <span className="font-bold text-[#111827]">{bin.count} txns</span>
                  </span>
                ))}
              </div>
            )}

            {/* Histogram Viewport */}
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {histogramMode === 'cashflow' ? (
                  <BarChart data={trendData} margin={{ top: 15, right: 25, left: 10, bottom: 5 }} barGap={6}>
                    <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      stroke="#D1D5DB"
                      tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      stroke="#D1D5DB"
                      tick={{ fill: '#6B7280', fontSize: 11 }}
                      tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(37, 99, 235, 0.05)', stroke: 'rgba(37, 99, 235, 0.2)', strokeWidth: 1, rx: 8 }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E7EB',
                        borderRadius: '12px',
                        color: '#111827',
                        fontSize: '12px',
                        boxShadow: '0 4px 16px rgba(17, 24, 39, 0.08)',
                      }}
                      itemStyle={{ color: '#111827', fontWeight: 600 }}
                      labelStyle={{ color: '#111827', fontWeight: 800, marginBottom: '4px' }}
                      formatter={(val: any, name: string) => [
                        <span key={name} className="font-mono text-[#2563EB] font-bold">{formatINR(Number(val))}</span>,
                        <span key={`${name}-label`} className="text-[#4B5563] capitalize">{name}</span>
                      ]}
                    />
                    <Bar
                      dataKey="Income"
                      fill="#059669"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                      activeBar={{ fill: '#047857', stroke: '#059669', strokeWidth: 1 }}
                    />
                    <Bar
                      dataKey="Expenses"
                      fill="#DC2626"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                      activeBar={{ fill: '#B91C1C', stroke: '#DC2626', strokeWidth: 1 }}
                    />
                    <Bar
                      dataKey="Savings"
                      fill="#2563EB"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                      activeBar={{ fill: '#1D4ED8', stroke: '#2563EB', strokeWidth: 1 }}
                    />
                  </BarChart>
                ) : (
                  <BarChart data={expenseBins} margin={{ top: 15, right: 25, left: 10, bottom: 5 }}>
                    <CartesianGrid stroke="#E5E7EB" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="range"
                      stroke="#D1D5DB"
                      tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      stroke="#D1D5DB"
                      tick={{ fill: '#6B7280', fontSize: 11 }}
                      tickFormatter={(val) => `${val} txns`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(37, 99, 235, 0.05)', stroke: 'rgba(37, 99, 235, 0.2)', strokeWidth: 1, rx: 8 }}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E7EB',
                        borderRadius: '12px',
                        color: '#111827',
                        fontSize: '12px',
                        boxShadow: '0 4px 16px rgba(17, 24, 39, 0.08)',
                      }}
                      itemStyle={{ color: '#111827', fontWeight: 600 }}
                      labelStyle={{ color: '#111827', fontWeight: 800 }}
                      formatter={(val: any, name: string, item: any) => [
                        <span key="val" className="font-mono text-[#2563EB] font-bold">
                          {item.payload.count} transactions ({formatINR(item.payload.total)})
                        </span>,
                        'Volume'
                      ]}
                    />
                    <Bar
                      dataKey="count"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={55}
                      activeBar={{ opacity: 0.85 }}
                    >
                      {expenseBins.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            {/* Beginner-Friendly Explainer Banner */}
            <div className="p-3.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] text-xs flex items-center justify-between gap-4 text-[#4B5563]">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  <strong>Why a Histogram?</strong> Clear vertical blocks let you compare income vs expenses at a glance without reading confusing curve lines.
                </span>
              </div>
              <div className="hidden md:flex items-center gap-3 font-mono text-[11px] shrink-0 text-[#4B5563]">
                <span>Avg Income: <strong className="text-[#059669]">₹88.3k</strong></span>
                <span>Avg Spend: <strong className="text-[#DC2626]">₹16.6k</strong></span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
