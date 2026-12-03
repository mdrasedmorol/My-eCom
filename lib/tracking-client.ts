'use client';

// Helper to push to window.dataLayer for GTM / GA4
export function pushToDataLayer(event: string, data: Record<string, any> = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ...data,
  });
}

// Helper to trigger Meta Pixel events
export function fireMetaPixel(event: string, data: Record<string, any> = {}, eventId?: string) {
  if (typeof window === 'undefined') return;
  if (typeof (window as any).fbq === 'function') {
    if (eventId) {
      (window as any).fbq('track', event, data, { eventID: eventId });
    } else {
      (window as any).fbq('track', event, data);
    }
  }
}

// Helper to trigger TikTok Pixel events
export function fireTikTokPixel(event: string, data: Record<string, any> = {}, eventId?: string) {
  if (typeof window === 'undefined') return;
  if (typeof (window as any).ttq?.track === 'function') {
    (window as any).ttq.track(event, data, { event_id: eventId });
  }
}

// Helper to read cookie value
export function getCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return match ? decodeURIComponent(match[3]) : '';
}

// Helper to get UTM and click identifiers
export function getTrackingParams(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = sessionStorage.getItem('ecom_tracking_params');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// Send event to server tracking endpoint (/api/tracking/event) for server-side CAPI & sGTM
export async function sendServerTracking(params: {
  eventName: string;
  eventId: string;
  customData?: Record<string, any>;
  orderId?: string;
}) {
  try {
    const trackingParams = getTrackingParams();
    const fbp = getCookie('_fbp');
    const fbc = getCookie('_fbc') || (trackingParams.fbclid ? `fb.1.${Date.now()}.${trackingParams.fbclid}` : '');

    await fetch('/api/tracking/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_name: params.eventName,
        event_id: params.eventId,
        url: window.location.href,
        fbp,
        fbc,
        custom_data: params.customData,
        order_id: params.orderId,
      }),
    });
  } catch {
    // Non-blocking fail-safe
  }
}

// Combined event dispatcher (Browser + Server deduplicated via event_id)
export function trackEvent(
  eventName: 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase',
  customData: Record<string, any> = {},
  eventId?: string
) {
  const id = eventId || crypto.randomUUID();

  // 1. DataLayer
  pushToDataLayer(eventName, { event_id: id, ...customData });

  // 2. Meta Pixel
  fireMetaPixel(eventName, customData, id);

  // 3. TikTok Pixel
  fireTikTokPixel(eventName, customData, id);

  // 4. Server Event (deduplicated)
  sendServerTracking({
    eventName,
    eventId: id,
    customData,
  });

  return id;
}

declare global {
  interface Window {
    dataLayer?: any[];
  }
}
