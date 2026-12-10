'use client';

import React, { useState, useEffect } from 'react';
import { X, PlusCircle, Pencil, ArrowDownRight, ArrowUpRight, Calendar, FileText, Check, AlertCircle } from 'lucide-react';
import { db } from '@/lib/db';
import { Transaction, TransactionCategory, TransactionType } from '@/lib/types';
import confetti from 'canvas-confetti';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  transactionToEdit?: Transaction | null;
}

const CATEGORIES: TransactionCategory[] = [
  'Food', 'Transport', 'Shopping', 'Entertainment',
  'Bills', 'Health', 'Education', 'Salary', 'Investment', 'Other',
];

export default function AddTransactionModal({ isOpen, onClose, onSuccess, transactionToEdit }: AddTransactionModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('Food');
  const [type, setType] = useState<TransactionType>('expense');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isEditing = Boolean(transactionToEdit);

  // resetForm must be defined BEFORE the useEffect that calls it
  const resetForm = () => {
    setDescription('');
    setAmount('');
    setType('expense');
    setCategory('Food');
    setDate(new Date().toISOString().split('T')[0]);
    setErrorMsg('');
  };

  useEffect(() => {
    if (transactionToEdit) {
      setDescription(transactionToEdit.description);
      setAmount(String(transactionToEdit.amount));
      setCategory(transactionToEdit.category);
      setType(transactionToEdit.transaction_type);
      setDate(transactionToEdit.transaction_date);
      setErrorMsg('');
    } else {
      resetForm();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactionToEdit, isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const numAmount = parseFloat(amount);
    if (!description.trim()) {
      setErrorMsg('Please enter a description.');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Please enter a valid amount greater than zero.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (transactionToEdit) {
        await db.transactions.update(transactionToEdit.id, {
          description: description.trim(),
          amount: numAmount,
          category,
          transaction_type: type,
          transaction_date: date,
        });
      } else {
        await db.transactions.add({
          description: description.trim(),
          amount: numAmount,
          category,
          transaction_type: type,
          transaction_date: date,
          is_unusual: false,
          anomaly_reason: undefined,
        });

        if (type === 'income') {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#385B46', '#668F70', '#A0B5A0'],
          });
        }
      }

      resetForm();
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Failed to save transaction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29352D]/35 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-6 text-[#29352D]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#DFE5DC]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#DCE5D9] border border-[#DFE5DC] flex items-center justify-center text-[#385B46]">
              {isEditing ? <Pencil className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-medium font-display text-[#29352D]">{isEditing ? 'Edit Transaction' : 'Add Transaction'}</h2>
              <p className="text-xs text-[#5A655C]">
                {isEditing ? 'Update transaction details' : 'Record a new income or expenditure'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg text-[#5A655C] hover:text-[#29352D] hover:bg-[#DCE5D9] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="mt-4 p-3 rounded-lg bg-[#C47D68]/15 border border-[#C47D68]/40 text-[#9B5642] text-xs flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Income vs Expense Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#E5EDE3] rounded-lg border border-[#DFE5DC]">
            <button
              type="button"
              onClick={() => { setType('expense'); if (category === 'Salary') setCategory('Food'); }}
              className={`flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition-colors ${
                type === 'expense'
                  ? 'bg-[#FAFCF8] text-[#9B5642] border border-[#C47D68]/50'
                  : 'text-[#5A655C] hover:text-[#29352D]'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              Expense
            </button>
            <button
              type="button"
              onClick={() => { setType('income'); setCategory('Salary'); }}
              className={`flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition-colors ${
                type === 'income'
                  ? 'bg-[#FAFCF8] text-[#385B46] border border-[#668F70]/50'
                  : 'text-[#5A655C] hover:text-[#29352D]'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Income
            </button>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-medium text-[#5A655C] mb-1">Amount (₹ INR)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-[#68736A]">₹</span>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-lg text-lg font-semibold font-mono tabular-nums text-[#29352D] placeholder-[#68736A]/60 focus:outline-none focus:border-[#385B46] transition-colors"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-[#5A655C] mb-1">Description</label>
            <div className="relative">
              <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68736A]" />
              <input
                type="text"
                required
                maxLength={120}
                placeholder="e.g. Swiggy Gourmet, Uber to Office, Monthly Salary"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-lg text-sm text-[#29352D] placeholder-[#68736A]/60 focus:outline-none focus:border-[#385B46] transition-colors"
              />
            </div>
          </div>

          {/* Category & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5A655C] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-lg text-sm text-[#29352D] focus:outline-none focus:border-[#385B46] transition-colors"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#FAFCF8] text-[#29352D]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A655C] mb-1">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#FAFCF8] border border-[#DFE5DC] rounded-lg text-sm font-mono text-[#29352D] focus:outline-none focus:border-[#385B46] transition-colors"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  <span>{isEditing ? 'Updating in Supabase...' : 'Saving to Supabase...'}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{isEditing ? 'Update Transaction' : 'Record Transaction'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
