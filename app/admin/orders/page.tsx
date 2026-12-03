import Link from 'next/link';
import { db } from '@/lib/db';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: {
    status?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
  };
}

export default function AdminOrdersPage({ searchParams }: Props) {
  const status = searchParams.status || 'all';
  const search = (searchParams.search || '').trim().toLowerCase();
  const dateFrom = searchParams.dateFrom || '';
  const dateTo = searchParams.dateTo || '';

  let sql = 'SELECT * FROM orders WHERE 1=1';
  const params: any[] = [];

  if (status !== 'all') {
    sql += ' AND status = ?';
    params.push(status);
  }

  if (search) {
    const q = `%${search}%`;
    sql += ' AND (LOWER(order_no) LIKE ? OR LOWER(customer_name) LIKE ? OR phone LIKE ?)';
    params.push(q, q, q);
  }

  if (dateFrom) {
    sql += ' AND created_at >= ?';
    params.push(dateFrom);
  }

  if (dateTo) {
    sql += ' AND created_at <= ?';
    params.push(`${dateTo} 23:59:59`);
  }

  sql += ' ORDER BY id DESC';

  const orders = db.prepare(sql).all(...params) as unknown as Order[];

  const statusBadge = (s: string) => {
    switch (s) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-amber-100 text-amber-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-emerald-100 text-emerald-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'returned': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportUrl = `/api/orders/export?status=${status}&dateFrom=${dateFrom}&dateTo=${dateTo}`;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            অর্ডার ব্যবস্থাপনা (Orders)
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            মোট {orders.length} টি অর্ডার পাওয়া গেছে
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={exportUrl}
            download
            className="btn-secondary py-2 px-4 text-xs font-bold text-gray-700 hover:text-gray-900 shadow-sm"
          >
            📥 CSV এক্সপোর্ট করুন
          </a>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card p-4 bg-white border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['all', 'new', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'].map((s) => (
            <Link
              key={s}
              href={`/admin/orders?status=${s}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider whitespace-nowrap transition ${
                status === s
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'all' ? 'সকল' : s}
            </Link>
          ))}
        </div>

        {/* Search */}
        <form method="GET" action="/admin/orders" className="w-full md:w-72">
          {status !== 'all' && <input type="hidden" name="status" value={status} />}
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="অর্ডার নং, নাম বা ফোন..."
            className="input-field py-1.5 text-xs"
          />
        </form>
      </div>

      {/* Orders Table */}
      <div className="card bg-white border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
              <tr>
                <th className="p-4">অর্ডার নং</th>
                <th className="p-4">তারিখ</th>
                <th className="p-4">গ্রাহক তথ্য</th>
                <th className="p-4">ঠিকানা ও জেলা</th>
                <th className="p-4">মোট টাকা</th>
                <th className="p-4">বিজ্ঞাপন ট্র্যাকিং (UTM)</th>
                <th className="p-4">স্ট্যাটাস</th>
                <th className="p-4 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    কোনো অর্ডার পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50/70 transition">
                    <td className="p-4 font-mono font-bold text-primary-600">
                      <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                        {o.order_no}
                      </Link>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-gray-900">{o.customer_name}</div>
                      <a href={`tel:${o.phone}`} className="text-gray-500 font-mono hover:text-primary-600">
                        {o.phone}
                      </a>
                    </td>
                    <td className="p-4 max-w-xs">
                      <div className="font-medium text-gray-800">{o.district}</div>
                      <div className="text-[11px] text-gray-500 truncate">{o.address}</div>
                    </td>
                    <td className="p-4 font-black text-gray-900">
                      ৳{o.total.toLocaleString()}
                    </td>
                    <td className="p-4">
                      {o.utm_source ? (
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-mono">
                          {o.utm_source}
                        </span>
                      ) : o.fbclid ? (
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-mono">
                          FB Ad
                        </span>
                      ) : (
                        <span className="text-gray-400 text-[10px]">Direct</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadge(o.status)}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/orders/${o.id}`}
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
