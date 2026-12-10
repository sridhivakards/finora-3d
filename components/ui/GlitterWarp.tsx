'use client';

import React, { useEffect, useRef } from 'react';

interface GlitterWarpProps {
  colors?: string[];
  speed?: number;
  particleCount?: number;
  glitterFrequency?: number;
  warpFactor?: number;
  className?: string;
  isFixed?: boolean;
  children?: React.ReactNode;
}

export default function GlitterWarp({
  className = '',
  isFixed = false,
  children,
}: GlitterWarpProps) {
  if (isFixed) {
    return (
      <div
        className={`fixed inset-0 w-full h-full pointer-events-none z-0 bg-[#F3F6F1] ${className}`}
      />
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#F3F6F1] ${className}`}>
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
