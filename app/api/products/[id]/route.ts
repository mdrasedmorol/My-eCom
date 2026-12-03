import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: Props) {
  try {
    const product = db
      .prepare('SELECT * FROM products WHERE id = ?')
      .get(params.id) as unknown as Product | undefined;

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, { params }: Props) {
  try {
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const existing = db
      .prepare('SELECT * FROM products WHERE id = ?')
      .get(params.id) as unknown as Product | undefined;

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    const fields = [
      'name', 'slug', 'description', 'features', 'price', 'discounted_price',
      'stock', 'status', 'category', 'images', 'variants', 'video_url',
      'seo_title', 'seo_description', 'seo_image', 'inline_order_form'
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const f of fields) {
      if (body[f] !== undefined) {
        updates.push(`${f} = ?`);
        let val = body[f];
        if (['features', 'images', 'variants'].includes(f) && typeof val !== 'string') {
          val = JSON.stringify(val);
        }
        values.push(val);
      }
    }

    if (updates.length > 0) {
      updates.push("updated_at = datetime('now')");
      values.push(params.id);
      db.prepare(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }

    return NextResponse.json({ success: true, message: 'Product updated successfully' });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: Props) {
  try {
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(params.id);
    return NextResponse.json({ success: true, message: 'Product deleted' });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
