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
  'Mutual Funds': '#2563EB',     // Brand Blue
  Stocks: '#4F46E5',             // Indigo
  Gold: '#D97706',               // Warm Amber
  'Fixed Deposits': '#059669',    // Emerald Green
  Crypto: '#DB2777',             // Rose
  Other: '#0284C7',              // Sky Blue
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
  ).map(([cat, val]) => ({ name: cat, value: val, color: INV_COLORS[cat] || '#8b5cf6' }));

  // 360° 3D Donut Chart Investment Asset Allocation Data
  const investment3DData: ExpenseCategory[] = useMemo(() => {
    const glowMap: Record<string, string> = {
      'Mutual Funds': '#1D4ED8',
      Stocks: '#4338CA',
      Gold: '#B45309',
      'Fixed Deposits': '#047857',
      Crypto: '#BE185D',
      Other: '#0369A1',
    };

    return pieData.map((item) => {
      const glowColor = glowMap[item.name] || '#4338CA';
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
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex relative">
      {/* React Bits Style Preloader */}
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
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]">
                PORTFOLIO
              </span>
              <span className="text-xs text-[#4B5563]">• Assets & Wealth Tracking</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-1">
              Investment Tracker
            </h1>
            <p className="text-xs text-[#4B5563]">
              Manual portfolio tracking across Mutual Funds, Stocks, SGB Gold, and Fixed Deposits
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Asset Holding</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8">
          {/* Portfolio Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Total Invested</span>
              <div className="text-2xl font-black text-[#111827] mt-1">
                {formatINR(totalInvested)}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">Book value</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/75 backdrop-blur-xl border border-[#BFDBFE]/80 shadow-[0_8px_24px_rgba(37,99,235,0.06),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Current Portfolio Value</span>
              <div className="text-2xl font-black text-[#2563EB] mt-1">
                {formatINR(totalValue)}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">Live market valuation</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#ECFDF5]/65 backdrop-blur-xl border border-[#A7F3D0]/70 shadow-[0_8px_24px_rgba(5,150,105,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Unrealized Gain</span>
              <div className="text-2xl font-black text-[#059669] mt-1">
                +{formatINR(totalGain)}
              </div>
              <p className="text-[11px] text-[#059669] font-semibold mt-1">
                +{gainPct}% Cumulative Return
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EEF2FF]/75 backdrop-blur-xl border border-[#C7D2FE]/80 shadow-[0_8px_24px_rgba(79,70,229,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Asset Allocation</span>
              <div className="text-2xl font-black text-[#4F46E5] mt-1">
                {investments.length} Instruments
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">Across 4 diverse asset classes</p>
            </div>
          </div>

          {/* Allocation Breakdown and Holdings List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 360° 3D Donut Chart: Asset Class Allocation */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] flex flex-col justify-between shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#4F46E5] animate-pulse" />
                    <h3 className="text-base font-bold text-[#111827]">Asset Class Allocation</h3>
                  </div>
                  <p className="text-xs text-[#4B5563]">360° 3D distribution by current valuation</p>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]">
                  {investment3DData.length} Classes
                </span>
              </div>

              <div className="h-80 w-full relative flex items-center justify-center my-1 rounded-xl overflow-hidden bg-gradient-to-br from-[#F8FAFF]/80 via-[#EFF6FF]/45 to-white/70 border border-[#DCE6F7]">
                {investment3DData.length === 0 ? (
                  <p className="text-xs text-[#6B7280]">No investment holdings to show</p>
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

              {/* Legend Pills with Percentages & Glowing Dots */}
              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#E5E7EB]">
                {investment3DData.map((item) => {
                  const pct = totalValue > 0 ? ((item.amount / totalValue) * 100).toFixed(1) : '0';
                  return (
                    <div
                      key={item.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] hover:border-[#D1D5DB] text-[11px] transition-colors"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color, color: item.color }}
                      />
                      <span className="text-[#4B5563] font-medium">{item.name}:</span>
                      <span className="font-bold text-[#111827] font-mono">{formatINR(item.amount)}</span>
                      <span className="text-[10px] text-[#4F46E5] font-mono">({pct}%)</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Holdings Table */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <h3 className="text-base font-bold text-[#111827] mb-1">Asset Holdings</h3>
              <p className="text-xs text-[#4B5563] mb-4">Detailed records of tracked assets</p>

              <div className="divide-y divide-[#E5E7EB]">
                {investments.map((inv) => {
                  const gain = inv.current_value - inv.invested_amount;
                  const pct = ((gain / inv.invested_amount) * 100).toFixed(1);

                  return (
                    <div
                      key={inv.id}
                      className="py-3.5 flex items-center justify-between hover:bg-[#F5F6F8] px-2 rounded-xl transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#111827]">{inv.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB] text-[#4B5563]">
                            {inv.category}
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5563] mt-0.5">
                          Invested: {formatINR(inv.invested_amount)}
                          {inv.notes && ` • ${inv.notes}`}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-bold font-mono text-[#2563EB]">
                          {formatINR(inv.current_value)}
                        </div>
                        <div className="text-xs font-semibold text-[#059669] mt-0.5">
                          +{formatINR(gain)} (+{pct}%)
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Regulatory & Safety Disclaimer (Section 18) */}
          <div className="p-4 rounded-xl bg-white/75 backdrop-blur-xl border border-[#DCE6F7] text-[11px] text-[#4B5563] flex items-center gap-3 shadow-sm">
            <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0" />
            <span>
              <strong>Finora Portfolio Disclaimer:</strong> This section is strictly an educational tracking and bookkeeping interface. Finora does not provide stock recommendations, investment advice, or guaranteed returns.
            </span>
          </div>
        </div>
      </main>

      {/* Add Holding Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_8px_28px_rgba(17,24,39,0.14)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h3 className="font-bold text-[#111827] text-base">Add Asset Holding</h3>
              <button onClick={() => setModalOpen(false)} className="text-[#6B7280] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddInvestment} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-[#4B5563] mb-1 font-medium">Asset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UTI Nifty 50, TCS Shares, SGB Gold"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[#4B5563] mb-1 font-medium">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] focus:outline-none focus:border-[#2563EB]"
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
                  <label className="block text-[#4B5563] mb-1 font-medium">Invested (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="50000"
                    value={investedAmount}
                    onChange={(e) => setInvestedAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Current Value (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="62000"
                    value={currentValue}
                    onChange={(e) => setCurrentValue(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB] font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#4B5563] mb-1 font-medium">Notes (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly SIP ₹10,000"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold shadow-lg shadow-[#2563EB]/25 mt-2"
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
