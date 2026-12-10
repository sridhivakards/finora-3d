'use client';

import React, { useState, useEffect, useMemo } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import AddTransactionModal from '@/components/AddTransactionModal';
import { db } from '@/lib/db';
import { formatINR, formatDate } from '@/lib/utils';
import { Transaction, TransactionCategory, TransactionType } from '@/lib/types';
import {
  Search,
  Filter,
  ArrowUpDown,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  CheckCircle,
  X
} from 'lucide-react';

const CATEGORIES: TransactionCategory[] = [
  'Food',
  'Transport',
  'Shopping',
  'Entertainment',
  'Bills',
  'Health',
  'Education',
  'Salary',
  'Investment',
  'Other',
];

export default function TransactionPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setError('');
      const txs = await db.transactions.list();
      setTransactions(txs);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to load transactions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered & sorted transactions
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Search query (Section 38)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (selectedType !== 'all') {
      result = result.filter((t) => t.transaction_type === selectedType);
    }

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter((t) => t.category === selectedCategory);
    }

    // Sorting (Section 38: Newest, Oldest, Highest, Lowest)
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime();
      } else if (sortBy === 'oldest') {
        return new Date(a.transaction_date).getTime() - new Date(b.transaction_date).getTime();
      } else if (sortBy === 'highest') {
        return b.amount - a.amount;
      } else if (sortBy === 'lowest') {
        return a.amount - b.amount;
      }
      return 0;
    });

    return result;
  }, [transactions, searchQuery, selectedType, selectedCategory, sortBy]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await db.transactions.delete(id);
      setDeleteConfirmId(null);
      await loadData();
    } catch (err: any) {
      setError(err?.message ?? 'Failed to delete transaction.');
    } finally {
      setDeleting(null);
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Description', 'Amount (INR)', 'Category', 'Type', 'Date', 'Unusual'];
    const rows = filteredTransactions.map((t) => [
      t.id,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
      t.category,
      t.transaction_type,
      t.transaction_date,
      t.is_unusual ? 'YES' : 'NO',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Finora_Transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DFE5DC] bg-[#F3F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#DCE5D9] text-[#385B46] border border-[#DFE5DC]">
                LEDGER
              </span>
              <span className="text-xs text-[#5A655C]">• Financial Transactions</span>
            </div>
            <h1 className="text-2xl font-medium font-display tracking-[-0.02em] text-[#29352D] mt-1">
              Transactions
            </h1>
            <p className="text-xs text-[#5A655C]">
              Manage, search, filter, and inspect all cash flows with anomaly flags
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={exportCSV}
              className="px-4 py-2 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] hover:bg-[#DCE5D9] text-[#29352D] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#385B46]" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setModalOpen(true)}
              className="px-5 py-2 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Transaction</span>
            </button>
          </div>
        </header>

        {/* Filter Controls Bar */}
        <div className="p-6 lg:p-10 space-y-6">
          <div className="p-4 rounded-xl bg-[#FAFCF8] border border-[#DFE5DC] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Search input */}
              <div className="relative md:col-span-2">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68736A]" />
                <input
                  type="text"
                  placeholder="Search description or category (e.g. Swiggy, Food, Uber)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#E5EDE3]/50 border border-[#DFE5DC] rounded-xl text-xs text-[#29352D] placeholder-[#68736A] focus:outline-none focus:border-[#385B46] focus:bg-[#FAFCF8]"
                />
              </div>

              {/* Category dropdown */}
              <div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-xs text-[#29352D] focus:outline-none focus:border-[#385B46]"
                >
                  <option value="all">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sorting dropdown */}
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-xs text-[#29352D] focus:outline-none focus:border-[#385B46]"
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="oldest">Sort: Oldest First</option>
                  <option value="highest">Sort: Highest Amount</option>
                  <option value="lowest">Sort: Lowest Amount</option>
                </select>
              </div>
            </div>

            {/* Type Filter Pills */}
            <div className="flex items-center gap-2 pt-2 border-t border-[#DFE5DC]">
              <span className="text-xs text-[#5A655C] font-medium mr-2">Type:</span>
              <button
                onClick={() => setSelectedType('all')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedType === 'all'
                    ? 'bg-[#385B46] text-white'
                    : 'text-[#5A655C] hover:text-[#29352D] hover:bg-[#DCE5D9]'
                }`}
              >
                All ({transactions.length})
              </button>
              <button
                onClick={() => setSelectedType('income')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedType === 'income'
                    ? 'bg-[#DCE5D9] text-[#385B46] border border-[#668F70]'
                    : 'text-[#5A655C] hover:text-[#29352D] hover:bg-[#DCE5D9]'
                }`}
              >
                Income ({transactions.filter((t) => t.transaction_type === 'income').length})
              </button>
              <button
                onClick={() => setSelectedType('expense')}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedType === 'expense'
                    ? 'bg-[#FAFCF8] text-[#9B5642] border border-[#C47D68]'
                    : 'text-[#5A655C] hover:text-[#29352D] hover:bg-[#DCE5D9]'
                }`}
              >
                Expenses ({transactions.filter((t) => t.transaction_type === 'expense').length})
              </button>
            </div>
          </div>

          {/* Transactions Ledger Table */}
          <div className="bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <div className="py-16 text-center text-[#5A655C]">
                <p className="text-sm">No transactions matched your filters.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedType('all');
                    setSelectedCategory('all');
                  }}
                  className="mt-3 text-xs text-[#385B46] hover:underline font-semibold"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#E5EDE3] border-b border-[#DFE5DC] text-[#5A655C] font-mono uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Transaction</th>
                      <th className="px-6 py-3.5">Category</th>
                      <th className="px-6 py-3.5">Date</th>
                      <th className="px-6 py-3.5">Amount (INR)</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE5DC]">
                    {filteredTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="hover:bg-[#DCE5D9]/45 transition-colors group"
                      >
                        {/* Description & Type Icon */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-[#DFE5DC] ${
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
                                <span className="font-semibold text-[#29352D] text-sm">
                                  {tx.description}
                                </span>
                                {tx.is_unusual && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E5EDE3] border border-[#C7B99A] text-[10px] font-semibold text-[#9B5642]">
                                    <AlertTriangle className="w-3 h-3 text-[#C47D68]" />
                                    Unusual Spike
                                  </span>
                                )}
                              </div>
                              {tx.anomaly_reason && (
                                <p className="text-[11px] text-[#9B5642] mt-0.5 font-sans">
                                  {tx.anomaly_reason}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#E5EDE3] border border-[#DFE5DC] text-[#5A655C] font-medium">
                            {tx.category}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="px-6 py-4 text-[#5A655C] font-mono tabular-nums">
                          {formatDate(tx.transaction_date)}
                        </td>

                        {/* Amount */}
                        <td className="px-6 py-4 font-mono tabular-nums font-semibold text-sm">
                          <span
                            className={
                              tx.transaction_type === 'income'
                                ? 'text-[#668F70]'
                                : 'text-[#9B5642]'
                            }
                          >
                            {tx.transaction_type === 'income' ? '+' : '-'}
                            {formatINR(tx.amount)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">
                          {deleteConfirmId === tx.id ? (
                            <div className="inline-flex items-center gap-2">
                              <span className="text-[11px] text-[#9B5642] font-medium">
                                Confirm?
                              </span>
                              <button
                                onClick={() => handleDelete(tx.id)}
                                className="px-2.5 py-1 rounded-full bg-[#9B5642] text-white font-semibold text-[10px] hover:bg-[#C47D68]"
                              >
                                Delete
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="p-1 rounded text-[#68736A] hover:text-[#29352D]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 justify-end">
                              <button
                                onClick={() => {
                                  setEditingTx(tx);
                                  setModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-[#68736A] hover:text-[#385B46] hover:bg-[#DCE5D9] transition-colors"
                                title="Edit Transaction"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(tx.id)}
                                className="p-1.5 rounded-lg text-[#68736A] hover:text-[#9B5642] hover:bg-[#E5EDE3] transition-colors"
                                title="Delete Transaction"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      <AddTransactionModal
        isOpen={modalOpen}
        transactionToEdit={editingTx}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        onSuccess={loadData}
      />
    </div>
  );
}
