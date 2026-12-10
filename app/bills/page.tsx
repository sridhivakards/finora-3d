'use client';

import React, { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import { db } from '@/lib/db';
import { formatINR, formatDate } from '@/lib/utils';
import { Bill } from '@/lib/types';
import {
  CreditCard,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  X,
  Tv,
  Wifi,
  Zap,
  Smartphone
} from 'lucide-react';

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [frequency, setFrequency] = useState<'Monthly' | 'Quarterly' | 'Yearly'>('Monthly');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setErrorMsg('');
      const data = await db.bills.list();
      setBills(data);
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to load bills.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (id: string, currentStatus: Bill['status']) => {
    try {
      await db.bills.toggleStatus(id, currentStatus);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to update bill status.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await db.bills.delete(id);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to delete bill.');
    }
  };

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0 || !dueDate) return;
    setSubmitting(true);
    try {
      await db.bills.add({
        title: title.trim(),
        amount: numAmount,
        due_date: dueDate,
        status: 'Upcoming',
        recurring_frequency: frequency,
        category,
      });
      setTitle('');
      setAmount('');
      setDueDate('');
      setModalOpen(false);
      await loadData();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to create bill.');
    } finally {
      setSubmitting(false);
    }
  };

  const getDaysLeft = (dueDateStr: string) => {
    const diff = new Date(dueDateStr).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const totalUpcoming = bills
    .filter((b) => b.status === 'Upcoming')
    .reduce((s, b) => s + b.amount, 0);

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]">
                RECURRING
              </span>
              <span className="text-xs text-[#4B5563]">• Bills & Subscriptions</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-1">
              Bills & Subscriptions
            </h1>
            <p className="text-xs text-[#4B5563]">
              Track due dates for rent, broadband, OTT platforms, and mobile plans
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Recurring Bill</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#FFFBEB]/70 backdrop-blur-xl border border-[#FDE68A]/80 shadow-[0_8px_24px_rgba(217,119,6,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Pending Upcoming</span>
              <div className="text-2xl font-black text-[#D97706] mt-1">
                {formatINR(totalUpcoming)}
              </div>
              <p className="text-[11px] text-[#6B7280] mt-1">Total pending this cycle</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/70 backdrop-blur-xl border border-[#BFDBFE]/80 shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Active Services</span>
              <div className="text-2xl font-black text-[#2563EB] mt-1">{bills.length}</div>
              <p className="text-[11px] text-[#6B7280] mt-1">Internet, Netflix, Bescom, Airtel</p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#ECFDF5]/65 backdrop-blur-xl border border-[#A7F3D0]/70 shadow-[0_8px_24px_rgba(5,150,105,0.05),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="text-xs text-[#4B5563] font-medium">Next Due Date</span>
              <div className="text-2xl font-black text-[#111827] mt-1">In 3 Days</div>
              <p className="text-[11px] text-[#059669] font-semibold mt-1">ACT Fibernet Bill</p>
            </div>
          </div>

          {/* Bills List */}
          <div className="space-y-3">
            {bills.map((bill) => {
              const daysLeft = getDaysLeft(bill.due_date);
              const isPaid = bill.status === 'Paid';

              return (
                <div
                  key={bill.id}
                  className={`p-5 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] ${
                    isPaid ? 'border-[#DCE6F7] opacity-70' : 'border-[#DCE6F7] hover:border-[#FDE68A]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        isPaid
                          ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                          : daysLeft <= 3
                          ? 'bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]'
                          : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                      }`}
                    >
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[#111827]">{bill.title}</h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F9FAFB] text-[#4B5563] border border-[#E5E7EB]">
                          {bill.recurring_frequency}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-[#4B5563]">
                        <span>Due: {formatDate(bill.due_date)}</span>
                        <span>•</span>
                        <span
                          className={
                            isPaid
                              ? 'text-[#059669] font-medium'
                              : daysLeft < 0
                              ? 'text-[#DC2626] font-bold'
                              : daysLeft <= 3
                              ? 'text-[#D97706] font-bold'
                              : 'text-[#4B5563]'
                          }
                        >
                          {isPaid
                            ? 'Settled'
                            : daysLeft < 0
                            ? `Overdue by ${Math.abs(daysLeft)} days`
                            : daysLeft === 0
                            ? 'Due Today'
                            : `Due in ${daysLeft} days`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 justify-between sm:justify-end">
                    <div className="text-right">
                      <div className="text-lg font-black font-mono text-[#111827]">
                        {formatINR(bill.amount)}
                      </div>
                      <span className="text-[10px] text-[#6B7280]">{bill.category}</span>
                    </div>

                    <button
                      onClick={() => handleToggle(bill.id, bill.status)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        isPaid
                          ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
                          : 'bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#059669] text-[#4B5563] hover:text-[#059669]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isPaid ? 'Paid' : 'Mark as Paid'}</span>
                    </button>
                    <button
                      onClick={() => handleDelete(bill.id)}
                      className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                      title="Delete Bill"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Add Bill Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_8px_28px_rgba(17,24,39,0.14)]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
              <h3 className="font-bold text-[#111827] text-base">Add Subscription / Bill</h3>
              <button onClick={() => setModalOpen(false)} className="text-[#6B7280] hover:text-[#111827]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBill} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-[#4B5563] mb-1 font-medium">Service / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Netflix Premium, Rent, ACT Fibernet"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[#4B5563] mb-1 font-medium">Amount (₹ INR)</label>
                <input
                  type="number"
                  required
                  placeholder="999"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#2563EB] font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-[#4B5563] mb-1 font-medium">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold shadow-lg shadow-[#D97706]/25 mt-2"
              >
                Track Bill
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
