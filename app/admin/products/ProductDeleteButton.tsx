'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProductDeleteButton({ productId }: { productId: number }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm('আপনি কি নিশ্চিত যে এই পণ্যটি মুছে ফেলতে চান?')) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.refresh();
      } else {
        alert('পণ্য মুছে ফেলা সম্ভব হয়নি');
      }
    } catch {
      alert('Error deleting product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-bold text-xs transition disabled:opacity-50"
    >
      {loading ? '...' : 'মুছুন'}
    </button>
  );
}
