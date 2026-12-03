import { NextRequest, NextResponse } from 'next/server';
import { db, getSettings } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import {
  generateOrderNo,
  validateBDPhone,
  normalizeBDPhone,
  isInsideDhaka,
  getClientIP,
  checkRateLimit,
} from '@/lib/utils';
import { buildTrackingEvent, sendServerEvent } from '@/lib/tracking-server';
import type { Order, Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = (page - 1) * limit;

    let countSql = 'SELECT COUNT(*) as count FROM orders WHERE 1=1';
    let dataSql = 'SELECT * FROM orders WHERE 1=1';
    const params: any[] = [];

    if (status && status !== 'all') {
      countSql += ' AND status = ?';
      dataSql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      const q = `%${search.toLowerCase()}%`;
      countSql += ' AND (LOWER(order_no) LIKE ? OR LOWER(customer_name) LIKE ? OR phone LIKE ?)';
      dataSql += ' AND (LOWER(order_no) LIKE ? OR LOWER(customer_name) LIKE ? OR phone LIKE ?)';
      params.push(q, q, q);
    }

    if (dateFrom) {
      countSql += ' AND created_at >= ?';
      dataSql += ' AND created_at >= ?';
      params.push(dateFrom);
    }

    if (dateTo) {
      countSql += ' AND created_at <= ?';
      dataSql += ' AND created_at <= ?';
      params.push(`${dateTo} 23:59:59`);
    }

    const countRow = db.prepare(countSql).get(...params) as { count: number };
    const total = countRow ? countRow.count : 0;

    dataSql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    const orders = db
      .prepare(dataSql)
      .all(...params, limit, offset) as unknown as Order[];

    return NextResponse.json({
      success: true,
      data: orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const userAgent = request.headers.get('user-agent') || '';

    // Rate Limiting (5 requests per minute per IP)
    if (!checkRateLimit(ip, 5, 60_000)) {
      return NextResponse.json(
        { success: false, error: 'Too many orders. Please try again shortly.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      customer_name,
      phone,
      address,
      district = 'Dhaka',
      area = '',
      notes = '',
      honeypot = '',
      items = [],
      fbp = '',
      fbc = '',
      fbclid = '',
      utm_source = '',
      utm_medium = '',
      utm_campaign = '',
      utm_content = '',
      utm_term = '',
      event_id = crypto.randomUUID(),
    } = body;

    // Spam honeypot trap
    if (honeypot) {
      return NextResponse.json({ success: false, error: 'Spam detected' }, { status: 400 });
    }

    // Validation
    if (!customer_name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer name is required' },
        { status: 400 }
      );
    }

    if (!phone || !validateBDPhone(phone)) {
      return NextResponse.json(
        { success: false, error: 'Valid Bangladeshi phone number required (e.g. 017XXXXXXXX)' },
        { status: 400 }
      );
    }

    if (!address?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Delivery address is required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizeBDPhone(phone);
    const settings = getSettings();
    const chargeInside = Number(settings.delivery_charge_inside_dhaka || 60);
    const chargeOutside = Number(settings.delivery_charge_outside_dhaka || 120);
    const deliveryCharge = isInsideDhaka(district) ? chargeInside : chargeOutside;

    // Calculate item pricing and verify products
    let subtotal = 0;
    const verifiedItems: Array<{
      product_id: number;
      product_name: string;
      product_image: string;
      variant: string;
      quantity: number;
      price: number;
      total: number;
    }> = [];

    for (const item of items) {
      const prod = db
        .prepare('SELECT * FROM products WHERE id = ?')
        .get(item.productId) as unknown as Product | undefined;

      if (!prod) {
        return NextResponse.json(
          { success: false, error: `Product ID ${item.productId} not found` },
          { status: 400 }
        );
      }

      const unitPrice = prod.discounted_price ?? prod.price;
      const qty = Math.max(1, Number(item.quantity || 1));
      const itemTotal = unitPrice * qty;

      let images: string[] = [];
      try {
        images = JSON.parse(prod.images || '[]');
      } catch {}

      verifiedItems.push({
        product_id: prod.id,
        product_name: prod.name,
        product_image: images[0] || '',
        variant: item.variant || '',
        quantity: qty,
        price: unitPrice,
        total: itemTotal,
      });

      subtotal += itemTotal;
    }

    const grandTotal = subtotal + deliveryCharge;
    const orderNo = generateOrderNo();

    // Insert Order & Order Items in Transaction
    let orderId = 0;
    db.exec('BEGIN TRANSACTION');
    try {
      const insertOrder = db.prepare(`
        INSERT INTO orders (
          order_no, customer_name, phone, address, district, area, notes,
          subtotal, delivery_charge, total, status, admin_notes, utm_source,
          utm_medium, utm_campaign, utm_content, utm_term, fbclid, fbp, fbc,
          ip_address, user_agent, event_id
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, 'new', '', ?,
          ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?
        )
      `);

      const orderResult = insertOrder.run(
        orderNo,
        customer_name.trim(),
        normalizedPhone,
        address.trim(),
        district,
        area.trim(),
        notes.trim(),
        subtotal,
        deliveryCharge,
        grandTotal,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        utm_term,
        fbclid,
        fbp,
        fbc,
        ip,
        userAgent,
        event_id
      );

      orderId = Number(orderResult.lastInsertRowid);

      const insertItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, product_image, variant, quantity, price, total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of verifiedItems) {
        insertItem.run(
          orderId,
          item.product_id,
          item.product_name,
          item.product_image,
          item.variant,
          item.quantity,
          item.price,
          item.total
        );
      }

      db.exec('COMMIT');
    } catch (dbErr) {
      db.exec('ROLLBACK');
      throw dbErr;
    }

    // Fire Server-side Purchase event (Meta CAPI & sGTM with deduplicated event_id)
    const trackingEvent = buildTrackingEvent({
      eventName: 'Purchase',
      eventId: event_id,
      url: request.url,
      ip,
      userAgent,
      fbp,
      fbc,
      phone: normalizedPhone,
      name: customer_name,
      city: district,
      value: grandTotal,
      currency: 'BDT',
      contentName: verifiedItems.map((i) => i.product_name).join(', '),
      contentIds: verifiedItems.map((i) => String(i.product_id)),
      orderId: orderNo,
    });

    // Fire asynchronously without blocking client response
    sendServerEvent(trackingEvent, orderId).catch(() => {});

    return NextResponse.json({
      success: true,
      data: {
        orderNo,
        total: grandTotal,
        eventId: event_id,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to place order' },
      { status: 500 }
    );
  }
}
