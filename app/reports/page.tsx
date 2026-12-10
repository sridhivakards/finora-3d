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
    { range: '< ₹500',       label: 'Micro Purchases',   count: expensesOnly.filter(t => t.amount < 500).length,                      total: expensesOnly.filter(t => t.amount < 500).reduce((s,t) => s+t.amount,0),         color: '#A0B5A0' },
    { range: '₹500 - ₹1.5k', label: 'Daily Essentials',  count: expensesOnly.filter(t => t.amount >= 500 && t.amount < 1500).length,   total: expensesOnly.filter(t => t.amount >= 500 && t.amount < 1500).reduce((s,t) => s+t.amount,0), color: '#668F70' },
    { range: '₹1.5k - ₹5k',  label: 'Bills & Lifestyle', count: expensesOnly.filter(t => t.amount >= 1500 && t.amount < 5000).length,  total: expensesOnly.filter(t => t.amount >= 1500 && t.amount < 5000).reduce((s,t) => s+t.amount,0), color: '#385B46' },
    { range: '> ₹5k',         label: 'Major Spikes',      count: expensesOnly.filter(t => t.amount >= 5000).length,                     total: expensesOnly.filter(t => t.amount >= 5000).reduce((s,t) => s+t.amount,0),        color: '#C47D68' },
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
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                ANALYTICS
              </span>
              <span className="text-xs text-[#5A655C]">• Financial Intelligence Reports</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1">
              Financial Reports & Trends
            </h1>
            <p className="text-xs text-[#5A655C]">
              Granular analytics, category velocity, and historical cash flow trends
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] text-xs text-[#5A655C] font-mono">
            <Calendar className="w-3.5 h-3.5 text-[#385B46]" />
            <span>Cycle: Active</span>
          </div>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-6">
          {/* Top Monthly Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Total Income</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#668F70] mt-1">
                {formatINR(summary.totalIncome)}
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1">Primary salary credits</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Total Expenses</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#9B5642] mt-1">
                {formatINR(summary.totalExpenses)}
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1 font-mono tabular-nums">{transactions.length} logged transactions</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Net Savings</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#385B46] mt-1">
                {formatINR(summary.currentBalance)}
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1">Retained liquid capital</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Savings Rate</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#788C72] mt-1">
                {summary.savingsRate}%
              </div>
              <p className="text-[11px] text-[#668F70] font-semibold mt-1">
                Surpasses 20% benchmark
              </p>
            </div>
          </div>

          {/* Human Readable Insights Callout */}
          <div className="p-5 rounded-xl bg-[#E5EDE3] border border-[#DFE5DC] flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#FAFCF8] border border-[#DFE5DC] flex items-center justify-center text-[#385B46] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-medium font-display text-[#29352D]">Finora Algorithmic Insight</h4>
              <p className="text-xs text-[#5A655C] mt-1 leading-relaxed">
                {largestTx ? (
                  <>
                    &ldquo;<strong>{highestCat[0]}</strong> accounts for{' '}
                    <strong className="font-mono tabular-nums">{highestCatPct}%</strong> of your expenses this month (
                    <span className="font-mono tabular-nums">{formatINR(Number(highestCat[1]))}</span>). Your largest single expense was{' '}
                    <strong>{largestTx.description}</strong> (<span className="font-mono tabular-nums">{formatINR(largestTx.amount)}</span>). Average
                    ticket size per transaction is <span className="font-mono tabular-nums">{formatINR(avgExpense)}</span>.&rdquo;
                  </>
                ) : (
                  <>No expenses recorded yet. Once you add transactions, Finora will automatically analyze highest categories, ticket sizes, and spending distributions.</>
                )}
              </p>
            </div>
          </div>

          {/* Cashflow & Expense Distribution Histogram */}
          <div className="p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#385B46]" />
                  <h3 className="text-base font-medium font-display text-[#29352D]">Financial Distribution Histogram</h3>
                </div>
                <p className="text-xs text-[#5A655C] mt-0.5">
                  Clear, easy-to-read vertical frequency distribution of your money
                </p>
              </div>

              {/* Histogram Mode Toggle */}
              <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] self-start sm:self-auto">
                <button
                  onClick={() => setHistogramMode('cashflow')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-medium transition-colors ${
                    histogramMode === 'cashflow'
                      ? 'bg-[#385B46] text-white'
                      : 'text-[#5A655C] hover:text-[#29352D]'
                  }`}
                >
                  Monthly Cashflow
                </button>
                <button
                  onClick={() => setHistogramMode('bins')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-medium transition-colors ${
                    histogramMode === 'bins'
                      ? 'bg-[#385B46] text-white'
                      : 'text-[#5A655C] hover:text-[#29352D]'
                  }`}
                >
                  Expense Size Bins
                </button>
              </div>
            </div>

            {/* Legend Indicators */}
            {histogramMode === 'cashflow' ? (
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono pt-1">
                <span className="flex items-center gap-1.5 text-[#668F70]">
                  <span className="w-3 h-3 rounded-sm bg-[#668F70]" />
                  Income (Inflow)
                </span>
                <span className="flex items-center gap-1.5 text-[#9B5642]">
                  <span className="w-3 h-3 rounded-sm bg-[#C47D68]" />
                  Expenses (Outflow)
                </span>
                <span className="flex items-center gap-1.5 text-[#385B46]">
                  <span className="w-3 h-3 rounded-sm bg-[#385B46]" />
                  Net Savings Retained
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono pt-1">
                {expenseBins.map((bin) => (
                  <span key={bin.range} className="flex items-center gap-1.5 text-[#5A655C]">
                    <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: bin.color }} />
                    <span>{bin.label}:</span>
                    <span className="font-semibold text-[#29352D] tabular-nums">{bin.count} txns</span>
                  </span>
                ))}
              </div>
            )}

            {/* Histogram Viewport */}
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {histogramMode === 'cashflow' ? (
                  <BarChart data={trendData} margin={{ top: 15, right: 25, left: 10, bottom: 5 }} barGap={6}>
                    <CartesianGrid stroke="#DFE5DC" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      stroke="#DFE5DC"
                      tick={{ fill: '#5A655C', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      stroke="#DFE5DC"
                      tick={{ fill: '#5A655C', fontSize: 11 }}
                      tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(220, 229, 217, 0.45)', stroke: '#DFE5DC', strokeWidth: 1, rx: 8 }}
                      contentStyle={{
                        backgroundColor: '#FAFCF8',
                        borderColor: '#DFE5DC',
                        borderRadius: '10px',
                        color: '#29352D',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: '#29352D', fontWeight: 600 }}
                      labelStyle={{ color: '#29352D', fontWeight: 700, marginBottom: '4px' }}
                      formatter={(val: any, name: string) => [
                        <span key={name} className="font-mono tabular-nums text-[#385B46] font-semibold">{formatINR(Number(val))}</span>,
                        <span key={`${name}-label`} className="text-[#5A655C] capitalize">{name}</span>
                      ]}
                    />
                    <Bar
                      dataKey="Income"
                      fill="#668F70"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                      activeBar={{ fill: '#385B46', stroke: '#385B46', strokeWidth: 1 }}
                    />
                    <Bar
                      dataKey="Expenses"
                      fill="#C47D68"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                      activeBar={{ fill: '#9B5642', stroke: '#9B5642', strokeWidth: 1 }}
                    />
                    <Bar
                      dataKey="Savings"
                      fill="#385B46"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={28}
                      activeBar={{ fill: '#2C4938', stroke: '#2C4938', strokeWidth: 1 }}
                    />
                  </BarChart>
                ) : (
                  <BarChart data={expenseBins} margin={{ top: 15, right: 25, left: 10, bottom: 5 }}>
                    <CartesianGrid stroke="#DFE5DC" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="range"
                      stroke="#DFE5DC"
                      tick={{ fill: '#5A655C', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      stroke="#DFE5DC"
                      tick={{ fill: '#5A655C', fontSize: 11 }}
                      tickFormatter={(val) => `${val} txns`}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(220, 229, 217, 0.45)', stroke: '#DFE5DC', strokeWidth: 1, rx: 8 }}
                      contentStyle={{
                        backgroundColor: '#FAFCF8',
                        borderColor: '#DFE5DC',
                        borderRadius: '10px',
                        color: '#29352D',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: '#29352D', fontWeight: 600 }}
                      labelStyle={{ color: '#29352D', fontWeight: 700 }}
                      formatter={(val: any, name: string, item: any) => [
                        <span key="val" className="font-mono tabular-nums text-[#385B46] font-semibold">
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
            <div className="p-3.5 rounded-xl bg-[#E5EDE3]/60 border border-[#DFE5DC] text-xs flex items-center justify-between gap-4 text-[#5A655C]">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#385B46] shrink-0" />
                <span>
                  <strong>Why a Histogram?</strong> Clear vertical blocks let you compare income vs expenses at a glance without reading confusing curve lines.
                </span>
              </div>
              <div className="hidden md:flex items-center gap-3 font-mono tabular-nums text-[11px] shrink-0 text-[#5A655C]">
                <span>Avg Income: <strong className="text-[#668F70]">{formatINR(summary.totalIncome)}</strong></span>
                <span>Avg Spend: <strong className="text-[#9B5642]">{formatINR(summary.totalExpenses)}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
