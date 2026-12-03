import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    let sql = 'SELECT * FROM orders WHERE 1=1';
    const params: any[] = [];

    if (status && status !== 'all') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (dateFrom) {
      sql += ' AND created_at >= ?';
      params.push(dateFrom);
    }

    if (dateTo) {
      sql += ' AND created_at <= ?';
      params.push(`${dateTo} 23:59:59`);
    }

    sql += ' ORDER BY id DESC';

    const orders = db.prepare(sql).all(...params) as unknown as Order[];

    // CSV Headers
    const headers = [
      'Order No',
      'Date',
      'Customer',
      'Phone',
      'Address',
      'District',
      'Area',
      'Subtotal (BDT)',
      'Delivery (BDT)',
      'Total (BDT)',
      'Status',
      'UTM Source',
      'Admin Notes',
    ];

    const escapeCsv = (str: any) => {
      const val = String(str ?? '').replace(/"/g, '""');
      return `"${val}"`;
    };

    const rows = orders.map((o) => [
      escapeCsv(o.order_no),
      escapeCsv(o.created_at),
      escapeCsv(o.customer_name),
      escapeCsv(o.phone),
      escapeCsv(o.address),
      escapeCsv(o.district),
      escapeCsv(o.area),
      o.subtotal,
      o.delivery_charge,
      o.total,
      escapeCsv(o.status),
      escapeCsv(o.utm_source),
      escapeCsv(o.admin_notes),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename=orders-export-${new Date().toISOString().slice(0, 10)}.csv`,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
