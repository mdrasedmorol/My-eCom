'use client';

import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { trackEvent } from '@/lib/tracking-client';
import type { Product } from '@/lib/types';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();

  let images: string[] = [];
  try {
    images = JSON.parse(product.images || '[]');
  } catch {}

  const primaryImage = images[0] || 'https://placehold.co/600x600/f3f4f6/9ca3af?text=No+Image';
  const hasDiscount = product.discounted_price && product.discounted_price < product.price;
  const currentPrice = hasDiscount ? product.discounted_price! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discounted_price!) / product.price) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      discountedPrice: product.discounted_price,
      image: primaryImage,
      variant: '',
    });

    trackEvent('AddToCart', {
      content_name: product.name,
      content_ids: [String(product.id)],
      content_type: 'product',
      value: currentPrice,
      currency: 'BDT',
    });
  };

  return (
    <div className="group card overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full bg-white border border-gray-200">
      <Link href={`/product/${product.slug}`} className="block relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow-sm tracking-wide">
            -{discountPercent}% ছাড়
          </span>
        )}

        {/* Stock Status Badge */}
        {product.stock <= 0 ? (
          <span className="absolute top-2 right-2 bg-gray-800 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md">
            স্টক শেষ
          </span>
        ) : (
          product.category && (
            <span className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-gray-700 text-[10px] font-medium px-2 py-0.5 rounded shadow-sm">
              {product.category}
            </span>
          )
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition text-sm sm:text-base line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Pricing */}
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-lg sm:text-xl font-black text-gray-900">
              ৳{currentPrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-xs sm:text-sm text-gray-400 line-through">
                ৳{product.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/product/${product.slug}`}
            className="w-full text-center py-2 px-2 text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition border border-primary-200"
          >
            বিস্তারিত দেখুন
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-full py-2 px-2 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-lg shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {product.stock <= 0 ? 'স্টক শেষ' : 'কার্টে নিন'}
          </button>
        </div>
      </div>
    </div>
  );
}
