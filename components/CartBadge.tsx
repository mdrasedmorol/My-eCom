'use client';

import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

export default function CartBadge() {
  const { cartCount, cartTotal } = useCart();

  return (
    <Link
      href="/cart"
      className="relative flex items-center gap-2 p-2 sm:px-3 sm:py-2 text-gray-700 hover:text-primary-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition border border-gray-200"
      aria-label="View Shopping Cart"
    >
      <div className="relative">
        <svg
          className="w-6 h-6 text-gray-700"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
        {cartCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse shadow">
            {cartCount > 99 ? '99+' : cartCount}
          </span>
        )}
      </div>
      <div className="hidden sm:flex flex-col text-left text-xs leading-tight">
        <span className="text-gray-400">Cart</span>
        <span className="font-bold text-gray-900">৳{cartTotal.toLocaleString()}</span>
      </div>
    </Link>
  );
}
