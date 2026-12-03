'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { OrderStatus, Order, OrderItem } from '@/lib/types';

interface Props {
  orderId: number;
  orderNo: string;
  currentStatus: OrderStatus;
  currentAdminNotes: string;
  siteName: string;
  order: Order;
  items: OrderItem[];
}

export default function OrderActions({
  orderId,
  orderNo,
  currentStatus,
  currentAdminNotes,
  siteName,
  order,
  items,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [adminNotes, setAdminNotes] = useState(currentAdminNotes);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleUpdate = async () => {
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, admin_notes: adminNotes }),
      });

      if (res.ok) {
        setMsg('✓ আপডেট সফল হয়েছে');
        router.refresh();
      } else {
        setMsg('⚠️ আপডেট ব্যর্থ হয়েছে');
      }
    } catch {
      setMsg('⚠️ এরর ঘটেছে');
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const handlePrintInvoice = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${orderNo}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; color: #333; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 20px; }
          .title { font-size: 24px; font-weight: bold; color: #2563eb; }
          .meta { font-size: 12px; color: #666; margin-top: 5px; }
          .section { margin-top: 30px; }
          .section-title { font-size: 14px; font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
          th { background: #f3f4f6; text-align: left; padding: 10px; border-bottom: 1px solid #ddd; }
          td { padding: 10px; border-bottom: 1px solid #eee; }
          .totals { margin-top: 20px; float: right; width: 250px; font-size: 13px; }
          .totals div { display: flex; justify-content: space-between; margin-bottom: 5px; }
          .totals .grand { font-size: 16px; font-weight: bold; color: #2563eb; border-top: 1px solid #ddd; padding-top: 5px; }
          .footer { margin-top: 100px; text-align: center; font-size: 11px; color: #999; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">${siteName}</div>
            <div class="meta">Invoice for Order #${orderNo}</div>
            <div class="meta">Date: ${new Date(order.created_at).toLocaleDateString()}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 18px; font-weight: bold; color: #16a34a;">CASH ON DELIVERY</div>
            <div class="meta">Payment Status: Pending at Delivery</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">CUSTOMER & DELIVERY ADDRESS</div>
          <div><strong>Name:</strong> ${order.customer_name}</div>
          <div><strong>Phone:</strong> ${order.phone}</div>
          <div><strong>District:</strong> ${order.district} ${order.area ? `(${order.area})` : ''}</div>
          <div><strong>Address:</strong> ${order.address}</div>
          ${order.notes ? `<div><strong>Notes:</strong> ${order.notes}</div>` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Variant</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (item) => `
              <tr>
                <td><strong>${item.product_name}</strong></td>
                <td>${item.variant || '—'}</td>
                <td>${item.quantity}</td>
                <td>৳${item.price.toLocaleString()}</td>
                <td style="text-align: right;">৳${item.total.toLocaleString()}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="totals">
          <div><span>Subtotal:</span><span>৳${order.subtotal.toLocaleString()}</span></div>
          <div><span>Delivery:</span><span>৳${order.delivery_charge.toLocaleString()}</span></div>
          <div class="grand"><span>Grand Total:</span><span>৳${order.total.toLocaleString()}</span></div>
        </div>

        <div style="clear: both;"></div>

        <div class="footer">
          Thank you for your business! Please check items before paying the delivery agent.
        </div>

        <script>
          window.print();
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(invoiceHtml);
    printWindow.document.close();
  };

  return (
    <div className="card p-6 bg-white border border-gray-200 shadow-sm space-y-4 text-xs">
      <h2 className="font-bold text-sm text-gray-800 border-b border-gray-100 pb-2">
        অ্যাকশন ও স্ট্যাটাস
      </h2>

      {msg && (
        <div className="p-2.5 bg-emerald-50 text-emerald-700 font-bold rounded-lg border border-emerald-200">
          {msg}
        </div>
      )}

      <div>
        <label className="label">অর্ডার স্ট্যাটাস</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className="input-field py-2"
        >
          <option value="new">নতুন (New)</option>
          <option value="confirmed">কনফার্মড (Confirmed)</option>
          <option value="shipped">শিপড (Shipped)</option>
          <option value="delivered">ডেলিভারড (Delivered)</option>
          <option value="cancelled">ক্যান্সেলড (Cancelled)</option>
          <option value="returned">রিটার্নড (Returned)</option>
        </select>
      </div>

      <div>
        <label className="label">অ্যাডমিন নোট (অভ্যন্তরীণ নোট)</label>
        <textarea
          rows={3}
          placeholder="যেমন: কাস্টমারকে কল করা হয়েছে, কাল সকালে ডেলিভারি..."
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          className="input-field py-2"
        />
      </div>

      <button
        onClick={handleUpdate}
        disabled={saving}
        className="btn-primary w-full py-2.5 text-xs font-bold shadow-md"
      >
        {saving ? 'সংরক্ষণ হচ্ছে...' : 'আপডেট সংরক্ষণ করুন'}
      </button>

      <div className="pt-2 border-t border-gray-100">
        <button
          onClick={handlePrintInvoice}
          className="btn-secondary w-full py-2.5 text-xs font-bold flex items-center justify-center gap-2"
        >
          <span>🖨️ ইনভয়েস প্রিন্ট করুন</span>
        </button>
      </div>
    </div>
  );
}
