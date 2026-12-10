'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import DashboardSidebar from '@/components/DashboardSidebar';
import MoneyUniverseScene, { UniverseNodeData } from '@/components/3d/MoneyUniverseScene';
import GlitterWarp from '@/components/ui/GlitterWarp';
import { db } from '@/lib/db';
import { FinoraStore } from '@/lib/storage';
import { formatINR } from '@/lib/utils';
import {
  Orbit,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Layers,
  ChevronRight,
  Maximize2,
  Info
} from 'lucide-react';

export default function UniversePage() {
  const [selectedNode, setSelectedNode] = useState<UniverseNodeData | null>(null);
  const [summary, setSummary] = useState({
    income: 0,
    expenses: 0,
    balance: 0,
    investments: 0,
    bills: 0,
    goals: 0,
  });
  const [score, setScore] = useState(0);
  const [isClient, setIsClient] = useState(false);

  const refreshData = async () => {
    try {
      // 1. Instant local render (0ms)
      const localTxs = FinoraStore.getTransactions();
      const localInvs = FinoraStore.getInvestments();
      const localBills = FinoraStore.getBills();
      const localGoals = FinoraStore.getGoals();
      const localS = db.computeSummary(localTxs);
      const totalInvInit = localInvs.reduce((sum, i) => sum + i.current_value, 0);
      const totalBillsInit = localBills.reduce((sum, b) => sum + b.amount, 0);
      const totalGoalsInit = localGoals.reduce((sum, g) => sum + g.current_amount, 0);

      setSummary({
        income: localS.totalIncome,
        expenses: localS.totalExpenses,
        balance: localS.currentBalance,
        investments: totalInvInit,
        bills: totalBillsInit,
        goals: totalGoalsInit,
      });

      const initialScore = Math.min(99, Math.max(15,
        50 + (localS.savingsRate >= 50 ? 25 : localS.savingsRate >= 25 ? 18 : localS.savingsRate > 0 ? 8 : -15)
      ));
      setScore(localTxs.length > 0 ? initialScore : 0);

      // 2. In background, sync with cloud db
      const [txs, invs, bls, gls] = await Promise.all([
        db.transactions.list(),
        db.investments.list(),
        db.bills.list(),
        db.goals.list(),
      ]);
      const s = db.computeSummary(txs);
      const totalInv = invs.reduce((sum, i) => sum + i.current_value, 0);
      const totalBills = bls.reduce((sum, b) => sum + b.amount, 0);
      const totalGoals = gls.reduce((sum, g) => sum + g.current_amount, 0);

      setSummary({
        income: s.totalIncome,
        expenses: s.totalExpenses,
        balance: s.currentBalance,
        investments: totalInv,
        bills: totalBills,
        goals: totalGoals,
      });

      const sc = Math.min(99, Math.max(15,
        50 + (s.savingsRate >= 50 ? 25 : s.savingsRate >= 25 ? 18 : s.savingsRate > 0 ? 8 : -15)
      ));
      setScore(txs.length > 0 ? sc : 0);
    } catch { /* keep showing local data */ }
  };

  useEffect(() => {
    setIsClient(true);
    refreshData();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex overflow-hidden">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col relative">
        {/* Header HUD */}
        <header className="px-6 lg:px-10 py-5 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex items-center justify-between z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                3D WEBGL ENGINE
              </span>
              <span className="text-xs text-[#4B5563]">• Real-Time Money Cosmos</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-0.5 flex items-center gap-2">
              <span>Your Money Universe</span>
              <Orbit className="w-5 h-5 text-[#2563EB] animate-spin-slow" />
            </h1>
            <p className="text-xs text-[#4B5563]">
              Interactive spatial model of your income, expenses, savings, bills, and investments
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB] animate-pulse" />
              <span className="text-xs text-[#4B5563]">Cosmos Engine:</span>
              <span className="text-xs font-bold font-mono text-[#2563EB]">Live 3D</span>
            </div>
            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] hover:bg-[#F9FAFB] text-xs font-semibold text-[#111827] transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </header>

        {/* 3D Canvas Viewport */}
        <div className="flex-1 relative w-full h-[calc(100vh-80px)] bg-gradient-radial from-[#FFFFFF] via-[#F5F6F8] to-[#EFF6FF] overflow-hidden">
          <GlitterWarp
            colors={['#2563EB', '#0284C7', '#059669', '#D97706', '#4F46E5', '#1D4ED8']}
            speed={0.8}
            particleCount={200}
            warpFactor={1.1}
          >
            {isClient ? (
              <MoneyUniverseScene
                score={score}
                summaryData={summary}
                onNodeClick={(node) => setSelectedNode(node)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#2563EB] font-mono text-xs">
                INITIALIZING 3D DONUT SPATIAL ENGINE...
              </div>
            )}
          </GlitterWarp>

          {/* Quick HUD Metrics Strip at Bottom */}
          <div className="absolute bottom-6 left-6 right-6 pointer-events-none hidden md:block">
            <div className="max-w-4xl mx-auto grid grid-cols-6 gap-2 pointer-events-auto">
              {[
                { label: 'Income', val: summary.income, color: 'text-[#059669]', border: 'border-[#A7F3D0]' },
                { label: 'Expenses', val: summary.expenses, color: 'text-[#DC2626]', border: 'border-[#FECACA]' },
                { label: 'Savings', val: summary.balance, color: 'text-[#2563EB]', border: 'border-[#BFDBFE]' },
                { label: 'Investments', val: summary.investments, color: 'text-[#4F46E5]', border: 'border-[#C7D2FE]' },
                { label: 'Bills', val: summary.bills, color: 'text-[#D97706]', border: 'border-[#FDE68A]' },
                { label: 'Goals', val: summary.goals, color: 'text-[#0284C7]', border: 'border-[#BAE6FD]' },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-xl bg-white/80 backdrop-blur-md border ${item.border} text-center shadow-[0_4px_16px_rgba(37,99,235,0.06)]`}
                >
                  <div className="text-[10px] text-[#4B5563] font-medium">{item.label}</div>
                  <div className={`text-xs font-bold font-mono mt-0.5 ${item.color}`}>
                    {formatINR(item.val)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
