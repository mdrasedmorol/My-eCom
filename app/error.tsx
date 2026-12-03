'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled app error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-3xl mb-4 shadow-sm border border-red-200">
        ⚠️
      </div>
      <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-2">
        কিছু ভুল হয়েছে
      </h2>
      <p className="text-xs text-gray-500 max-w-md mb-6 leading-relaxed">
        পেজটি লোড করতে সমস্যা দেখা দিয়েছে। দয়া করে পুনরায় চেষ্টা করুন।
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => reset()}
          className="btn-primary py-2.5 px-6 text-xs font-bold shadow-md"
        >
          আবার চেষ্টা করুন
        </button>
        <Link
          href="/"
          className="btn-secondary py-2.5 px-6 text-xs font-bold"
        >
          হোমে ফিরে যান
        </Link>
      </div>
    </div>
  );
}
