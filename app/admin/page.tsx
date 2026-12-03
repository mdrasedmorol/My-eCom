import Link from 'next/link';
import { db } from '@/lib/db';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default function AdminDashboardPage() {
  // Query dashboard statistics
  const todayStart = new Date().toISOString().slice(0, 10);

  const todayOrders = (
    db.prepare("SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as total FROM orders WHERE created_at >= ?").get(todayStart) as { count: number; total: number }
  ) || { count: 0, total: 0 };

  const pendingOrders = (
    db.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'new'").get() as { count: number }
  )?.count || 0;

  const totalProducts = (
    db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number }
  )?.count || 0;

  const totalRevenue = (
    db.prepare("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'cancelled'").get() as { total: number }
  )?.total || 0;

  const recentOrders = db
    .prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 8")
    .all() as unknown as Order[];

  const statusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-amber-100 text-amber-800';
      case 'shipped':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-emerald-100 text-emerald-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'returned':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            ড্যাশবোর্ড
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            আজকের বিক্রয়, অর্ডার এবং সাইটের সার্বিক পরিসংখ্যান
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="btn-primary py-2 px-4 text-xs font-bold shadow-sm"
          >
            + নতুন পণ্য যুক্ত করুন
          </Link>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="card p-5 bg-white border border-gray-200">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">আজকের অর্ডার</span>
            <span className="text-xl">🛍️</span>
          </div>
          <div className="text-2xl font-black text-gray-900">{todayOrders.count} টি</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">
            বিক্রি: ৳{todayOrders.total.toLocaleString()}
          </div>
        </div>

        <div className="card p-5 bg-white border border-gray-200">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">অপেক্ষারত অর্ডার</span>
            <span className="text-xl">⏳</span>
          </div>
          <div className="text-2xl font-black text-amber-600">{pendingOrders} টি</div>
          <div className="text-xs text-gray-400 font-medium mt-1">কনফার্মেশনের অপেক্ষায়</div>
        </div>

        <div className="card p-5 bg-white border border-gray-200">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">মোট বিক্রয় (Revenue)</span>
            <span className="text-xl">💰</span>
          </div>
          <div className="text-2xl font-black text-primary-600">৳{totalRevenue.toLocaleString()}</div>
          <div className="text-xs text-gray-400 font-medium mt-1">সকল ডেলিভারি ও সক্রিয় অর্ডার</div>
        </div>

        <div className="card p-5 bg-white border border-gray-200">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">সক্রিয় পণ্য</span>
            <span className="text-xl">📦</span>
          </div>
          <div className="text-2xl font-black text-gray-900">{totalProducts} টি</div>
          <div className="text-xs text-primary-600 font-semibold mt-1">
            <Link href="/admin/products" className="hover:underline">পণ্য তালিকা দেখুন →</Link>
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="card bg-white border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-black text-base text-gray-900">সাম্প্রতিক অর্ডারসমূহ</h2>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-primary-600 hover:text-primary-700"
          >
            সকল অর্ডার দেখুন ({recentOrders.length}) →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
              <tr>
                <th className="p-4">অর্ডার নং</th>
                <th className="p-4">তারিখ</th>
                <th className="p-4">গ্রাহক</th>
                <th className="p-4">ফোন</th>
                <th className="p-4">জেলা</th>
                <th className="p-4">মোট টাকা</th>
                <th className="p-4">স্ট্যাটাস</th>
                <th className="p-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-400">
                    কোনো অর্ডার পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/70 transition">
                    <td className="p-4 font-mono font-bold text-primary-600">
                      {order.order_no}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 font-semibold text-gray-800">
                      {order.customer_name}
                    </td>
                    <td className="p-4 font-mono">{order.phone}</td>
                    <td className="p-4">{order.district}</td>
                    <td className="p-4 font-black text-gray-900">
                      ৳{order.total.toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-primary-50 hover:text-primary-600 rounded-lg font-bold text-gray-700 transition"
                      >
                        বিস্তারিত
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
