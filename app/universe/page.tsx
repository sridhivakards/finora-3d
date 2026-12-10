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
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex overflow-hidden">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col relative">
        {/* Header HUD */}
        <header className="px-6 lg:px-10 py-5 border-b border-[#DFE5DC] bg-[#F3F6F1] flex items-center justify-between z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                3D WEBGL ENGINE
              </span>
              <span className="text-xs text-[#5A655C]">• Real-Time Money Cosmos</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1 flex items-center gap-2">
              <span>Your Money Universe</span>
              <Orbit className="w-5 h-5 text-[#385B46] animate-spin-slow" />
            </h1>
            <p className="text-xs text-[#5A655C]">
              Interactive spatial model of your income, expenses, savings, bills, and investments
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <div className="px-3.5 py-1.5 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#385B46]" />
              <span className="text-xs text-[#5A655C]">Cosmos Engine:</span>
              <span className="text-xs font-semibold font-mono text-[#385B46]">Live 3D</span>
            </div>
            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-xs font-semibold text-[#29352D] transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </header>

        {/* 3D Canvas Viewport */}
        <div className="flex-1 relative w-full h-[calc(100vh-80px)] bg-[#F3F6F1] overflow-hidden">
          <GlitterWarp>
            {isClient ? (
              <MoneyUniverseScene
                score={score}
                summaryData={summary}
                onNodeClick={(node) => setSelectedNode(node)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#385B46] font-mono text-xs">
                INITIALIZING 3D DONUT SPATIAL ENGINE...
              </div>
            )}
          </GlitterWarp>

          {/* Quick HUD Metrics Strip at Bottom */}
          <div className="absolute bottom-6 left-6 right-6 pointer-events-none hidden md:block">
            <div className="max-w-4xl mx-auto grid grid-cols-6 gap-2 pointer-events-auto">
              {[
                { label: 'Income', val: summary.income, color: 'text-[#668F70]', border: 'border-[#DFE5DC]' },
                { label: 'Expenses', val: summary.expenses, color: 'text-[#9B5642]', border: 'border-[#DFE5DC]' },
                { label: 'Savings', val: summary.balance, color: 'text-[#385B46]', border: 'border-[#DFE5DC]' },
                { label: 'Investments', val: summary.investments, color: 'text-[#788C72]', border: 'border-[#DFE5DC]' },
                { label: 'Bills', val: summary.bills, color: 'text-[#5A655C]', border: 'border-[#DFE5DC]' },
                { label: 'Goals', val: summary.goals, color: 'text-[#668F70]', border: 'border-[#DFE5DC]' },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-xl bg-[#FAFCF8] border ${item.border} text-center`}
                >
                  <div className="text-[10px] text-[#5A655C] font-medium">{item.label}</div>
                  <div className={`text-xs font-semibold font-mono tabular-nums mt-0.5 ${item.color}`}>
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
