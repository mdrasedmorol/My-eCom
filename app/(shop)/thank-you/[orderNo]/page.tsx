import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db, getSettings } from '@/lib/db';
import type { Order, OrderItem } from '@/lib/types';
import ThankYouTracker from '@/components/ThankYouTracker';

export const dynamic = 'force-dynamic';

interface Props {
  params: {
    orderNo: string;
  };
}

export default function ThankYouPage({ params }: Props) {
  const order = db
    .prepare('SELECT * FROM orders WHERE order_no = ?')
    .get(params.orderNo) as unknown as Order | undefined;

  if (!order) {
    notFound();
  }

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ?')
    .all(order.id) as unknown as OrderItem[];

  const settings = getSettings();
  const phone = settings.phone || '01700000000';
  const whatsapp = settings.whatsapp || phone;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* Client-side deduplicated Purchase Tracker */}
      <ThankYouTracker
        orderNo={order.order_no}
        total={order.total}
        items={items}
        phone={order.phone}
        customerName={order.customer_name}
        district={order.district}
        eventId={order.event_id}
      />

      <div className="card p-6 sm:p-10 bg-white border border-gray-200 shadow-xl text-center">
        {/* Success Icon */}
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-5 shadow-inner">
          ✓
        </div>

        <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          অর্ডার সফলভাবে গ্রহণ করা হয়েছে
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mt-3 mb-2">
          ধন্যবাদ, {order.customer_name}!
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto mb-6 leading-relaxed">
          আপনার অর্ডারটি গ্রহণ করা হয়েছে। দ্রুততম সময়ে আপনার ঠিকানায় পণ্য পৌঁছে দেওয়া হবে।
        </p>

        {/* Prominent Order No Card */}
        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-4 sm:p-5 max-w-sm mx-auto mb-8">
          <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">
            অর্ডার নম্বর
          </span>
          <span className="text-xl sm:text-2xl font-black text-primary-600 tracking-wide font-mono">
            {order.order_no}
          </span>
        </div>

        {/* Order Details Breakdown */}
        <div className="text-left bg-gray-50/70 rounded-2xl p-5 sm:p-6 mb-8 border border-gray-200">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">
            অর্ডারের বিবরণ
          </h3>

          <div className="space-y-3 mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-gray-800">{item.product_name}</span>
                  {item.variant && <span className="text-gray-400 block">{item.variant}</span>}
                  <span className="text-gray-500">× {item.quantity}</span>
                </div>
                <span className="font-bold text-gray-900">৳{item.total.toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 pt-3 space-y-1.5 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>সাবটোটাল:</span>
              <span className="font-bold">৳{order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>ডেলিভারি চার্জ:</span>
              <span className="font-bold">৳{order.delivery_charge.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-gray-900 pt-2 border-t border-gray-200">
              <span>সর্বমোট প্রদেয়:</span>
              <span className="text-primary-600">৳{order.total.toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 text-xs text-gray-600 space-y-1">
            <div><span className="font-semibold text-gray-700">নাম:</span> {order.customer_name}</div>
            <div><span className="font-semibold text-gray-700">মোবাইল:</span> {order.phone}</div>
            <div><span className="font-semibold text-gray-700">ঠিকানা:</span> {order.address}, {order.district}</div>
            <div><span className="font-semibold text-gray-700">পেমেন্ট:</span> ক্যাশ অন ডেলিভারি (COD)</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/" className="btn-primary w-full sm:w-auto py-3 px-8 text-xs font-bold shadow-md">
            আরও শপিং করুন
          </Link>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello, I just placed order #${order.order_no}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full sm:w-auto py-3 px-6 text-xs font-bold text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            >
              হোয়াটসঅ্যাপে আপডেট পান
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
