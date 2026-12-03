'use client';

import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { trackEvent } from '@/lib/tracking-client';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  const handleCheckoutClick = () => {
    trackEvent('InitiateCheckout', {
      value: cartTotal,
      currency: 'BDT',
      num_items: cart.length,
    });
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center text-4xl mx-auto mb-4 text-gray-400">
          🛒
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">আপনার কার্ট খালি</h2>
        <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto">
          আপনার কার্টে কোনো পণ্য যোগ করা হয়নি। শপ থেকে আপনার পছন্দের পণ্য যোগ করুন।
        </p>
        <Link href="/" className="btn-primary py-3 px-8 text-sm font-bold shadow-md">
          শপিং শুরু করুন
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between pb-6 border-b border-gray-200 mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
          শপিং কার্ট ({cart.length})
        </h1>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:text-red-700 font-semibold"
        >
          কার্ট খালি করুন
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => {
            const unitPrice = item.discountedPrice ?? item.price;
            const itemTotal = unitPrice * item.quantity;

            return (
              <div
                key={`${item.productId}-${item.variant}`}
                className="card p-4 sm:p-5 flex gap-4 items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                    <img
                      src={item.image || 'https://placehold.co/200x200/f3f4f6/9ca3af?text=Product'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-bold text-gray-900 hover:text-primary-600 transition text-sm sm:text-base line-clamp-1"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <span className="text-xs text-gray-500 block mt-0.5">
                        ভেরিয়েন্ট: {item.variant}
                      </span>
                    )}
                    <div className="text-xs font-semibold text-gray-700 mt-1">
                      একক মূল্য: ৳{unitPrice.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3 sm:gap-6 shrink-0">
                  {/* Quantity Controller */}
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1, item.variant)
                      }
                      className="px-2.5 py-1 text-gray-600 hover:bg-gray-100 font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-bold text-gray-800 select-none">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1, item.variant)
                      }
                      className="px-2.5 py-1 text-gray-600 hover:bg-gray-100 font-bold text-xs"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-black text-gray-900">
                      ৳{itemTotal.toLocaleString()}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId, item.variant)}
                      className="text-[11px] text-red-500 hover:text-red-700 font-medium"
                    >
                      মুছে ফেলুন
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Proceed Button */}
        <div className="lg:col-span-4">
          <div className="card p-6 sticky top-28 bg-white border border-gray-200 shadow-md space-y-4">
            <h3 className="text-base font-black text-gray-900 border-b border-gray-200 pb-3">
              অর্ডারের সারসংক্ষেপ
            </h3>

            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>পণ্যের মোট মূল্য:</span>
                <span className="font-bold text-gray-800">৳{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-medium text-emerald-600">চেকআউটে নির্ধারিত হবে</span>
              </div>
              <p className="text-[11px] text-gray-400 pt-1">
                (ঢাকার ভেতর ৳৬০ / ঢাকার বাইরে ৳১২০)
              </p>
            </div>

            <div className="border-t border-gray-200 pt-4 flex justify-between items-baseline">
              <span className="text-sm font-bold text-gray-900">সাবটোটাল:</span>
              <span className="text-xl font-black text-primary-600">
                ৳{cartTotal.toLocaleString()}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={handleCheckoutClick}
              className="btn-primary w-full py-3.5 text-sm font-black bg-accent-500 hover:bg-accent-600 text-white rounded-xl shadow-lg transition text-center"
            >
              চেকআউটে এগিয়ে যান →
            </Link>

            <Link
              href="/"
              className="block text-center text-xs font-semibold text-gray-600 hover:text-gray-900 pt-2"
            >
              ← আরও পণ্য দেখুন
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
