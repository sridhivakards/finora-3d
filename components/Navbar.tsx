'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck, Orbit, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl border-b border-[#DCE6F7] shadow-[0_4px_20px_rgba(37,99,235,0.05)] py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center shadow-lg shadow-[#2563EB]/20 group-hover:scale-105 transition-transform">
              <span className="font-black text-xl text-white tracking-wider">F</span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-[#111827] flex items-center gap-1.5">
                FINORA
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
              </span>
              <span className="text-[10px] text-[#2563EB] font-mono tracking-widest uppercase -mt-0.5">
                Financial OS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4B5563]">
            <a href="#features" className="hover:text-[#2563EB] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#2563EB] transition-colors">
              How it Works
            </a>
            <a href="#universe-demo" className="hover:text-[#1D4ED8] transition-colors flex items-center gap-1.5 text-[#2563EB]">
              <Orbit className="w-3.5 h-3.5 text-[#2563EB] animate-spin-slow" />
              3D Universe
            </a>
            <a href="#ai-preview" className="hover:text-[#2563EB] transition-colors">
              AI Assistant
            </a>
            <a href="#analytics" className="hover:text-[#2563EB] transition-colors">
              Predictions
            </a>
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-[#4B5563] hover:text-[#111827] px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="relative group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm shadow-lg shadow-[#2563EB]/25 hover:shadow-[#2563EB]/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs shadow-md shadow-[#2563EB]/25 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>Launch App</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#4B5563] hover:text-[#111827] focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFFFF]/98 backdrop-blur-2xl border-b border-[#E5E7EB] px-6 py-6 space-y-4 shadow-lg">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#4B5563] hover:text-[#2563EB] py-1"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#4B5563] hover:text-[#2563EB] py-1"
          >
            How it Works
          </a>
          <a
            href="#universe-demo"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#2563EB] hover:text-[#1D4ED8] py-1 font-medium"
          >
            3D Money Universe
          </a>
          <a
            href="#ai-preview"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#4B5563] hover:text-[#2563EB] py-1"
          >
            AI Assistant
          </a>
          <div className="pt-4 border-t border-[#E5E7EB] flex flex-col gap-3">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-2 text-[#4B5563] hover:text-[#111827] font-medium"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
