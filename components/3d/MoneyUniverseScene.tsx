'use client';

import React, { useState, useMemo } from 'react';
import DonutChart3D, { ExpenseCategory, DEFAULT_EXPENSE_DATA } from './DonutChart3D';
import { formatINR } from '@/lib/utils';
import { PieChart, ShieldCheck, Sparkles, Layers } from 'lucide-react';

export interface UniverseNodeData {
  id: string;
  name: string;
  amount: number;
  color: string;
  glowColor: string;
  category: string;
  details: string;
  pct: string;
}

interface MoneyUniverseSceneProps {
  score?: number;
  summaryData?: {
    income: number;
    expenses: number;
    balance: number;
    investments: number;
    bills: number;
    goals: number;
  };
  onNodeClick?: (node: UniverseNodeData) => void;
}

export default function MoneyUniverseScene({
  score = 78,
  summaryData,
  onNodeClick,
}: MoneyUniverseSceneProps) {
  const [viewMode, setViewMode] = useState<'expenses' | 'wealth'>('expenses');

  // Convert wealth summary to Donut format if in wealth mode
  const wealthData: ExpenseCategory[] = useMemo(() => {
    if (!summaryData) {
      return [
        { id: 'balance', name: 'Liquid Savings', amount: 71600, color: '#385B46', glowColor: '#2C4938', transactionsCount: 12 },
        { id: 'investments', name: 'Investments', amount: 332300, color: '#668F70', glowColor: '#385B46', transactionsCount: 8 },
        { id: 'expenses', name: 'Monthly Spend', amount: 18400, color: '#C47D68', glowColor: '#9B5642', transactionsCount: 42, anomalyNote: 'Zara spike ₹5,600 flagged' },
        { id: 'goals', name: 'Target Goals', amount: 87000, color: '#A0B5A0', glowColor: '#5A655C', transactionsCount: 3 },
        { id: 'bills', name: 'Fixed Bills', amount: 4849, color: '#C7B99A', glowColor: '#788C72', transactionsCount: 4 },
      ];
    }
    return [
      { id: 'balance', name: 'Liquid Savings', amount: summaryData.balance, color: '#385B46', glowColor: '#2C4938', transactionsCount: 12 },
      { id: 'investments', name: 'Investments', amount: summaryData.investments, color: '#668F70', glowColor: '#385B46', transactionsCount: 8 },
      { id: 'expenses', name: 'Monthly Spend', amount: summaryData.expenses, color: '#C47D68', glowColor: '#9B5642', transactionsCount: 42, anomalyNote: 'Food ₹6,200 (highest spend)' },
      { id: 'goals', name: 'Target Goals', amount: summaryData.goals, color: '#A0B5A0', glowColor: '#5A655C', transactionsCount: 3 },
      { id: 'bills', name: 'Fixed Bills', amount: summaryData.bills, color: '#C7B99A', glowColor: '#788C72', transactionsCount: 4 },
    ];
  }, [summaryData]);

  const activeDataset = viewMode === 'expenses' ? DEFAULT_EXPENSE_DATA : wealthData;

  return (
    <div className="w-full h-full relative">
      {/* Mode Switcher Tabs */}
      <div className="absolute top-16 right-4 sm:right-6 z-20 flex items-center gap-1.5 p-1 rounded-full bg-[#FAFCF8] border border-[#DFE5DC]">
        <button
          onClick={() => setViewMode('expenses')}
          className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors flex items-center gap-1.5 ${
            viewMode === 'expenses'
              ? 'bg-[#385B46] text-white'
              : 'text-[#5A655C] hover:text-[#29352D]'
          }`}
        >
          <PieChart className="w-3.5 h-3.5" />
          <span>Category Expenses</span>
        </button>
        <button
          onClick={() => setViewMode('wealth')}
          className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium transition-colors flex items-center gap-1.5 ${
            viewMode === 'wealth'
              ? 'bg-[#385B46] text-white'
              : 'text-[#5A655C] hover:text-[#29352D]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Total Wealth Ring</span>
        </button>
      </div>

      {/* 3D Donut Chart Component with 360° Drag & Inertia */}
      <DonutChart3D
        data={activeDataset}
        height="100%"
        showControls={true}
      />
    </div>
  );
}
