'use client';

import React, { useState, useEffect, useMemo } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import DonutChart3D, { ExpenseCategory } from '@/components/3d/DonutChart3D';
import { db } from '@/lib/db';
import { formatINR } from '@/lib/utils';
import { Investment } from '@/lib/types';
import {
  Briefcase,
  Plus,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  AlertCircle,
  X,
  PieChart as PieIcon,
  DollarSign
} from 'lucide-react';
import Preloader from '@/components/ui/Preloader';

const INV_COLORS: Record<string, string> = {
  'Mutual Funds': '#385B46',     // Forest Green
  Stocks: '#788C72',             // Muted Olive
  Gold: '#C7B99A',               // Warm Beige
  'Fixed Deposits': '#668F70',   // Positive Sage Green
  Crypto: '#C47D68',             // Warm Terracotta
  Other: '#A0B5A0',              // Secondary Green
};

export default function InvestmentsPage() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Investment['category']>('Mutual Funds');
  const [investedAmount, setInvestedAmount] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setErrorMsg('');
      const data = await db.investments.list();
      setInvestments(data);
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to load investments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalInvested = investments.reduce((s, i) => s + i.invested_amount, 0);
  const totalValue = investments.reduce((s, i) => s + i.current_value, 0);
  const totalGain = totalValue - totalInvested;
  const gainPct = totalInvested > 0 ? ((totalGain / totalInvested) * 100).toFixed(1) : '0';

  const pieData = Object.entries(
    investments.reduce((acc, i) => {
      acc[i.category] = (acc[i.category] || 0) + i.current_value;
      return acc;
    }, {} as Record<string, number>)
  ).map(([cat, val]) => ({ name: cat, value: val, color: INV_COLORS[cat] || '#A0B5A0' }));

  // 360° 3D Donut Chart Investment Asset Allocation Data
  const investment3DData: ExpenseCategory[] = useMemo(() => {
    const glowMap: Record<string, string> = {
      'Mutual Funds': '#2C4938',
      Stocks: '#5A655C',
      Gold: '#788C72',
      'Fixed Deposits': '#385B46',
      Crypto: '#9B5642',
      Other: '#5A655C',
    };

    return pieData.map((item) => {
      const glowColor = glowMap[item.name] || '#2C4938';
      const count = investments.filter((i) => i.category === item.name).length;
      return {
        id: item.name.toLowerCase().replace(/\s+/g, '-'),
        name: item.name,
        amount: Number(item.value),
        color: item.color,
        glowColor,
        transactionsCount: count,
      };
    });
  }, [pieData, investments]);

  const handleAddInvestment = async (e: React.FormEvent) => {
    e.preventDefault();
    const inv = parseFloat(investedAmount);
    const cur = parseFloat(currentValue);
    if (!name.trim() || isNaN(inv) || isNaN(cur)) return;
    setSubmitting(true);
    try {
      await db.investments.add({
        name: name.trim(),
        category,
        invested_amount: inv,
        current_value: cur,
        notes: notes.trim() || undefined,
      });
      setName('');
      setInvestedAmount('');
      setCurrentValue('');
      setNotes('');
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to add investment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex relative">
      {/* Preloader */}
      {showPreloader && (
        <Preloader
          initialText="Loading your experience..."
          subTexts={[
            'Synthesizing portfolio asset classes...',
            'Decrypting live unrealized returns...',
            'Calculating net asset valuation...',
            'Your wealth terminal is ready.',
          ]}
          onComplete={() => setShowPreloader(false)}
        />
      )}

      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                PORTFOLIO
              </span>
              <span className="text-xs text-[#5A655C]">• Assets & Wealth Tracking</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1">
              Investment Tracker
            </h1>
            <p className="text-xs text-[#5A655C]">
              Manual portfolio tracking across Mutual Funds, Stocks, SGB Gold, and Fixed Deposits
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Asset Holding</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8">
          {/* Portfolio Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Total Invested</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#29352D] mt-1">
                {formatINR(totalInvested)}
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1">Book value</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Current Portfolio Value</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#385B46] mt-1">
                {formatINR(totalValue)}
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1">Live market valuation</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Unrealized Gain</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#668F70] mt-1">
                +{formatINR(totalGain)}
              </div>
              <p className="text-[11px] text-[#668F70] font-semibold font-mono tabular-nums mt-1">
                +{gainPct}% Cumulative Return
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Asset Allocation</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#788C72] mt-1">
                {investments.length} Instruments
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1">Across diverse asset classes</p>
            </div>
          </div>

          {/* Allocation Breakdown and Holdings List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 360° 3D Donut Chart: Asset Class Allocation */}
            <div className="lg:col-span-5 p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#385B46]" />
                    <h3 className="text-base font-medium font-display text-[#29352D]">Asset Class Allocation</h3>
                  </div>
                  <p className="text-xs text-[#5A655C]">360° 3D distribution by current valuation</p>
                </div>
                <span className="text-[11px] font-mono tabular-nums px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                  {investment3DData.length} Classes
                </span>
              </div>

              <div className="h-80 w-full relative flex items-center justify-center my-1 rounded-xl overflow-hidden bg-[#F3F6F1] border border-[#DFE5DC]">
                {investment3DData.length === 0 ? (
                  <p className="text-xs text-[#5A655C]">No investment holdings to show</p>
                ) : (
                  <DonutChart3D
                    data={investment3DData}
                    height="100%"
                    showControls={false}
                    centerTitle="PORTFOLIO"
                    centerSubtitle="HOLDINGS ALLOCATION"
                    bottomTag="360° 3D PORTFOLIO // DRAG TO ROTATE // CLICK ASSET TO POP OUT"
                    sidePopupPosition="right"
                    cameraDistance={8.3}
                    countUnit="holdings"
                  />
                )}
              </div>

              {/* Legend Pills with Percentages */}
              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#DFE5DC]">
                {investment3DData.map((item) => {
                  const pct = totalValue > 0 ? ((item.amount / totalValue) * 100).toFixed(1) : '0';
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

            {/* Holdings Table */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <h3 className="text-base font-medium font-display text-[#29352D] mb-1">Asset Holdings</h3>
              <p className="text-xs text-[#5A655C] mb-4">Detailed records of tracked assets</p>

              <div className="divide-y divide-[#DFE5DC]">
                {investments.map((inv) => {
                  const gain = inv.current_value - inv.invested_amount;
                  const pct = ((gain / inv.invested_amount) * 100).toFixed(1);

                  return (
                    <div
                      key={inv.id}
                      className="py-3.5 flex items-center justify-between hover:bg-[#DCE5D9]/45 px-2 rounded-lg transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#29352D]">{inv.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] text-[#5A655C]">
                            {inv.category}
                          </span>
                        </div>
                        <p className="text-xs text-[#5A655C] mt-0.5 font-mono tabular-nums">
                          Invested: {formatINR(inv.invested_amount)}
                          {inv.notes && ` • ${inv.notes}`}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-semibold font-mono tabular-nums text-[#385B46]">
                          {formatINR(inv.current_value)}
                        </div>
                        <div className={`text-xs font-semibold font-mono tabular-nums mt-0.5 ${gain >= 0 ? 'text-[#668F70]' : 'text-[#9B5642]'}`}>
                          {gain >= 0 ? `+${formatINR(gain)}` : formatINR(gain)} ({gain >= 0 ? `+${pct}%` : `${pct}%`})
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Regulatory & Safety Disclaimer */}
          <div className="p-4 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] text-[11px] text-[#5A655C] flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#385B46] shrink-0" />
            <span>
              <strong>Finora Portfolio Disclaimer:</strong> This section is strictly an educational tracking and bookkeeping interface. Finora does not provide stock recommendations, investment advice, or guaranteed returns.
            </span>
          </div>
        </div>
      </main>

      {/* Add Holding Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFE5DC]">
              <h3 className="font-medium font-display text-[#29352D] text-base">Add Asset Holding</h3>
              <button onClick={() => setModalOpen(false)} className="text-[#5A655C] hover:text-[#29352D]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddInvestment} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-[#5A655C] mb-1 font-medium">Asset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UTI Nifty 50, TCS Shares, SGB Gold"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                />
              </div>

              <div>
                <label className="block text-[#5A655C] mb-1 font-medium">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] focus:outline-none focus:border-[#385B46]"
                >
                  <option value="Mutual Funds">Mutual Funds</option>
                  <option value="Stocks">Stocks</option>
                  <option value="Fixed Deposits">Fixed Deposits</option>
                  <option value="Gold">Gold</option>
                  <option value="Crypto">Crypto</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Invested (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="50000"
                    value={investedAmount}
                    onChange={(e) => setInvestedAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46] font-mono tabular-nums font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Current Value (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="62000"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46] font-mono tabular-nums font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#5A655C] mb-1 font-medium">Notes (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly SIP ₹10,000"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold mt-2 transition-colors"
              >
                Save Holding
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
