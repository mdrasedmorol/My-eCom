import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-20 h-20 rounded-2xl bg-primary-50 border border-primary-200 flex items-center justify-center text-primary-600 text-4xl mb-4 shadow-sm">
        🔍
      </div>
      <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-2">
        পণ্য বা পেজটি পাওয়া যায়নি
      </h1>
      <p className="text-sm text-gray-600 max-w-md mb-6 leading-relaxed">
        আপনি যে পেজটি খুঁজছেন তা মুছে ফেলা হয়েছে অথবা ঠিকানাটি ভুল হতে পারে।
      </p>
      <Link
        href="/"
        className="btn-primary px-6 py-3 font-bold text-sm shadow-md"
      >
        শপে ফিরে যান
      </Link>
    </div>
  );
}
