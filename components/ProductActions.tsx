'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { trackEvent } from '@/lib/tracking-client';
import type { Product } from '@/lib/types';
import { BD_DISTRICTS } from '@/lib/utils';

export default function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart } = useCart();

  let images: string[] = [];
  try {
    images = JSON.parse(product.images || '[]');
  } catch {}
  const primaryImage = images[0] || '';

  let variantsList: Array<{ type: string; options: string[] }> = [];
  try {
    variantsList = JSON.parse(product.variants || '[]');
  } catch {}

  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  // Inline checkout state (for landing-page style conversion)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    address: '',
    district: 'Dhaka',
    area: '',
    notes: '',
    website: '', // honeypot
  });

  // Track ViewContent on mount
  useEffect(() => {
    trackEvent('ViewContent', {
      content_name: product.name,
      content_ids: [String(product.id)],
      content_type: 'product',
      value: product.discounted_price ?? product.price,
      currency: 'BDT',
    });
  }, [product]);

  // Set default variants if available
  useEffect(() => {
    if (variantsList.length > 0) {
      const initial: Record<string, string> = {};
      variantsList.forEach((v) => {
        if (v.options && v.options.length > 0) {
          initial[v.type] = v.options[0];
        }
      });
      setSelectedVariants(initial);
    }
  }, [product.variants]);

  const variantString = Object.entries(selectedVariants)
    .map(([k, v]) => `${k}: ${v}`)
    .join(', ');

  const currentPrice = product.discounted_price ?? product.price;

  const handleAddToCart = () => {
    addToCart(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        discountedPrice: product.discounted_price,
        image: primaryImage,
        variant: variantString,
      },
      quantity
    );

    trackEvent('AddToCart', {
      content_name: product.name,
      content_ids: [String(product.id)],
      content_type: 'product',
      value: currentPrice * quantity,
      currency: 'BDT',
    });

    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 2000);
  };

  const handleOrderNow = () => {
    handleAddToCart();
    trackEvent('InitiateCheckout', {
      content_name: product.name,
      content_ids: [String(product.id)],
      value: currentPrice * quantity,
      currency: 'BDT',
    });
    router.push('/checkout');
  };

  // Direct Inline Checkout Handler
  const handleInlineCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!formData.customer_name.trim()) {
      setCheckoutError('আপনার নাম লিখুন');
      return;
    }
    const cleanPhone = formData.phone.replace(/[\s\-()]/g, '');
    if (!/^(\+?880)?01[3-9]\d{8}$/.test(cleanPhone)) {
      setCheckoutError('সঠিক ১১ ডিজিটের মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)');
      return;
    }
    if (!formData.address.trim()) {
      setCheckoutError('আপনার সম্পূর্ণ ঠিকানা লিখুন');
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
        items: [
          {
            productId: product.id,
            variant: variantString,
            quantity,
          },
        ],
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
        throw new Error(json.error || 'অর্ডার করতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
      }

      router.push(`/thank-you/${json.data.orderNo}`);
    } catch (err: any) {
      setCheckoutError(err.message || 'Error placing order');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Variant Selector */}
      {variantsList.length > 0 && (
        <div className="space-y-4 pt-2">
          {variantsList.map((variant) => (
            <div key={variant.type}>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                {variant.type}: <span className="text-primary-600 font-semibold">{selectedVariants[variant.type]}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((option) => {
                  const isSelected = selectedVariants[variant.type] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setSelectedVariants((prev) => ({
                          ...prev,
                          [variant.type]: option,
                        }))
                      }
                      className={`px-4 py-2 text-xs font-bold rounded-lg border transition ${
                        isSelected
                          ? 'border-primary-600 bg-primary-50 text-primary-700 ring-2 ring-primary-500/20 shadow-sm'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">পরিমাণ:</span>
        <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 font-bold"
          >
            -
          </button>
          <span className="px-4 py-1.5 text-sm font-bold text-gray-800 select-none">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 font-bold"
          >
            +
          </button>
        </div>
      </div>

      {/* Desktop Main Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          className="btn-secondary w-full py-3.5 text-sm font-bold border-2 border-primary-600 text-primary-700 hover:bg-primary-50 shadow-sm"
        >
          {addedAnimation ? '✓ কার্টে যোগ হয়েছে!' : 'কার্টে যোগ করুন'}
        </button>

        <button
          type="button"
          onClick={handleOrderNow}
          disabled={product.stock <= 0}
          className="btn-primary w-full py-3.5 text-sm font-bold bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white shadow-md animate-pulse"
        >
          সরাসরি অর্ডার করুন (COD)
        </button>
      </div>

      {/* Inline Order Form (High-converting Landing Page Section) */}
      {Boolean(product.inline_order_form) && (
        <div id="inline-order" className="mt-8 pt-8 border-t-2 border-primary-100">
          <div className="bg-gradient-to-b from-primary-50/60 to-white p-5 sm:p-6 rounded-2xl border-2 border-primary-500 shadow-md">
            <div className="text-center mb-5">
              <span className="inline-block bg-accent-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2 shadow">
                ⚡ দ্রুত ডেলিভারি পেতে
              </span>
              <h3 className="text-lg sm:text-xl font-black text-gray-900">
                অর্ডার করতে নিচের ফর্মটি পূরণ করুন
              </h3>
              <p className="text-xs text-gray-600 mt-1">
                কোনো অগ্রিম পেমেন্ট লাগবে না। পণ্য হাতে পেয়ে মূল্য পরিশোধ করবেন।
              </p>
            </div>

            {checkoutError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
                ⚠️ {checkoutError}
              </div>
            )}

            <form onSubmit={handleInlineCheckout} className="space-y-4">
              {/* Honeypot */}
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
                <label className="label text-xs">আপনার নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মোঃ করিম"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  className="input-field py-2"
                />
              </div>

              <div>
                <label className="label text-xs">মোবাইল নাম্বার *</label>
                <input
                  type="tel"
                  required
                  placeholder="যেমন: 017XXXXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs">জেলা *</label>
                  <select
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="input-field py-2"
                  >
                    {BD_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label text-xs">থানা / উপজেলা (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    placeholder="যেমন: ধানমন্ডি / মিরপুর"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="input-field py-2"
                  />
                </div>
              </div>

              <div>
                <label className="label text-xs">সম্পূর্ণ ঠিকানা (বাসা/রোড/এলাকা) *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="বাসা নং, রোড নং, এলাকা বিস্তারিত লিখুন..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="input-field py-2"
                />
              </div>

              {/* Price Calculation in Form */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1.5">
                <div className="flex justify-between text-gray-600">
                  <span>পণ্য ({quantity} টি):</span>
                  <span className="font-bold">৳{(currentPrice * quantity).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>ডেলিভারি চার্জ:</span>
                  <span className="font-bold">
                    {formData.district.toLowerCase() === 'dhaka' ? '৳60 (ঢাকার ভেতরে)' : '৳120 (ঢাকার বাইরে)'}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black text-gray-900 pt-1.5 border-t border-gray-200">
                  <span>সর্বমোট:</span>
                  <span className="text-primary-600">
                    ৳{((currentPrice * quantity) + (formData.district.toLowerCase() === 'dhaka' ? 60 : 120)).toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || product.stock <= 0}
                className="btn-primary w-full py-3.5 text-base font-black bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg transition"
              >
                {isSubmitting ? 'অর্ডার প্রসেস হচ্ছে...' : 'অর্ডার কনফার্ম করুন (ক্যাশ অন ডেলিভারি)'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar for Mobile Screen Conversion */}
      <div className="fixed bottom-0 left-0 right-0 z-30 sm:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 p-3 shadow-2xl flex items-center gap-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
          className="flex-1 py-3 px-2 text-xs font-bold border border-primary-600 text-primary-700 bg-primary-50 rounded-lg active:scale-95 transition"
        >
          {addedAnimation ? '✓ যোগ হয়েছে' : 'কার্টে নিন'}
        </button>
        <button
          type="button"
          onClick={handleOrderNow}
          disabled={product.stock <= 0}
          className="flex-1 py-3 px-2 text-xs font-black bg-accent-500 text-white rounded-lg shadow-md active:scale-95 transition"
        >
          অর্ডার করুন
        </button>
      </div>
    </div>
  );
}
