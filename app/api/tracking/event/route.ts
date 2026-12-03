import { NextRequest, NextResponse } from 'next/server';
import { getClientIP } from '@/lib/utils';
import { buildTrackingEvent, sendServerEvent } from '@/lib/tracking-server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event_name, event_id, url, custom_data = {}, fbp, fbc, order_id } = body;

    if (!event_name || !event_id) {
      return NextResponse.json(
        { success: false, error: 'event_name and event_id are required' },
        { status: 400 }
      );
    }

    const ip = getClientIP(request);
    const userAgent = request.headers.get('user-agent') || '';

    const trackingEvent = buildTrackingEvent({
      eventName: event_name,
      eventId: event_id,
      url: url || request.url,
      ip,
      userAgent,
      fbp,
      fbc,
      value: custom_data.value,
      currency: custom_data.currency || 'BDT',
      contentName: custom_data.content_name,
      contentIds: custom_data.content_ids,
      orderId: order_id,
    });

    // Send async to Meta CAPI & sGTM
    sendServerEvent(trackingEvent).catch(() => {});

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
