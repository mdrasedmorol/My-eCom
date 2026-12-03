import Link from 'next/link';
import { db } from '@/lib/db';
import type { Product } from '@/lib/types';
import ProductDeleteButton from './ProductDeleteButton';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: {
    search?: string;
    status?: string;
  };
}

export default function AdminProductsPage({ searchParams }: Props) {
  const search = (searchParams.search || '').trim().toLowerCase();
  const status = searchParams.status || 'all';

  let sql = 'SELECT * FROM products WHERE 1=1';
  const params: any[] = [];

  if (status !== 'all') {
    sql += ' AND status = ?';
    params.push(status);
  }

  if (search) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY id DESC';

  const products = db.prepare(sql).all(...params) as unknown as Product[];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            পণ্য ব্যবস্থাপনা (Products)
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            মোট {products.length} টি পণ্য পাওয়া গেছে
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="btn-primary py-2.5 px-5 text-xs font-bold shadow-md shrink-0"
        >
          + নতুন পণ্য যুক্ত করুন
        </Link>
      </div>

      {/* Filter & Search */}
      <div className="card p-4 bg-white border border-gray-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link
            href="/admin/products"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              status === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            সকল
          </Link>
          <Link
            href="/admin/products?status=active"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              status === 'active'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            সক্রিয় (Active)
          </Link>
          <Link
            href="/admin/products?status=inactive"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              status === 'inactive'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            নিষ্ক্রিয় (Inactive)
          </Link>
        </div>

        <form method="GET" action="/admin/products" className="w-full sm:w-72">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="নাম দিয়ে খুঁজুন..."
            className="input-field py-1.5 text-xs"
          />
        </form>
      </div>

      {/* Products Table */}
      <div className="card bg-white border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
              <tr>
                <th className="p-4">ছবি</th>
                <th className="p-4">পণ্যের নাম</th>
                <th className="p-4">ক্যাটাগরি</th>
                <th className="p-4">মূল্য</th>
                <th className="p-4">স্টক</th>
                <th className="p-4">স্ট্যাটাস</th>
                <th className="p-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    কোনো পণ্য পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  let images: string[] = [];
                  try {
                    images = JSON.parse(p.images || '[]');
                  } catch {}

                  return (
                    <tr key={p.id} className="hover:bg-gray-50/70 transition">
                      <td className="p-4">
                        <img
                          src={images[0] || 'https://placehold.co/80x80/f3f4f6/9ca3af?text=img'}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200"
                        />
                      </td>
                      <td className="p-4 font-bold text-gray-900 max-w-xs">
                        <Link
                          href={`/product/${p.slug}`}
                          target="_blank"
                          className="hover:text-primary-600 transition line-clamp-1"
                        >
                          {p.name}
                        </Link>
                        <span className="text-[10px] text-gray-400 font-mono block">/{p.slug}</span>
                      </td>
                      <td className="p-4">{p.category || '—'}</td>
                      <td className="p-4 font-bold text-gray-900">
                        ৳{(p.discounted_price ?? p.price).toLocaleString()}
                        {p.discounted_price && (
                          <span className="text-gray-400 line-through text-[11px] block">
                            ৳{p.price.toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`font-semibold ${p.stock <= 5 ? 'text-red-600 font-bold' : 'text-gray-700'}`}>
                          {p.stock} টি
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          p.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="px-3 py-1.5 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg font-bold text-xs transition"
                        >
                          এডিট
                        </Link>
                        <ProductDeleteButton productId={p.id} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
