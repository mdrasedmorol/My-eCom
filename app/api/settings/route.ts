import { NextRequest, NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);
    const settings = getSettings();

    // If admin is logged in, return all settings
    if (session) {
      return NextResponse.json({ success: true, data: settings });
    }

    // Public settings only
    const publicKeys = [
      'site_name',
      'site_logo',
      'site_favicon',
      'phone',
      'whatsapp',
      'address',
      'footer_text',
      'delivery_charge_inside_dhaka',
      'delivery_charge_outside_dhaka',
      'currency',
      'meta_pixel_id',
      'gtm_id',
      'ga4_id',
      'tiktok_pixel_id',
      'cookie_consent_enabled',
      'head_scripts',
      'body_scripts',
    ];

    const publicSettings: Record<string, string> = {};
    for (const key of publicKeys) {
      publicSettings[key] = settings[key] || '';
    }

    return NextResponse.json({ success: true, data: publicSettings });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const updates = await request.json();
    if (typeof updates !== 'object' || updates === null) {
      return NextResponse.json({ success: false, error: 'Invalid payload' }, { status: 400 });
    }

    updateSettings(updates);
    return NextResponse.json({ success: true, message: 'Settings saved successfully' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
