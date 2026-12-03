import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { db, getSettings } from '@/lib/db';
import type { Product } from '@/lib/types';
import ImageGallery from '@/components/ImageGallery';
import ProductActions from '@/components/ProductActions';

export const dynamic = 'force-dynamic';

interface Props {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = db
    .prepare('SELECT * FROM products WHERE slug = ? AND status = \'active\'')
    .get(params.slug) as unknown as Product | undefined;

  if (!product) return { title: 'Product Not Found' };

  let images: string[] = [];
  try {
    images = JSON.parse(product.images || '[]');
  } catch {}

  const metaTitle = product.seo_title || product.name;
  const metaDesc = product.seo_description || product.description.slice(0, 160);
  const metaImage = product.seo_image || images[0] || '';

  return {
    title: metaTitle,
    description: metaDesc,
    openGraph: {
      title: metaTitle,
      description: metaDesc,
      images: metaImage ? [{ url: metaImage }] : [],
    },
  };
}

export default function ProductDetailPage({ params }: Props) {
  const product = db
    .prepare('SELECT * FROM products WHERE slug = ? AND status = \'active\'')
    .get(params.slug) as unknown as Product | undefined;

  if (!product) {
    notFound();
  }

  let images: string[] = [];
  try {
    images = JSON.parse(product.images || '[]');
  } catch {}

  let features: string[] = [];
  try {
    features = JSON.parse(product.features || '[]');
  } catch {}

  const hasDiscount = product.discounted_price && product.discounted_price < product.price;
  const currentPrice = hasDiscount ? product.discounted_price! : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discounted_price!) / product.price) * 100)
    : 0;

  // Video embed helper
  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/');
    }
    if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'www.youtube.com/embed/');
    }
    return url;
  };

  const embedUrl = getEmbedUrl(product.video_url);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-gray-500 mb-6 flex items-center gap-1.5 flex-wrap">
        <a href="/" className="hover:text-primary-600">হোম</a>
        <span>/</span>
        {product.category && (
          <>
            <a href={`/?category=${encodeURIComponent(product.category)}`} className="hover:text-primary-600">
              {product.category}
            </a>
            <span>/</span>
          </>
        )}
        <span className="text-gray-800 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Grid: Gallery + Sales Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6">
          <ImageGallery images={images} />
        </div>

        {/* Right Column: Buying Information */}
        <div className="lg:col-span-6 flex flex-col justify-start">
          {product.category && (
            <span className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-2">
              {product.category}
            </span>
          )}

          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-snug tracking-tight mb-4">
            {product.name}
          </h1>

          {/* Price Section */}
          <div className="bg-primary-50/50 border border-primary-100 rounded-2xl p-4 mb-6 flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-500 font-medium mb-1">অফার মূল্য:</div>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-black text-primary-700">
                  ৳{currentPrice.toLocaleString()}
                </span>
                {hasDiscount && (
                  <span className="text-sm sm:text-base text-gray-400 line-through">
                    ৳{product.price.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {hasDiscount && (
              <div className="text-right">
                <span className="inline-block bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-sm">
                  {discountPercent}% ছাড়
                </span>
                <span className="block text-[11px] text-gray-500 mt-1">
                  ৳{(product.price - product.discounted_price!).toLocaleString()} সাশ্রয়!
                </span>
              </div>
            )}
          </div>

          {/* Trust Highlights */}
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-200 text-center text-xs text-gray-600 mb-6">
            <div>
              <span className="block text-base mb-1">🚚</span>
              <span className="font-semibold text-gray-800">ক্যাশ অন ডেলিভারি</span>
            </div>
            <div>
              <span className="block text-base mb-1">🛡️</span>
              <span className="font-semibold text-gray-800">পণ্য চেক করে নিন</span>
            </div>
            <div>
              <span className="block text-base mb-1">⚡</span>
              <span className="font-semibold text-gray-800">দ্রুততম ডেলিভারি</span>
            </div>
          </div>

          {/* Interactive Actions (Variants, Add to Cart, Sticky CTA, Inline Form) */}
          <ProductActions product={product} />

          {/* Key Features List */}
          {features.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                মূল বৈশিষ্ট্যসমূহ:
              </h3>
              <ul className="space-y-2">
                {features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Video Preview */}
          {embedUrl && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                ভিডিও রিভিউ / ডেমো:
              </h3>
              <div className="relative aspect-video rounded-xl overflow-hidden shadow-md bg-black">
                <iframe
                  src={embedUrl}
                  title="Product Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                পণ্যের বিবরণ:
              </h3>
              <div className="prose prose-sm text-gray-700 leading-relaxed max-w-none whitespace-pre-line">
                {product.description}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
