import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';
import type { Product } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = (page - 1) * limit;

    const isAdmin = Boolean(getSessionFromRequest(request));

    let countSql = 'SELECT COUNT(*) as count FROM products WHERE 1=1';
    let dataSql = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];

    // Non-admin can only see active products
    if (!isAdmin) {
      countSql += " AND status = 'active'";
      dataSql += " AND status = 'active'";
    } else if (status && status !== 'all') {
      countSql += ' AND status = ?';
      dataSql += ' AND status = ?';
      params.push(status);
    }

    if (category) {
      countSql += ' AND category = ?';
      dataSql += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      countSql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
      dataSql += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ?)';
      params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
    }

    const countRow = db.prepare(countSql).get(...params) as { count: number };
    const total = countRow ? countRow.count : 0;

    dataSql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    const products = db
      .prepare(dataSql)
      .all(...params, limit, offset) as unknown as Product[];

    return NextResponse.json({
      success: true,
      data: products,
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
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      price,
      discounted_price,
      stock,
      category,
      status,
      description,
      features,
      images,
      variants,
      video_url,
      seo_title,
      seo_description,
      seo_image,
      inline_order_form,
    } = body;

    if (!name || price === undefined) {
      return NextResponse.json(
        { success: false, error: 'Product name and price are required' },
        { status: 400 }
      );
    }

    // Auto-generate unique slug
    let baseSlug = generateSlug(name) || 'product';
    let slug = baseSlug;
    let counter = 1;
    while (true) {
      const existing = db
        .prepare('SELECT id FROM products WHERE slug = ?')
        .get(slug);
      if (!existing) break;
      slug = `${baseSlug}-${counter++}`;
    }

    const featuresJson = typeof features === 'string' ? features : JSON.stringify(features || []);
    const imagesJson = typeof images === 'string' ? images : JSON.stringify(images || []);
    const variantsJson = typeof variants === 'string' ? variants : JSON.stringify(variants || []);

    const result = db
      .prepare(`
        INSERT INTO products (
          name, slug, description, features, price, discounted_price, stock,
          status, category, images, variants, video_url, seo_title, seo_description,
          seo_image, inline_order_form
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        name,
        slug,
        description || '',
        featuresJson,
        Number(price),
        discounted_price ? Number(discounted_price) : null,
        Number(stock || 0),
        status || 'active',
        category || '',
        imagesJson,
        variantsJson,
        video_url || '',
        seo_title || '',
        seo_description || '',
        seo_image || '',
        inline_order_form ? 1 : 0
      );

    return NextResponse.json({
      success: true,
      data: { id: result.lastInsertRowid, slug },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
