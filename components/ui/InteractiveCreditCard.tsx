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
        className={`relative w-full rounded-xl p-6 sm:p-8 transition-colors duration-200 overflow-hidden cursor-pointer bg-[#FAFCF8] border ${
          isFinora ? 'border-[#A0B5A0]' : 'border-[#DFE5DC]'
        }`}
      >
        {/* Card Header: Chip, Contactless, Badge */}
        <div className="relative z-10 flex items-center justify-between mb-5">
          {/* Metallic EMV Microchip & Contactless Wave */}
          <div className="flex items-center gap-3">
            {/* Chip */}
            <div
              className={`w-11 h-8 rounded-md p-0.5 border flex flex-col justify-between ${
                isFinora
                  ? 'bg-[#DCE5D9] border-[#A0B5A0]'
                  : 'bg-[#C7B99A]/40 border-[#C7B99A]'
              }`}
            >
              <div className="w-full h-1 border-b border-[#29352D]/20" />
              <div className="flex justify-between h-2 px-1">
                <div className="w-2 h-full border border-[#29352D]/20 rounded-xs" />
                <div className="w-2 h-full border border-[#29352D]/20 rounded-xs" />
              </div>
              <div className="w-full h-1 border-t border-[#29352D]/20" />
            </div>

            {/* Contactless Signal */}
            <div
              className={`rotate-90 ${
                isFinora ? 'text-[#385B46]' : 'text-[#68736A]'
              }`}
            >
              <Wifi className="w-5 h-5" />
            </div>
          </div>

          {/* Card Category Badge */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold border ${
              isFinora
                ? 'bg-[#DCE5D9] text-[#385B46] border-[#A0B5A0]'
                : 'bg-[#C47D68]/15 text-[#9B5642] border-[#C47D68]/40'
            }`}
          >
            {isFinora ? <Sparkles className="w-3.5 h-3.5 text-[#385B46]" /> : <AlertCircle className="w-3.5 h-3.5 text-[#9B5642]" />}
            <span>{badge}</span>
          </div>
        </div>

        {/* Card Title & Subtitle */}
        <div className="relative z-10 mb-4">
          <h3 className="text-xl sm:text-2xl font-medium font-display text-[#29352D] tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-[#5A655C] mt-0.5">{subtitle}</p>
        </div>

        {/* Card Body / Telemetry Content */}
        <div className="relative z-10 my-4">{children}</div>

        {/* Embossed Card Number & Footer */}
        <div className="relative z-10 pt-4 mt-2 border-t border-[#DFE5DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="font-mono tracking-widest text-[#5A655C] text-sm font-semibold">
            {cardNumber}
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-[#5A655C]">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[#68736A] block">
                CARDHOLDER
              </span>
              <span className="font-bold text-[#29352D]">
                {holderName || (isFinora ? 'DHILIKESH // FINORA OS' : 'LEGACY BANK USER')}
              </span>
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-wider text-[#68736A] block">
                EXPIRES
              </span>
              <span className="font-bold text-[#29352D]">{expiry}</span>
            </div>
          </div>
        </div>

        {/* Final Takeaway Note */}
        <p
          className={`relative z-10 mt-3 text-xs leading-relaxed ${
            isFinora ? 'text-[#385B46]' : 'text-[#5A655C]'
          }`}
        >
          {footerNote}
        </p>
      </div>
    </div>
  );
}
