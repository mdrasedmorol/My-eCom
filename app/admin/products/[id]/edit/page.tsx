'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Props {
  params: { id: string };
}

export default function EditProductPage({ params }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [price, setPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('active');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [inlineOrderForm, setInlineOrderForm] = useState(true);

  // Features list
  const [features, setFeatures] = useState<string[]>(['']);

  // Images list
  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Variants list
  const [variants, setVariants] = useState<Array<{ type: string; options: string }>>([]);

  // SEO
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        const json = await res.json();
        if (res.ok && json.success) {
          const p = json.data;
          setName(p.name || '');
          setSlug(p.slug || '');
          setPrice(String(p.price || ''));
          setDiscountedPrice(p.discounted_price ? String(p.discounted_price) : '');
          setStock(String(p.stock ?? 0));
          setCategory(p.category || '');
          setStatus(p.status || 'active');
          setDescription(p.description || '');
          setVideoUrl(p.video_url || '');
          setInlineOrderForm(Boolean(p.inline_order_form));
          setSeoTitle(p.seo_title || '');
          setSeoDescription(p.seo_description || '');

          try {
            setFeatures(JSON.parse(p.features || '[]'));
          } catch {}
          try {
            setImages(JSON.parse(p.images || '[]'));
          } catch {}
          try {
            const parsedVariants = JSON.parse(p.variants || '[]');
            setVariants(
              parsedVariants.map((v: any) => ({
                type: v.type,
                options: Array.isArray(v.options) ? v.options.join(', ') : '',
              }))
            );
          } catch {}
        }
      } catch {
        setError('পণ্য লোড করতে সমস্যা হয়েছে');
      } finally {
        setFetching(false);
      }
    }
    loadProduct();
  }, [params.id]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.success) {
        setImages((prev) => [...prev, data.data.url]);
      }
    } catch {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    setLoading(true);
    try {
      const cleanFeatures = features.filter((f) => f.trim().length > 0);
      const cleanVariants = variants
        .filter((v) => v.type.trim() && v.options.trim())
        .map((v) => ({
          type: v.type.trim(),
          options: v.options.split(',').map((o) => o.trim()).filter(Boolean),
        }));

      const payload = {
        name: name.trim(),
        slug: slug.trim(),
        price: parseFloat(price),
        discounted_price: discountedPrice ? parseFloat(discountedPrice) : null,
        stock: parseInt(stock, 10) || 0,
        category: category.trim(),
        status,
        description,
        features: cleanFeatures,
        images,
        variants: cleanVariants,
        video_url: videoUrl.trim(),
        seo_title: seoTitle.trim(),
        seo_description: seoDescription.trim(),
        seo_image: images[0] || '',
        inline_order_form: inlineOrderForm ? 1 : 0,
      };

      const res = await fetch(`/api/products/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update product');
      }

      router.push('/admin/products');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error updating product');
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="p-8 text-center text-xs text-gray-500">পণ্য তথ্য লোড হচ্ছে...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            পণ্য সম্পাদনা (Edit Product)
          </h1>
          <p className="text-xs text-gray-500 mt-1">পণ্য কোড #{params.id}</p>
        </div>
        <Link
          href="/admin/products"
          className="text-xs font-bold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 py-2 px-3 rounded-lg"
        >
          ← পণ্য তালিকায় ফিরে যান
        </Link>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
            ১. প্রাথমিক তথ্য
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">পণ্যের নাম *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">স্লাগ (URL Slug) *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="input-field font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">রেগুলার মূল্য (৳) *</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">অফার মূল্য (৳)</label>
              <input
                type="number"
                value={discountedPrice}
                onChange={(e) => setDiscountedPrice(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">স্টক পরিমাণ</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">ক্যাটাগরি</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">স্ট্যাটাস</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="input-field"
              >
                <option value="active">সক্রিয় (Active)</option>
                <option value="inactive">নিষ্ক্রিয় (Inactive)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
            ২. ছবি ও ভিডিও
          </h2>
          <div>
            <label className="label">ছবি আপলোড</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={isUploading}
              className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 cursor-pointer"
            />
            {images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {images.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group">
                    <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="label">ভিডিও লিঙ্ক</label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Features & Description */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
            ৩. বৈশিষ্ট্য ও বিবরণ
          </h2>
          <div>
            <label className="label">বিস্তারিত বিবরণ</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="pt-2 flex items-center gap-3">
            <input
              type="checkbox"
              id="inlineFormEdit"
              checked={inlineOrderForm}
              onChange={(e) => setInlineOrderForm(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded border-gray-300"
            />
            <label htmlFor="inlineFormEdit" className="text-xs font-bold text-gray-800 cursor-pointer">
              ইনলাইন অর্ডার ফর্ম প্রদর্শন করুন (Landing Page Order Form)
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4">
          <Link href="/admin/products" className="btn-secondary py-3 px-6 text-xs font-bold">
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary py-3 px-8 text-sm font-bold shadow-lg"
          >
            {loading ? 'আপডেট হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}
