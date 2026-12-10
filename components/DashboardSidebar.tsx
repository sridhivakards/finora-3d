'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  Sparkles,
  TrendingUp,
  CreditCard,
  Briefcase,
  Settings,
  Plus,
  Orbit,
  LogOut,
  ShieldCheck,
  RefreshCw,
  Bell,
  Menu,
  X
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { FinoraStore } from '@/lib/storage';
import { clearAuthCache } from '@/lib/db';
import AddTransactionModal from './AddTransactionModal';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transaction', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/reports', label: 'Reports & Analytics', icon: PieChart },
  { href: '/budgets', label: 'Budgets', icon: Target },
  { href: '/predictions', label: 'ML Predictions', icon: TrendingUp },
  { href: '/ai', label: 'Ask Finora AI', icon: Sparkles, badge: 'AI' },
  { href: '/universe', label: '3D Money Universe', icon: Orbit, badge: '3D' },
  { href: '/goals', label: 'Financial Goals', icon: Target },
  { href: '/bills', label: 'Bills & Subscriptions', icon: CreditCard },
  { href: '/investments', label: 'Investments', icon: Briefcase },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [displayName, setDisplayName] = useState('User');

  useEffect(() => {
    const syncLocal = () => {
      const localUser = FinoraStore.getAuthUser();
      if (localUser) {
        setUserEmail(localUser.email);
        setDisplayName(localUser.full_name || localUser.email.split('@')[0] || 'User');
      }
    };
    syncLocal();

    const supabase = createClient();
    if (supabase) {
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (data?.user) {
            const email = data.user.email || '';
            setUserEmail(email);
            const name = data.user.user_metadata?.full_name || email.split('@')[0] || 'User';
            setDisplayName(name);
          }
        })
        .catch(() => {
          // Offline / Supabase unreachable — keep local user
        });
    }

    window.addEventListener('finora-auth-updated', syncLocal);
    return () => window.removeEventListener('finora-auth-updated', syncLocal);
  }, []);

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
      // Ignore network errors when signing out offline
    }
    router.push('/login');
  };

  return (
    <>
      {/* Mobile Top Header Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-xl border-b border-[#DCE6F7] text-[#111827] z-40 fixed top-0 left-0 right-0 shadow-[0_4px_20px_rgba(37,99,235,0.04)]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center font-bold text-sm text-white">
            F
          </div>
          <span className="font-extrabold tracking-tight text-[#111827]">FINORA</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setModalOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-lg text-[#4B5563] hover:text-[#111827]"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Main Sidebar Desktop + Mobile Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white/80 backdrop-blur-2xl border-r border-[#DCE6F7] shadow-[4px_0_24px_rgba(37,99,235,0.04)] flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="p-6 pb-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center shadow-lg shadow-[#2563EB]/20 group-hover:scale-105 transition-transform">
              <span className="font-black text-lg text-white">F</span>
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-[#111827] flex items-center gap-1.5">
                FINORA
                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
              </span>
              <p className="text-[10px] text-[#6B7280] font-mono tracking-wider uppercase -mt-0.5">
                Financial OS
              </p>
            </div>
          </Link>
        </div>

        {/* Quick Action */}
        <div className="p-4">
          <button
            onClick={() => setModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.01] active:scale-[0.99] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Transaction</span>
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#2563EB] text-white font-semibold shadow-[0_2px_8px_rgba(37,99,235,0.25)]'
                    : 'text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#4B5563]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded-md ${
                      isActive
                        ? 'bg-white/20 text-white border border-white/30'
                        : item.badge === '3D'
                        ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                        : 'bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="p-4 border-t border-[#DCE6F7] bg-[#F8FAFF]/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center font-bold text-xs text-[#2563EB] uppercase">
                {displayName.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-[#111827] truncate">{displayName}</p>
                <p className="text-[10px] text-[#4B5563] truncate font-mono">₹ Indian Mode</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Global Add Transaction Modal */}
      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false);
        }}
      />
    </>
  );
}
