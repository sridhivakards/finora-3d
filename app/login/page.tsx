'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';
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

export default function LoginPage() {
  const router = useRouter();
  // Empty initial state — no pre-filled credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const completeLocalLogin = (cleanEmail: string) => {
    const localResult = FinoraStore.signInLocal(cleanEmail, password);
    if (localResult.error || !localResult.user) {
      setErrorMsg(localResult.error || 'Unable to sign in. Please check your credentials.');
      setLoading(false);
      return;
    }
    clearAuthCache();
    router.push('/');
    router.refresh();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const supabase = createClient();

    if (!supabase) {
      completeLocalLogin(cleanEmail);
      return;
    }

    try {
      const authPromise = supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Supabase request timed out')), 2500)
      );

      const { data, error } = await Promise.race([authPromise, timeoutPromise]);

      if (error) {
        if (isNetworkFailure(error.message)) {
          completeLocalLogin(cleanEmail);
          return;
        }
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMsg(
            'Invalid email or password. If you recently created your account, please check your email inbox to confirm your email, or verify your credentials. If you haven\'t signed up yet, please create an account first.'
          );
        } else if (error.message.toLowerCase().includes('email not confirmed')) {
          setErrorMsg(
            'Please check your email inbox and click the confirmation link before logging in, or disable "Confirm email" in your Supabase Authentication settings.'
          );
        } else {
          setErrorMsg(error.message);
        }
        setLoading(false);
        return;
      }

      if (!data.session || !data.user) {
        setErrorMsg('Login did not return a valid session. Please try again.');
        setLoading(false);
        return;
      }

      FinoraStore.setAuthUser({
        id: data.user.id,
        email: data.user.email || cleanEmail,
        full_name: data.user.user_metadata?.full_name || cleanEmail.split('@')[0] || 'User',
        provider: 'supabase',
      });
      clearAuthCache();

      // Authenticated — navigate to hero page
      router.push('/');
      router.refresh();
    } catch (err: any) {
      if (isNetworkFailure(err?.message)) {
        completeLocalLogin(cleanEmail);
        return;
      }
      setErrorMsg(
        err?.message || 'An unexpected error occurred. Please check your connection and try again.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-8 relative z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 group mb-3">
            <div className="w-10 h-10 rounded-lg bg-[#385B46] flex items-center justify-center group-hover:bg-[#2C4938] transition-colors">
              <span className="font-semibold text-xl text-white">F</span>
            </div>
            <span className="font-semibold font-display text-2xl tracking-tight text-[#29352D]">FINORA</span>
          </Link>
          <h2 className="text-xl font-medium font-display text-[#29352D]">Welcome back</h2>
          <p className="text-xs text-[#5A655C] mt-1">
            Sign in to access your personal financial intelligence workspace
          </p>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#FAFCF8] border border-[#C47D68] text-[#9B5642] text-xs flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C47D68]" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block text-[#5A655C] mb-1 font-medium">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68736A]" />
              <input
                type="email"
                required
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] text-xs focus:outline-none focus:border-[#385B46]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#5A655C] mb-1 font-medium">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#68736A]" />
              <input
                type="password"
                required
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl text-[#29352D] placeholder-[#68736A] text-xs focus:outline-none focus:border-[#385B46]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 mt-4 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In with Supabase'}</span>
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#DFE5DC]" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
            <span className="bg-[#FAFCF8] px-3 text-[#5A655C]">Or explore without an account</span>
          </div>
        </div>

        <Link
          href="/dashboard"
          className="w-full py-2.5 rounded-full border border-[#DFE5DC] hover:bg-[#DCE5D9] bg-[#FAFCF8] text-[#29352D] font-medium text-xs text-center flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>Launch Demo Workspace Directly</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#385B46]" />
        </Link>

        <p className="text-center text-xs text-[#5A655C] mt-6">
          Don&apos;t have an account yet?{' '}
          <Link href="/signup" className="text-[#385B46] hover:underline font-semibold">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
