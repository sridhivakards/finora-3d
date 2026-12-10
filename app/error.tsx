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
    <div className="min-h-screen bg-[#F3F6F1] text-[#29352D] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg bg-[#FAFCF8] border border-[#DFE5DC] rounded-xl p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-[#C47D68]/15 border border-[#C47D68]/40 flex items-center justify-center text-[#9B5642] font-bold text-lg">!</div>
          <div>
            <h1 className="text-lg font-medium font-display text-[#29352D]">Something went wrong</h1>
            <p className="text-xs text-[#5A655C]">A client-side error occurred</p>
          </div>
        </div>

        {/* Show the actual error so we can diagnose it */}
        <div className="bg-[#E5EDE3] rounded-lg p-4 mb-6 font-mono text-xs text-[#9B5642] border border-[#DFE5DC] overflow-auto max-h-48">
          <p className="font-semibold text-[#9B5642] mb-1">Error: {error?.name}</p>
          <p className="text-[#29352D] break-words">{error?.message}</p>
          {error?.stack && (
            <p className="text-[#5A655C] mt-2 whitespace-pre-wrap text-[10px]">
              {error.stack.split('\n').slice(1, 6).join('\n')}
            </p>
          )}
          {error?.digest && (
            <p className="text-[#5A655C] mt-2">Digest: {error.digest}</p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={reset}
            className="flex-1 py-2.5 rounded-full bg-[#385B46] hover:bg-[#2C4938] text-white text-sm font-semibold transition-all"
          >
            Try Again
          </button>
          <Link
            href="/dashboard"
            className="flex-1 py-2.5 rounded-full bg-[#FAFCF8] border border-[#DFE5DC] text-[#29352D] text-sm font-semibold hover:bg-[#DCE5D9] transition-all text-center"
          >
            Go to Dashboard
          </Link>
        </div>

        <p className="text-center text-xs text-[#68736A] mt-4">
          If this keeps happening, please share the error message above with support.
        </p>
      </div>
    </div>
  );
}
