import Link from 'next/link';
import { db, getSettings } from '@/lib/db';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: {
    category?: string;
    search?: string;
  };
}

export default function ShopPage({ searchParams }: Props) {
  const settings = getSettings();
  const siteName = settings.site_name || 'My eCommerce';
  const selectedCategory = searchParams.category || '';
  const searchQuery = (searchParams.search || '').trim().toLowerCase();

  // Query categories
  const categories = (
    db.prepare("SELECT DISTINCT category FROM products WHERE status = 'active' AND category != ''").all() as Array<{ category: string }>
  ).map((c) => c.category);

  // Query active products
  let sql = "SELECT * FROM products WHERE status = 'active'";
  const params: any[] = [];

  if (selectedCategory) {
    sql += ' AND category = ?';
    params.push(selectedCategory);
  }

  if (searchQuery) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
    params.push(`%${searchQuery}%`, `%${searchQuery}%`);
  }

  sql += ' ORDER BY id DESC';

  const products = db.prepare(sql).all(...params) as unknown as Product[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* High-converting Promo Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-900 via-primary-800 to-primary-700 text-white p-6 sm:p-10 mb-8 shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-block bg-accent-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow">
            🔥 ধামাকা অফার চলছে
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            সেরা মানের গ্যাজেট ও লাইফস্টাইল পণ্য এখন বিশেষ ছাড়ে!
          </h1>
          <p className="text-sm sm:text-base text-primary-100 leading-relaxed">
            সারাদেশে দ্রুততম ক্যাশ অন ডেলিভারি। পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধের সুযোগ।
          </p>
        </div>
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <Link
            href="/"
            className={`px-4 py-2 text-xs font-bold rounded-xl transition whitespace-nowrap ${
              !selectedCategory
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            সকল পণ্য ({products.length})
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/?category=${encodeURIComponent(cat)}`}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>

        {/* Search Input Form */}
        <form method="GET" action="/" className="relative shrink-0 w-full md:w-72">
          {selectedCategory && (
            <input type="hidden" name="category" value={selectedCategory} />
          )}
          <input
            type="text"
            name="search"
            defaultValue={searchQuery}
            placeholder="পণ্য খুঁজুন..."
            className="input-field py-2 pr-9 text-xs"
          />
          <button
            type="submit"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary-600"
            aria-label="Search"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </button>
        </form>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="card p-12 text-center max-w-md mx-auto my-12">
          <span className="text-4xl block mb-3">📦</span>
          <h3 className="text-lg font-bold text-gray-800 mb-1">কোনো পণ্য পাওয়া যায়নি</h3>
          <p className="text-xs text-gray-500 mb-5">
            অনুগ্রহ করে অন্য কোনো ক্যাটাগরি বা নামে অনুসন্ধান করুন।
          </p>
          <Link href="/" className="btn-primary py-2 text-xs font-bold">
            সকল পণ্য দেখুন
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
