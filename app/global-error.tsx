'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="bn">
      <body className="min-h-screen bg-gray-50 flex items-center justify-center p-4 text-center font-sans text-gray-800">
        <div className="max-w-md bg-white p-8 rounded-3xl shadow-xl border border-gray-200">
          <div className="text-4xl mb-4">⚠️</div>
          <h1 className="text-xl font-black text-gray-900 mb-2">একটি ত্রুটি ঘটেছে</h1>
          <p className="text-xs text-gray-500 mb-6 leading-relaxed">
            অ্যাপ্লিকেশনে একটি অপ্রত্যাশিত সমস্যা ঘটেছে।
          </p>
          <button
            onClick={() => reset()}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-md"
          >
            রিলোড করুন
          </button>
        </div>
      </body>
    </html>
  );
}
