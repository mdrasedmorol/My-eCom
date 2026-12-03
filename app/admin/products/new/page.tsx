'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [stock, setStock] = useState('50');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('active');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [inlineOrderForm, setInlineOrderForm] = useState(true);

  // Features list
  const [features, setFeatures] = useState<string[]>(['']);

  // Images list & upload state
  const [images, setImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Variants list: [{ type: 'Color', options: ['Black', 'White'] }]
  const [variants, setVariants] = useState<Array<{ type: string; options: string }>>([]);

  // SEO
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Image Upload Handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setImages((prev) => [...prev, data.data.url]);
      } else {
        alert(data.error || 'Failed to upload image');
      }
    } catch {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddFeature = () => setFeatures([...features, '']);
  const handleFeatureChange = (index: number, val: string) => {
    const next = [...features];
    next[index] = val;
    setFeatures(next);
  };
  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleAddVariant = () => {
    setVariants([...variants, { type: '', options: '' }]);
  };
  const handleVariantChange = (index: number, field: 'type' | 'options', val: string) => {
    const next = [...variants];
    next[index][field] = val;
    setVariants(next);
  };
  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !price) {
      setError('পণ্যের নাম এবং মূল্য আবশ্যক');
      return;
    }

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

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create product');
      }

      router.push('/admin/products');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Error creating product');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            নতুন পণ্য যোগ করুন
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            বিজ্ঞাপনের উপযোগী আকর্ষণীয় ল্যান্ডিং পেজ তৈরি করুন
          </p>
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
        {/* Basic Information */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
            ১. প্রাথমিক তথ্য
          </h2>

          <div>
            <label className="label">পণ্যের নাম *</label>
            <input
              type="text"
              required
              placeholder="যেমন: Wireless Bluetooth Earbuds Pro"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">রেগুলার মূল্য (৳) *</label>
              <input
                type="number"
                required
                placeholder="1950"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">অফার / ডিসকাউন্ট মূল্য (৳)</label>
              <input
                type="number"
                placeholder="1350"
                value={discountedPrice}
                onChange={(e) => setDiscountedPrice(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">স্টক পরিমাণ</label>
              <input
                type="number"
                placeholder="50"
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
                placeholder="যেমন: Electronics, Gadgets"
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

        {/* Media & Images */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
            ২. ছবি ও ভিডিও
          </h2>

          <div>
            <label className="label">পণ্যের ছবি আপলোড</label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={isUploading}
                className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
              />
              {isUploading && <span className="text-xs text-primary-600 font-semibold animate-pulse">আপলোড হচ্ছে...</span>}
            </div>

            {/* Uploaded Images Preview */}
            {images.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {images.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-gray-200 group shadow-sm">
                    <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold opacity-80 hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="label">ইউটিউব ভিডিও লিঙ্ক (ঐচ্ছিক)</label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Variants */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <h2 className="font-bold text-sm text-gray-800">
              ৩. ভেরিয়েন্ট (সাইজ / কালার - ঐচ্ছিক)
            </h2>
            <button
              type="button"
              onClick={handleAddVariant}
              className="text-xs font-bold text-primary-600 hover:text-primary-700"
            >
              + ভেরিয়েন্ট যোগ করুন
            </button>
          </div>

          {variants.map((v, i) => (
            <div key={i} className="flex gap-3 items-center">
              <input
                type="text"
                placeholder="টাইপ (যেমন: Color বা Size)"
                value={v.type}
                onChange={(e) => handleVariantChange(i, 'type', e.target.value)}
                className="input-field w-1/3"
              />
              <input
                type="text"
                placeholder="অপশন কমা দিয়ে আলাদা করুন (যেমন: Black, White, Red)"
                value={v.options}
                onChange={(e) => handleVariantChange(i, 'options', e.target.value)}
                className="input-field flex-1"
              />
              <button
                type="button"
                onClick={() => handleRemoveVariant(i)}
                className="text-red-500 font-bold px-2 py-1 hover:text-red-700"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Features & Description */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <h2 className="font-bold text-sm text-gray-800">
              ৪. বৈশিষ্ট্য ও বিবরণ
            </h2>
            <button
              type="button"
              onClick={handleAddFeature}
              className="text-xs font-bold text-primary-600 hover:text-primary-700"
            >
              + বৈশিষ্ট্য যোগ করুন
            </button>
          </div>

          <div className="space-y-2">
            {features.map((f, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  placeholder="যেমন: অ্যাক্টিভ নয়েজ ক্যান্সেলেশন (ANC)"
                  value={f}
                  onChange={(e) => handleFeatureChange(i, e.target.value)}
                  className="input-field"
                />
                {features.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(i)}
                    className="text-red-500 font-bold px-2"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div>
            <label className="label">বিস্তারিত বিবরণ</label>
            <textarea
              rows={4}
              placeholder="পণ্যের সম্পূর্ণ বর্ণনা লিখুন..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field"
            />
          </div>

          {/* Landing page inline order form toggle */}
          <div className="pt-2 flex items-center gap-3">
            <input
              type="checkbox"
              id="inlineForm"
              checked={inlineOrderForm}
              onChange={(e) => setInlineOrderForm(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
            />
            <label htmlFor="inlineForm" className="text-xs font-bold text-gray-800 cursor-pointer">
              ল্যান্ডিং পেজে সরাসরি ইনলাইন অর্ডার ফর্ম প্রদর্শন করুন (High-converting Landing Page)
            </label>
          </div>
        </div>

        {/* SEO */}
        <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
            ৫. এসইও ও ফেসবুক শেয়ারিং (SEO / Open Graph)
          </h2>
          <div>
            <label className="label">SEO টাইটেল (Title)</label>
            <input
              type="text"
              placeholder="Facebook ad & Google friendly title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label">SEO বিবরণ (Meta Description)</label>
            <textarea
              rows={2}
              placeholder="Google ও Facebook প্রিভিউ ডেসক্রিপশন..."
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Link
            href="/admin/products"
            className="btn-secondary py-3 px-6 text-xs font-bold"
          >
            বাতিল করুন
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary py-3 px-8 text-sm font-bold shadow-lg"
          >
            {loading ? 'সংরক্ষণ করা হচ্ছে...' : 'পণ্য তৈরি সম্পন্ন করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}
