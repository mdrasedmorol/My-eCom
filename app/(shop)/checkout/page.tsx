'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { BD_DISTRICTS, isInsideDhaka } from '@/lib/utils';
import { trackEvent } from '@/lib/tracking-client';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartTotal, clearCart } = useCart();

  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    address: '',
    district: 'Dhaka',
    area: '',
    notes: '',
    website: '', // Honeypot
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Delivery charge calculation
  const deliveryCharge = isInsideDhaka(formData.district) ? 60 : 120;
  const grandTotal = cartTotal + deliveryCharge;

  // Track InitiateCheckout on mount
  useEffect(() => {
    if (cart.length > 0) {
      trackEvent('InitiateCheckout', {
        value: grandTotal,
        currency: 'BDT',
        num_items: cart.length,
      });
    }
  }, [cart.length]);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-black text-gray-800 mb-2">কার্ট খালি রয়েছে</h2>
        <p className="text-xs text-gray-500 mb-6">
          অর্ডার সম্পন্ন করতে প্রথমে কার্টে কোনো পণ্য যোগ করুন।
        </p>
        <Link href="/" className="btn-primary py-2.5 px-6 text-xs font-bold">
          হোমপেজে যান
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Validation
    if (!formData.customer_name.trim()) {
      setErrorMessage('আপনার নাম লিখুন');
      return;
    }
    const cleanPhone = formData.phone.replace(/[\s\-()]/g, '');
    if (!/^(\+?880)?01[3-9]\d{8}$/.test(cleanPhone)) {
      setErrorMessage('সঠিক ১১ ডিজিটের মোবাইল নাম্বার লিখুন (যেমন: 017XXXXXXXX)');
      return;
    }
    if (!formData.address.trim()) {
      setErrorMessage('আপনার সম্পূর্ণ ঠিকানা লিখুন');
      return;
    }

    setIsSubmitting(true);
    try {
      const event_id = crypto.randomUUID();
      const rawTracking = sessionStorage.getItem('ecom_tracking_params');
      const trackingParams = rawTracking ? JSON.parse(rawTracking) : {};

      const payload = {
        customer_name: formData.customer_name.trim(),
        phone: cleanPhone,
        address: formData.address.trim(),
        district: formData.district,
        area: formData.area.trim(),
        notes: formData.notes.trim(),
        honeypot: formData.website,
        items: cart.map((item) => ({
          productId: item.productId,
          variant: item.variant || '',
          quantity: item.quantity,
        })),
        event_id,
        ...trackingParams,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'অর্ডার সম্পন্ন করতে সমস্যা হয়েছে, পুনরায় চেষ্টা করুন।');
      }

      // Order success! Clear cart and redirect to thank-you
      clearCart();
      router.push(`/thank-you/${json.data.orderNo}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error creating order');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full uppercase">
          🛡️ ক্যাশ অন ডেলিভারি
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-2">
          অর্ডার সম্পন্ন করুন
        </h1>
        <p className="text-xs sm:text-sm text-gray-600 mt-1">
          পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন। কোনো অগ্রিম পেমেন্ট নেই!
        </p>
      </div>

      {errorMessage && (
        <div className="max-w-xl mx-auto mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
          ⚠️ {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Delivery Form */}
        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-8 bg-white border border-gray-200 shadow-sm space-y-5">
            <h2 className="text-base font-black text-gray-900 border-b border-gray-100 pb-3">
              ডেলিভারি তথ্য
            </h2>

            {/* Spam Honeypot */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            <div>
              <label className="label">আপনার নাম *</label>
              <input
                type="text"
                required
                placeholder="যেমন: মোঃ সাকিব হোসেন"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="label">মোবাইল নাম্বার *</label>
              <input
                type="tel"
                required
                placeholder="যেমন: 01712345678"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">জেলা *</label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="input-field"
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">থানা / উপজেলা (ঐচ্ছিক)</label>
                <input
                  type="text"
                  placeholder="যেমন: মিরপুর / উত্তরা"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label">সম্পূর্ণ ডেলিভারি ঠিকানা *</label>
              <textarea
                rows={3}
                required
                placeholder="বাসা নং, রোড নং, এলাকা এবং কোনো ল্যান্ডমার্ক থাকলে লিখুন..."
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="label">বিশেষ নির্দেশনা (ঐচ্ছিক)</label>
              <input
                type="text"
                placeholder="ডেলিভারিম্যানের জন্য কোনো মেসেজ..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Review & Confirmation */}
        <div className="lg:col-span-5">
          <div className="card p-6 bg-white border border-gray-200 shadow-md sticky top-28 space-y-4">
            <h2 className="text-base font-black text-gray-900 border-b border-gray-100 pb-3">
              অর্ডার তালিকা ({cart.length})
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => {
                const unitPrice = item.discountedPrice ?? item.price;
                return (
                  <div
                    key={`${item.productId}-${item.variant}`}
                    className="flex items-center justify-between text-xs py-2 border-b border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image || 'https://placehold.co/80x80/f3f4f6/9ca3af?text=item'}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-cover bg-gray-100 border border-gray-200"
                      />
                      <div>
                        <div className="font-bold text-gray-800 line-clamp-1">{item.name}</div>
                        {item.variant && <div className="text-gray-400">{item.variant}</div>}
                        <div className="text-gray-500">পরিমাণ: {item.quantity}</div>
                      </div>
                    </div>
                    <span className="font-bold text-gray-900 shrink-0">
                      ৳{(unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <div className="flex justify-between">
                <span>পণ্যের মোট:</span>
                <span className="font-bold text-gray-800">৳{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ ({formData.district}):</span>
                <span className="font-bold text-gray-800">৳{deliveryCharge}</span>
              </div>
              <div className="flex justify-between">
                <span>পেমেন্ট পদ্ধতি:</span>
                <span className="font-bold text-emerald-600">ক্যাশ অন ডেলিভারি (COD)</span>
              </div>
            </div>

            <div className="border-t-2 border-gray-200 pt-3 flex justify-between items-baseline">
              <span className="text-base font-bold text-gray-900">সর্বমোট প্রদেয়:</span>
              <span className="text-2xl font-black text-primary-600">
                ৳{grandTotal.toLocaleString()}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-4 text-base font-black bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg transition"
            >
              {isSubmitting ? 'অর্ডার জমা হচ্ছে...' : 'অর্ডার কনফার্ম করুন'}
            </button>

            <p className="text-[11px] text-gray-400 text-center">
              অর্ডারের পর আমাদের প্রতিনিধি আপনাকে কল করে নিশ্চিত করবে।
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
