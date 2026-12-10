'use client';

import React, { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/DashboardSidebar';
import { db, clearAuthCache } from '@/lib/db';
import { createClient } from '@/lib/supabase/client';
import { FinoraStore } from '@/lib/storage';
import {
  Settings as SettingsIcon,
  Database,
  Key,
  Shield,
  RotateCcw,
  Trash2,
  Download,
  Check,
  User,
  ExternalLink,
  Layers,
  LogOut
} from 'lucide-react';

export default function SettingsPage() {
  const [cleared, setCleared] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const localUser = FinoraStore.getAuthUser();
    if (localUser?.email) {
      setUserEmail(localUser.email);
    }

    // Check if Supabase is configured
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
    const configured = !!(url && key && !url.includes('placeholder') && !key.includes('placeholder'));
    setIsSupabaseConfigured(configured);

    if (configured) {
      const supabase = createClient();
      if (supabase) {
        supabase.auth
          .getUser()
          .then(({ data }) => {
            if (data?.user?.email) {
              setUserEmail(data.user.email);
            }
          })
          .catch(() => {
            // Keep local email if offline
          });
      }
    }
  }, []);

  const handleExportBackup = async () => {
    try {
      const [transactions, budgets, goals, bills, investments] = await Promise.all([
        db.transactions.list(),
        db.budgets.list(),
        db.goals.list(),
        db.bills.list(),
        db.investments.list(),
      ]);
      const backup = { transactions, budgets, goals, bills, investments, exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Finora_Full_Backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      setExportDone(true);
      setTimeout(() => setExportDone(false), 2500);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const handleSignOut = async () => {
    FinoraStore.signOutLocal();
    clearAuthCache();
    try {
      const supabase = createClient();
      if (supabase) {
        await Promise.race([
          supabase.auth.signOut(),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);
      }
    } catch {
      // Ignore network failure during sign-out
    }
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex">
      <DashboardSidebar />

      <main className="flex-1 lg:pl-64 pt-16 lg:pt-0 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 lg:px-10 py-6 border-b border-[#DCE6F7] bg-white/75 backdrop-blur-xl sticky top-0 z-20 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#F3F4F6] text-[#4B5563] border border-[#E5E7EB]">
              CONFIG
            </span>
            <span className="text-xs text-[#4B5563]">• System & Integrations</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#111827] mt-1">Settings</h1>
          <p className="text-xs text-[#4B5563]">
            Manage your currency formatting, Supabase PostgreSQL sync, and local data persistence
          </p>
        </header>

        {/* Content */}
        <div className="p-6 lg:p-10 space-y-8 max-w-4xl">
          {/* Currency Configuration (Section 34) */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-3">
            <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Currency Localization (Section 34)
            </h3>
            <p className="text-xs text-[#4B5563]">
              Finora defaults to Indian Numbering System (₹ Lakhs & Crores format) across all ledgers,
              graphs, predictions, and conversational AI responses.
            </p>
            <div className="p-3.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#111827]">Active Currency:</span>
                <span className="ml-2 font-mono text-[#2563EB] font-bold">Indian Rupee (INR - ₹)</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] text-[10px] font-mono border border-[#BFDBFE]">
                ACTIVE
              </span>
            </div>
          </div>

          {/* Database & Supabase Status (Section 4 & 35) */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#2563EB]" />
                <span>Supabase PostgreSQL & RLS Integration</span>
              </h3>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                  isSupabaseConfigured
                    ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                    : 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]'
                }`}
              >
                {isSupabaseConfigured ? 'CONNECTED' : 'STANDALONE / DEMO MODE'}
              </span>
            </div>

            <p className="text-xs text-[#4B5563] leading-relaxed">
              Finora includes the complete PostgreSQL schema with Row-Level Security (`auth.uid() = user_id`) in `supabase/schema.sql`. In Standalone/Demo mode, all actions reactively persist in your browser session with zero friction.
            </p>

            <div className="p-3.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] font-mono text-[11px] text-[#4B5563] space-y-1">
              <div>NEXT_PUBLIC_SUPABASE_URL = {isSupabaseConfigured ? '••••••••••••' : 'Not configured'}</div>
              <div>NEXT_PUBLIC_SUPABASE_ANON_KEY = {isSupabaseConfigured ? '••••••••••••••••' : 'Not configured'}</div>
              {userEmail && <div className="text-[#2563EB] mt-1">Signed in as: {userEmail}</div>}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-white/85 via-[#F8FAFF]/75 to-[#EFF6FF]/60 backdrop-blur-xl border border-[#DCE6F7] shadow-[0_8px_24px_rgba(37,99,235,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
            <h3 className="text-base font-bold text-[#111827] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              <span>Data Management</span>
            </h3>
            <p className="text-xs text-[#4B5563]">
              Export a full JSON backup of all your Finora financial records from Supabase.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleExportBackup}
                className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#2563EB] hover:bg-[#F9FAFB] text-xs font-semibold text-[#111827] flex items-center justify-center gap-2 transition-all"
              >
                {exportDone ? <Check className="w-4 h-4 text-[#059669]" /> : <Download className="w-4 h-4 text-[#2563EB]" />}
                <span>{exportDone ? 'Download started!' : 'Export All Data (JSON)'}</span>
              </button>

              <button
                onClick={handleSignOut}
                className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] text-xs font-semibold text-[#DC2626] flex items-center justify-center gap-2 transition-all"
              >
                <LogOut className="w-4 h-4 text-[#DC2626]" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
