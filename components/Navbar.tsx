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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-[#F3F6F1] border-b border-[#DFE5DC] ${
        scrolled ? 'py-3.5' : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-[#385B46] flex items-center justify-center group-hover:bg-[#2C4938] transition-colors">
              <span className="font-bold text-xl text-white font-display tracking-wider">F</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-xl tracking-tight text-[#29352D] font-display flex items-center gap-1.5">
                FINORA
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C7B99A]" />
              </span>
              <span className="text-[10px] text-[#5A655C] font-mono tracking-widest uppercase -mt-0.5">
                Financial OS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#68736A]">
            <a href="#features" className="hover:text-[#385B46] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#385B46] transition-colors">
              How it Works
            </a>
            <a href="#universe-demo" className="hover:text-[#2C4938] transition-colors flex items-center gap-1.5 text-[#385B46] font-semibold">
              <Orbit className="w-3.5 h-3.5 text-[#385B46]" />
              3D Universe
            </a>
            <a href="#ai-preview" className="hover:text-[#385B46] transition-colors">
              AI Assistant
            </a>
            <a href="#analytics" className="hover:text-[#385B46] transition-colors">
              Predictions
            </a>
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-[#68736A] hover:text-[#385B46] px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="relative group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FAFCF8] hover:bg-[#DCE5D9] border border-[#DFE5DC] text-[#29352D] font-semibold text-sm transition-colors"
            >
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4 text-[#385B46] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2.5">
            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 rounded-full bg-[#FAFCF8] hover:bg-[#DCE5D9] border border-[#DFE5DC] text-[#29352D] font-semibold text-xs transition-colors flex items-center gap-1.5"
            >
              <span>Launch App</span>
              <ArrowRight className="w-3 h-3 text-[#385B46]" />
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#5A655C] hover:text-[#29352D] focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAFCF8] border-b border-[#DFE5DC] px-6 py-6 space-y-4">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#68736A] hover:text-[#385B46] py-1"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#68736A] hover:text-[#385B46] py-1"
          >
            How it Works
          </a>
          <a
            href="#universe-demo"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#385B46] hover:text-[#2C4938] py-1 font-semibold"
          >
            3D Money Universe
          </a>
          <a
            href="#ai-preview"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-[#68736A] hover:text-[#385B46] py-1"
          >
            AI Assistant
          </a>
          <div className="pt-4 border-t border-[#DFE5DC] flex flex-col gap-3">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-2 text-[#68736A] hover:text-[#385B46] font-medium"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center py-2.5 rounded-full bg-[#FAFCF8] hover:bg-[#DCE5D9] border border-[#DFE5DC] text-[#29352D] font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4 text-[#385B46]" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
