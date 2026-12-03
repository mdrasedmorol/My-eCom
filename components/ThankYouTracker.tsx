'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/tracking-client';
import type { OrderItem } from '@/lib/types';

interface Props {
  orderNo: string;
  total: number;
  items: OrderItem[];
  phone: string;
  customerName: string;
  district: string;
  eventId?: string;
}

export default function ThankYouTracker({
  orderNo,
  total,
  items,
  phone,
  customerName,
  district,
  eventId,
}: Props) {
  useEffect(() => {
    // Fire client-side Purchase event with identical event_id for deduplication
    trackEvent(
      'Purchase',
      {
        order_id: orderNo,
        value: total,
        currency: 'BDT',
        content_type: 'product',
        content_ids: items.map((i) => String(i.product_id)),
        contents: items.map((i) => ({
          id: String(i.product_id),
          quantity: i.quantity,
          item_price: i.price,
        })),
        phone,
        name: customerName,
        city: district,
      },
      eventId
    );
  }, [orderNo, total, eventId]);

  return null;
}
