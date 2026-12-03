import { hashSHA256 } from './utils';
import db, { getSettings } from './db';
import type { TrackingEventData } from './types';

// ─── Meta Conversions API ───

export async function sendMetaCAPI(
  event: TrackingEventData,
  orderId?: number
): Promise<boolean> {
  const settings = getSettings();
  const pixelId = settings.meta_pixel_id;
  const accessToken = settings.meta_access_token;
  if (!pixelId || !accessToken) return false;

  const payload: Record<string, unknown> = {
    data: [event],
    access_token: accessToken,
  };
  if (settings.meta_test_event_code) {
    payload.test_event_code = settings.meta_test_event_code;
  }

  const url = `https://graph.facebook.com/v18.0/${pixelId}/events`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await res.text();
    logTracking(event.event_name, event.event_id, orderId ?? null, 'meta_capi',
      res.ok ? 'success' : 'failed', JSON.stringify(payload), body);
    return res.ok;
  } catch (err) {
    logTracking(event.event_name, event.event_id, orderId ?? null, 'meta_capi',
      'error', JSON.stringify(payload), String(err));
    return false;
  }
}

// ─── Server-side GTM ───

export async function sendSGTM(
  event: TrackingEventData,
  orderId?: number
): Promise<boolean> {
  const settings = getSettings();
  const endpoint = settings.sgtm_endpoint;
  if (!endpoint) return false;

  const sgtmPayload = {
    client_id: event.user_data.fbp || 'unknown',
    events: [
      {
        name: event.event_name.toLowerCase(),
        params: {
          event_id: event.event_id,
          ...event.custom_data,
          ip_override: event.user_data.client_ip_address,
          user_agent: event.user_data.client_user_agent,
        },
      },
    ],
  };

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sgtmPayload),
    });
    const body = await res.text();
    logTracking(event.event_name, event.event_id, orderId ?? null, 'sgtm',
      res.ok ? 'success' : 'failed', JSON.stringify(sgtmPayload), body);
    return res.ok;
  } catch (err) {
    logTracking(event.event_name, event.event_id, orderId ?? null, 'sgtm',
      'error', JSON.stringify(sgtmPayload), String(err));
    return false;
  }
}

function logTracking(
  eventName: string, eventId: string, orderId: number | null,
  platform: string, status: string, reqBody: string, response: string
): void {
  db.prepare(`
    INSERT INTO tracking_logs
      (event_name, event_id, order_id, platform, status, request_body, response, attempts)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `).run(eventName, eventId, orderId, platform, status, reqBody, response);
}

// ─── Send with retry (up to 3 attempts) ───

export async function sendServerEvent(
  event: TrackingEventData,
  orderId?: number
): Promise<void> {
  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const results = await Promise.allSettled([
        sendMetaCAPI(event, orderId),
        sendSGTM(event, orderId),
      ]);
      const anyOk = results.some(
        (r) => r.status === 'fulfilled' && r.value
      );
      if (anyOk || attempt === maxRetries) return;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    } catch {
      if (attempt === maxRetries) return;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

// ─── Build a tracking event payload ───

export function buildTrackingEvent(params: {
  eventName: string;
  eventId: string;
  url?: string;
  ip?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
  phone?: string;
  name?: string;
  city?: string;
  value?: number;
  currency?: string;
  contentName?: string;
  contentIds?: string[];
  orderId?: string;
}): TrackingEventData {
  return {
    event_name: params.eventName,
    event_id: params.eventId,
    event_time: Math.floor(Date.now() / 1000),
    user_data: {
      client_ip_address: params.ip,
      client_user_agent: params.userAgent,
      fbp: params.fbp || undefined,
      fbc: params.fbc || undefined,
      ph: params.phone ? hashSHA256(params.phone) : undefined,
      fn: params.name ? hashSHA256(params.name.split(' ')[0]) : undefined,
      ct: params.city ? hashSHA256(params.city) : undefined,
    },
    custom_data: {
      currency: params.currency || 'BDT',
      value: params.value,
      content_name: params.contentName,
      content_ids: params.contentIds,
      content_type: 'product',
      order_id: params.orderId,
    },
    event_source_url: params.url,
    action_source: 'website',
  };
}
