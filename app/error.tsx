'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Finora Global Error]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111827] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg bg-[#FFFFFF] border border-[#FECACA] rounded-2xl p-8 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#DC2626] font-bold text-lg">!</div>
          <div>
            <h1 className="text-lg font-bold text-[#111827]">Something went wrong</h1>
            <p className="text-xs text-[#4B5563]">A client-side error occurred</p>
          </div>
        </div>

        {/* Show the actual error so we can diagnose it */}
        <div className="bg-[#F9FAFB] rounded-xl p-4 mb-6 font-mono text-xs text-[#DC2626] border border-[#E5E7EB] overflow-auto max-h-48">
          <p className="font-semibold text-[#DC2626] mb-1">Error: {error?.name}</p>
          <p className="text-[#111827] break-words">{error?.message}</p>
          {error?.stack && (
            <p className="text-[#6B7280] mt-2 whitespace-pre-wrap text-[10px]">
              {error.stack.split('\n').slice(1, 6).join('\n')}
            </p>
          )}
          {error?.digest && (
            <p className="text-[#6B7280] mt-2">Digest: {error.digest}</p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={reset}
            className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-all"
          >
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="flex-1 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] text-[#111827] text-sm font-semibold hover:bg-[#F9FAFB] transition-all text-center"
          >
            Go to Dashboard
          </Link>
        </div>

        <p className="text-center text-xs text-[#6B7280] mt-4">
          If this keeps happening, please share the error message above with support.
        </p>
      </div>
    </div>
  );
}
