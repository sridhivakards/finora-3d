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
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#788C72] border border-[#C7B99A]">
                RECURRING
              </span>
              <span className="text-xs text-[#5A655C]">• Bills & Subscriptions</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1">
              Bills & Subscriptions
            </h1>
            <p className="text-xs text-[#5A655C]">
              Track due dates for rent, broadband, OTT platforms, and mobile plans
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Recurring Bill</span>
          </button>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8">
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Pending Upcoming</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#9B5642] mt-1">
                {formatINR(totalUpcoming)}
              </div>
              <p className="text-[11px] text-[#5A655C] mt-1">Total pending this cycle</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Active Services</span>
              <div className="text-2xl font-medium font-mono tabular-nums text-[#385B46] mt-1">{bills.length}</div>
              <p className="text-[11px] text-[#5A655C] mt-1">Internet, Netflix, Bescom, Airtel</p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium">Next Due Date</span>
              <div className="text-2xl font-medium font-display text-[#29352D] mt-1">In 3 Days</div>
              <p className="text-[11px] text-[#668F70] font-semibold mt-1">ACT Fibernet Bill</p>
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
                  className={`p-5 rounded-xl bg-[#FAFCF8] border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isPaid ? 'border-[#DFE5DC] opacity-75' : 'border-[#DFE5DC] hover:border-[#A0B5A0]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-11 h-11 rounded-lg flex items-center justify-center border border-[#DFE5DC] ${
                        isPaid
                          ? 'bg-[#DCE5D9] text-[#668F70]'
                          : daysLeft <= 3
                          ? 'bg-[#E5EDE3] text-[#9B5642]'
                          : 'bg-[#E5EDE3] text-[#385B46]'
                      }`}
                    >
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-medium font-display text-[#29352D]">{bill.title}</h3>
                        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#E5EDE3] text-[#5A655C] border border-[#DFE5DC]">
                          {bill.recurring_frequency}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-[#5A655C]">
                        <span>Due: {formatDate(bill.due_date)}</span>
                        <span>•</span>
                        <span
                          className={
                            isPaid
                              ? 'text-[#668F70] font-medium'
                              : daysLeft < 0
                              ? 'text-[#9B5642] font-semibold'
                              : daysLeft <= 3
                              ? 'text-[#C47D68] font-semibold'
                              : 'text-[#5A655C]'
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
                      <div className="text-lg font-medium font-mono tabular-nums text-[#29352D]">
                        {formatINR(bill.amount)}
                      </div>
                      <span className="text-[10px] text-[#5A655C]">{bill.category}</span>
                    </div>

                    <button
                      onClick={() => handleToggle(bill.id, bill.status)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                        isPaid
                          ? 'bg-[#DCE5D9] text-[#385B46] border-[#668F70] hover:bg-[#A0B5A0]/40'
                          : 'bg-[#FAFCF8] border-[#DFE5DC] hover:border-[#385B46] text-[#5A655C] hover:text-[#385B46]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isPaid ? 'Paid' : 'Mark as Paid'}</span>
                    </button>
                    <button
                      onClick={() => handleDelete(bill.id)}
                      className="p-1.5 rounded-lg text-[#68736A] hover:text-[#9B5642] hover:bg-[#E5EDE3] transition-colors"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/40 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#DFE5DC]">
              <h3 className="font-medium font-display text-[#29352D] text-base">Add Subscription / Bill</h3>
              <button onClick={() => setModalOpen(false)} className="text-[#5A655C] hover:text-[#29352D]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBill} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-[#5A655C] mb-1 font-medium">Service / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Netflix Premium, Rent, ACT Fibernet"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46]"
                />
              </div>

              <div>
                <label className="block text-[#5A655C] mb-1 font-medium">Amount (₹ INR)</label>
                <input
                  type="number"
                  required
                  placeholder="999"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46] font-mono tabular-nums font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Due Date</label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] focus:outline-none focus:border-[#385B46]"
                  />
                </div>
                <div>
                  <label className="block text-[#5A655C] mb-1 font-medium">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] focus:outline-none focus:border-[#385B46]"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold mt-2 transition-colors"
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
