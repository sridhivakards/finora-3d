'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Mail, User, CheckCircle, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { FinoraStore } from '@/lib/storage';
import { clearAuthCache } from '@/lib/db';

function isNetworkFailure(msg?: string) {
  if (!msg) return false;
  const lower = msg.toLowerCase();
  return (
    lower.includes('failed to fetch') ||
    lower.includes('fetch failed') ||
    lower.includes('network') ||
    lower.includes('load failed') ||
    lower.includes('timed out') ||
    lower.includes('enotfound') ||
    lower.includes('abort')
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const completeLocalSignup = () => {
    const res = FinoraStore.signUpLocal(email.trim(), password, name.trim());
    if (res.error || !res.user) {
      setErrorMsg(res.error || 'Could not create account.');
      setLoading(false);
      return;
    }
    clearAuthCache();
    router.push('/');
    router.refresh();
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    // Password length check (Supabase default minimum is 6)
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      completeLocalSignup();
      return;
    }

    try {
      const signupPromise = supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Supabase request timed out')), 2500)
      );

      const { data, error } = await Promise.race([signupPromise, timeoutPromise]);

      if (error) {
        if (isNetworkFailure(error.message)) {
          completeLocalSignup();
          return;
        }
        // Surface the actual Supabase error to the user
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      // Supabase returns a user but no session when email confirmation is required
      if (data.user && !data.session) {
        // Email confirmation is required — tell the user clearly
        setSuccessMsg(
          `✅ Account created! We sent a confirmation email to ${email.trim()}. Please check your inbox (and spam folder) and click the link to activate your account, then come back to log in.`
        );
        setLoading(false);
        return;
      }

      // Session present — email confirmation is disabled, go straight to hero page
      if (data.session && data.user) {
        FinoraStore.setAuthUser({
          id: data.user.id,
          email: data.user.email || email.trim().toLowerCase(),
          full_name: name.trim() || data.user.email?.split('@')[0] || 'User',
          provider: 'supabase',
        });
        clearAuthCache();
        router.push('/');
        router.refresh();
        return;
      }

      // Unexpected state — should not happen, but handle gracefully
      setSuccessMsg(
        'Account request submitted. If you do not receive a confirmation email within a few minutes, please try again.'
      );
      setLoading(false);
    } catch (err: any) {
      if (isNetworkFailure(err?.message)) {
        completeLocalSignup();
        return;
      }
      // Network error or unexpected exception — show it, do NOT swallow it
      setErrorMsg(
        err?.message || 'An unexpected error occurred. Please check your connection and try again.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-gradient-to-br from-white/90 via-[#F8FAFF]/80 to-[#EFF6FF]/70 border border-[#DCE6F7] backdrop-blur-xl rounded-3xl p-8 shadow-[0_12px_36px_rgba(37,99,235,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center shadow-lg shadow-[#2563EB]/20 group-hover:scale-105 transition-transform">
              <span className="font-black text-xl text-white">F</span>
            </div>
            <span className="font-black text-2xl tracking-tight text-[#111827]">FINORA</span>
          </Link>
          <h2 className="text-xl font-bold text-[#111827]">Create your account</h2>
          <p className="text-xs text-[#4B5563] mt-1">
            Unlock your AI financial intelligence operating system
          </p>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] text-xs flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Success / confirmation message */}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-xs flex items-start gap-2">
            <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Only show form when we haven't sent a confirmation email */}
        {!successMsg && (
          <form onSubmit={handleSignup} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#4B5563] mb-1 font-medium">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] text-xs focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#4B5563] mb-1 font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] text-xs focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#4B5563] mb-1 font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl text-[#111827] placeholder-[#9CA3AF] text-xs focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{loading ? 'Creating Account...' : 'Get Started with Finora'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {successMsg && (
          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs text-[#2563EB] hover:underline font-semibold"
            >
              Go to Sign In
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}

        <p className="text-center text-xs text-[#6B7280] mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-[#2563EB] hover:underline font-semibold">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
