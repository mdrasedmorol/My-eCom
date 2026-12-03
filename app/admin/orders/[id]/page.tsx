import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db, getSettings } from '@/lib/db';
import type { Order, OrderItem } from '@/lib/types';
import OrderActions from './OrderActions';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export default function AdminOrderDetailPage({ params }: Props) {
  const order = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(params.id) as unknown as Order | undefined;

  if (!order) {
    notFound();
  }

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ?')
    .all(order.id) as unknown as OrderItem[];

  const settings = getSettings();
  const siteName = settings.site_name || 'My eCommerce';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight font-mono">
              {order.order_no}
            </h1>
            <span className="px-3 py-1 bg-primary-100 text-primary-800 text-xs font-bold rounded-full uppercase">
              {order.status}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            অর্ডারের সময়: {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="btn-secondary py-2 px-3 text-xs font-bold"
          >
            ← অর্ডার তালিকায় যান
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Order Items & Financials */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-3 mb-4">
              অর্ডারকৃত পণ্যসমূহ
            </h2>

            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product_image || 'https://placehold.co/80x80/f3f4f6/9ca3af?text=item'}
                      alt={item.product_name}
                      className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-200"
                    />
                    <div>
                      <div className="font-bold text-gray-900 text-sm">{item.product_name}</div>
                      {item.variant && <div className="text-gray-500">{item.variant}</div>}
                      <div className="text-gray-400">
                        ৳{item.price.toLocaleString()} × {item.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="font-black text-gray-900 text-sm">
                    ৳{item.total.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            {/* Subtotal, Delivery, Total */}
            <div className="mt-6 pt-4 border-t border-gray-200 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>পণ্যের মোট (Subtotal):</span>
                <span className="font-bold text-gray-800">৳{order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-bold text-gray-800">৳{order.delivery_charge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-black text-gray-900 pt-2 border-t border-gray-200">
                <span>সর্বমোট:</span>
                <span className="text-primary-600">৳{order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Ad Tracking & Attribution Info */}
          <div className="card p-6 bg-white border border-gray-200 shadow-sm">
            <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-3 mb-4">
              বিজ্ঞাপন ও ট্র্যাকিং মেট্রিক্স (Attribution)
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 bg-gray-50 rounded-lg">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">UTM Source</span>
                <span className="font-mono font-semibold text-gray-800">{order.utm_source || '—'}</span>
              </div>
              <div className="p-2.5 bg-gray-50 rounded-lg">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">UTM Medium</span>
                <span className="font-mono font-semibold text-gray-800">{order.utm_medium || '—'}</span>
              </div>
              <div className="p-2.5 bg-gray-50 rounded-lg">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">UTM Campaign</span>
                <span className="font-mono font-semibold text-gray-800">{order.utm_campaign || '—'}</span>
              </div>
              <div className="p-2.5 bg-gray-50 rounded-lg">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Event ID (Deduplication)</span>
                <span className="font-mono text-[10px] text-gray-800 truncate block">{order.event_id || '—'}</span>
              </div>
              <div className="p-2.5 bg-gray-50 rounded-lg">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">IP Address</span>
                <span className="font-mono text-gray-800">{order.ip_address || '—'}</span>
              </div>
              <div className="p-2.5 bg-gray-50 rounded-lg">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">FB Click ID (fbclid)</span>
                <span className="font-mono text-[10px] text-gray-800 truncate block">{order.fbclid || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Customer Details & Order Actions */}
        <div className="lg:col-span-4 space-y-6">
          {/* Customer & Address Card */}
          <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-3 text-xs">
            <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
              গ্রাহকের তথ্য
            </h2>
            <div>
              <span className="text-gray-400 block text-[10px]">নাম:</span>
              <span className="font-bold text-sm text-gray-900">{order.customer_name}</span>
            </div>
            <div>
              <span className="text-gray-400 block text-[10px]">মোবাইল:</span>
              <a href={`tel:${order.phone}`} className="font-mono font-bold text-primary-600 hover:underline">
                {order.phone}
              </a>
            </div>
            <div>
              <span className="text-gray-400 block text-[10px]">জেলা ও থানা:</span>
              <span className="font-semibold text-gray-800">{order.district} {order.area ? `(${order.area})` : ''}</span>
            </div>
            <div>
              <span className="text-gray-400 block text-[10px]">সম্পূর্ণ ঠিকানা:</span>
              <p className="text-gray-700 bg-gray-50 p-2 rounded-lg mt-1 whitespace-pre-line">
                {order.address}
              </p>
            </div>
            {order.notes && (
              <div>
                <span className="text-gray-400 block text-[10px]">গ্রাহকের নোট:</span>
                <p className="text-gray-600 italic bg-amber-50/50 p-2 rounded border border-amber-200 mt-1">
                  {order.notes}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Actions (Status Update, Admin Notes, Print Invoice) */}
          <OrderActions
            orderId={order.id}
            orderNo={order.order_no}
            currentStatus={order.status}
            currentAdminNotes={order.admin_notes || ''}
            siteName={siteName}
            order={order}
            items={items}
          />
        </div>
      </div>
    </div>
  );
}
