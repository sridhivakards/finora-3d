'use client';

import React, { useRef, useState } from 'react';
import { Wifi, Sparkles, AlertCircle, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface InteractiveCreditCardProps {
  variant: 'traditional' | 'finora';
  title: string;
  subtitle: string;
  badge: string;
  children: React.ReactNode;
  footerNote: string;
  cardNumber?: string;
  holderName?: string;
  expiry?: string;
}

export default function InteractiveCreditCard({
  variant,
  title,
  subtitle,
  badge,
  children,
  footerNote,
  cardNumber = '•••• •••• •••• 1840',
  holderName,
  expiry = '09/28',
}: InteractiveCreditCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const isFinora = variant === 'finora';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation (-14 to +14 deg)
    const rotX = -((y - centerY) / centerY) * 12;
    const rotY = ((x - centerX) / centerX) * 12;

    setRotate({ x: rotX, y: rotY });

    // Specular glare follows cursor (0% to 100%)
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;
    setGlare({ x: glareX, y: glareY, opacity: 0.35 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      style={{ perspective: '1100px' }}
      className="w-full flex justify-center py-4 select-none"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) translateZ(${glare.opacity > 0 ? '10px' : '0px'})`,
          transition: glare.opacity === 0 ? 'transform 0.5s ease-out' : 'none',
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full rounded-3xl p-6 sm:p-8 transition-shadow duration-300 overflow-hidden cursor-pointer ${
          isFinora
            ? 'bg-gradient-to-br from-[#FFFFFF] via-[#F9FAFB] to-[#EFF6FF] border border-[#BFDBFE] shadow-[0_4px_16px_rgba(17,24,39,0.06)] hover:shadow-[0_12px_32px_rgba(37,99,235,0.14)]'
            : 'bg-gradient-to-br from-[#FFFFFF] via-[#F9FAFB] to-[#FEF2F2] border border-[#FECACA] shadow-[0_4px_16px_rgba(17,24,39,0.06)] hover:shadow-[0_12px_32px_rgba(220,38,38,0.1)]'
        }`}
      >
        {/* Dynamic Specular Holographic Glare Overlay */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-30"
          style={{
            background: `radial-gradient(circle 350px at ${glare.x}% ${glare.y}%, ${
              isFinora ? 'rgba(37, 99, 235, 0.12)' : 'rgba(220, 38, 38, 0.08)'
            }, transparent 70%)`,
            opacity: glare.opacity,
          }}
        />

        {/* Ambient Corner Radial Mesh */}
        <div
          className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
            isFinora ? 'bg-[#2563EB]/10' : 'bg-[#DC2626]/5'
          }`}
        />

        {/* Card Header: Chip, Contactless, Badge */}
        <div className="relative z-10 flex items-center justify-between mb-5">
          {/* Metallic EMV Microchip & Contactless Wave */}
          <div className="flex items-center gap-3">
            {/* Chip */}
            <div
              className={`w-11 h-8 rounded-md p-0.5 border shadow-inner flex flex-col justify-between ${
                isFinora
                  ? 'bg-gradient-to-br from-[#DBEAFE] via-[#93C5FD] to-[#2563EB] border-[#93C5FD] shadow-[#2563EB]/20'
                  : 'bg-gradient-to-br from-[#FEF3C7] via-[#FBBF24] to-[#D97706] border-[#F59E0B]/60 shadow-[#D97706]/20'
              }`}
            >
              <div className="w-full h-1 border-b border-black/20 opacity-70" />
              <div className="flex justify-between h-2 px-1">
                <div className="w-2 h-full border border-black/20 rounded-xs" />
                <div className="w-2 h-full border border-black/20 rounded-xs" />
              </div>
              <div className="w-full h-1 border-t border-black/20 opacity-70" />
            </div>

            {/* Contactless Signal */}
            <div
              className={`rotate-90 ${
                isFinora ? 'text-[#2563EB]' : 'text-[#6B7280]'
              }`}
            >
              <Wifi className="w-5 h-5" />
            </div>
          </div>

          {/* Card Category Badge */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
              isFinora
                ? 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]'
                : 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
            }`}
          >
            {isFinora ? <Sparkles className="w-3.5 h-3.5 text-[#2563EB] animate-pulse" /> : <AlertCircle className="w-3.5 h-3.5 text-[#DC2626]" />}
            <span>{badge}</span>
          </div>
        </div>

        {/* Card Title & Subtitle */}
        <div className="relative z-10 mb-4">
          <h3 className="text-xl sm:text-2xl font-black text-[#111827] tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-[#4B5563] mt-0.5">{subtitle}</p>
        </div>

        {/* Card Body / Telemetry Content */}
        <div className="relative z-10 my-4">{children}</div>

        {/* Embossed Card Number & Footer */}
        <div className="relative z-10 pt-4 mt-2 border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="font-mono tracking-widest text-[#4B5563] text-sm font-semibold">
            {cardNumber}
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-[#4B5563]">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[#6B7280] block">
                CARDHOLDER
              </span>
              <span className="font-bold text-[#111827]">
                {holderName || (isFinora ? 'DHILIKESH // FINORA OS' : 'LEGACY BANK USER')}
              </span>
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[#6B7280] block">
                EXPIRES
              </span>
              <span className="font-bold text-[#111827]">{expiry}</span>
            </div>
          </div>
        </div>

        {/* Final Takeaway Note */}
        <p
          className={`relative z-10 mt-3 text-xs leading-relaxed ${
            isFinora ? 'text-[#2563EB]' : 'text-[#4B5563]'
          }`}
        >
          {footerNote}
        </p>
      </div>
    </div>
  );
}
