import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';

const DB_PATH = path.resolve(process.env.DATABASE_PATH || './data/ecom.db');
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const uploadsDir = path.resolve('./public/uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

export interface AppDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    run: (...params: any[]) => { changes: number | bigint; lastInsertRowid: number | bigint };
    get: (...params: any[]) => Record<string, any> | undefined;
    all: (...params: any[]) => Array<Record<string, any>>;
  };
}

const globalForDb = globalThis as unknown as {
  __ecomRawDb?: DatabaseSync;
  __ecomWrappedDb?: AppDatabase;
  __ecomInit?: boolean;
};

function getRawDatabase(): DatabaseSync {
  if (globalForDb.__ecomRawDb) {
    return globalForDb.__ecomRawDb;
  }

  const database = new DatabaseSync(DB_PATH);
  try {
    database.exec('PRAGMA journal_mode = WAL;');
    database.exec('PRAGMA busy_timeout = 15000;');
    database.exec('PRAGMA foreign_keys = ON;');
  } catch {}

  globalForDb.__ecomRawDb = database;
  return database;
}

function getDatabase(): AppDatabase {
  if (globalForDb.__ecomWrappedDb) {
    return globalForDb.__ecomWrappedDb;
  }

  const raw = getRawDatabase();

  // Wrap queries so that all returned rows are PLAIN objects with Object.prototype.
  // This is required by Next.js React Server Components when passing rows across RSC boundaries.
  const wrapped: AppDatabase = {
    exec(sql: string) {
      return raw.exec(sql);
    },
    prepare(sql: string) {
      const stmt = raw.prepare(sql);
      return {
        run(...params: any[]) {
          return stmt.run(...params);
        },
        get(...params: any[]) {
          const res = stmt.get(...params);
          return res ? { ...res } : undefined;
        },
        all(...params: any[]) {
          const rows = stmt.all(...params);
          return rows.map((r) => ({ ...r }));
        },
      };
    },
  };

  globalForDb.__ecomWrappedDb = wrapped;
  return wrapped;
}

export const db: AppDatabase = getDatabase();

// ─── Initialize Schema & Data Safely ───
if (!globalForDb.__ecomInit) {
  try {
    const tableExists = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='admin_users'")
      .get() as { name: string } | undefined;

    if (!tableExists) {
      db.exec(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name TEXT NOT NULL DEFAULT 'Admin',
          created_at TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          slug TEXT UNIQUE NOT NULL,
          description TEXT DEFAULT '',
          features TEXT DEFAULT '[]',
          price REAL NOT NULL,
          discounted_price REAL,
          stock INTEGER DEFAULT 0,
          status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
          category TEXT DEFAULT '',
          images TEXT DEFAULT '[]',
          variants TEXT DEFAULT '[]',
          video_url TEXT DEFAULT '',
          seo_title TEXT DEFAULT '',
          seo_description TEXT DEFAULT '',
          seo_image TEXT DEFAULT '',
          inline_order_form INTEGER DEFAULT 0,
          created_at TEXT DEFAULT (datetime('now')),
          updated_at TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_no TEXT UNIQUE NOT NULL,
          customer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          district TEXT DEFAULT '',
          area TEXT DEFAULT '',
          notes TEXT DEFAULT '',
          subtotal REAL NOT NULL,
          delivery_charge REAL NOT NULL,
          total REAL NOT NULL,
          status TEXT DEFAULT 'new' CHECK(status IN ('new', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned')),
          admin_notes TEXT DEFAULT '',
          utm_source TEXT DEFAULT '',
          utm_medium TEXT DEFAULT '',
          utm_campaign TEXT DEFAULT '',
          utm_content TEXT DEFAULT '',
          utm_term TEXT DEFAULT '',
          fbclid TEXT DEFAULT '',
          fbp TEXT DEFAULT '',
          fbc TEXT DEFAULT '',
          ip_address TEXT DEFAULT '',
          user_agent TEXT DEFAULT '',
          event_id TEXT DEFAULT '',
          created_at TEXT DEFAULT (datetime('now')),
          updated_at TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          product_name TEXT NOT NULL,
          product_image TEXT DEFAULT '',
          variant TEXT DEFAULT '',
          quantity INTEGER NOT NULL DEFAULT 1,
          price REAL NOT NULL,
          total REAL NOT NULL,
          FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          key TEXT UNIQUE NOT NULL,
          value TEXT DEFAULT '',
          updated_at TEXT DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS tracking_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_name TEXT NOT NULL,
          event_id TEXT NOT NULL,
          order_id INTEGER,
          platform TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          request_body TEXT DEFAULT '',
          response TEXT DEFAULT '',
          attempts INTEGER DEFAULT 0,
          created_at TEXT DEFAULT (datetime('now')),
          updated_at TEXT DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
        CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
        CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
        CREATE INDEX IF NOT EXISTS idx_orders_order_no ON orders(order_no);
        CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
        CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
        CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
        CREATE INDEX IF NOT EXISTS idx_tracking_logs_event_id ON tracking_logs(event_id);
      `);

      // Seed settings
      const defaultSettings: Record<string, string> = {
        site_name: 'My eCommerce',
        site_logo: '',
        site_favicon: '',
        phone: '01700000000',
        whatsapp: '01700000000',
        address: 'Dhaka, Bangladesh',
        footer_text: '© 2024 My eCommerce. All rights reserved.',
        delivery_charge_inside_dhaka: '60',
        delivery_charge_outside_dhaka: '120',
        currency: '৳',
        meta_pixel_id: '',
        gtm_id: '',
        ga4_id: '',
        tiktok_pixel_id: '',
        meta_access_token: '',
        meta_test_event_code: '',
        sgtm_endpoint: '',
        head_scripts: '',
        body_scripts: '',
        cookie_consent_enabled: 'false',
      };

      const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
      for (const [k, v] of Object.entries(defaultSettings)) {
        insertSetting.run(k, v);
      }

      // Seed admin
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@ecom.com';
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
      const hash = bcrypt.hashSync(adminPassword, 10);
      db.prepare('INSERT OR IGNORE INTO admin_users (email, password_hash, name) VALUES (?, ?, ?)').run(
        adminEmail,
        hash,
        'Admin'
      );

      // Seed sample products
      const sampleProducts = [
        {
          name: 'Wireless Bluetooth Earbuds Pro',
          slug: 'wireless-bluetooth-earbuds-pro',
          description: 'Experience premium sound quality with active noise cancellation, deep bass, and 24-hour battery life. Designed for daily active lifestyle.',
          features: JSON.stringify(['Active Noise Cancellation (ANC)', '24-hour Total Playtime with Case', 'IPX5 Water & Sweat Resistance', 'Smart Touch Controls', 'Fast USB-C Charging']),
          price: 1950,
          discounted_price: 1350,
          stock: 45,
          status: 'active',
          category: 'Electronics',
          images: JSON.stringify([
            'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=800&auto=format&fit=crop&q=80'
          ]),
          variants: JSON.stringify([
            { type: 'Color', options: ['Black', 'White', 'Midnight Blue'] }
          ]),
          video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          seo_title: 'Wireless Bluetooth Earbuds Pro - Best Price in BD',
          seo_description: 'Buy Wireless Bluetooth Earbuds Pro in Bangladesh at discount price with Cash on Delivery.',
          seo_image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80',
          inline_order_form: 1
        },
        {
          name: 'Smart Fitness Watch Series 9',
          slug: 'smart-fitness-watch-series-9',
          description: 'All-in-one health tracker with AMOLED curved display, real-time SpO2, heart rate monitor, sleep tracking, and Bluetooth calling.',
          features: JSON.stringify(['1.95-inch HD AMOLED Display', 'Bluetooth Calling & Notifications', 'Heart Rate & Sleep Monitoring', '100+ Sports Modes', 'Up to 7 Days Battery Life']),
          price: 2800,
          discounted_price: 2150,
          stock: 30,
          status: 'active',
          category: 'Gadgets',
          images: JSON.stringify([
            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
            'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80'
          ]),
          variants: JSON.stringify([
            { type: 'Strap Color', options: ['Black', 'Silver', 'Orange'] }
          ]),
          video_url: '',
          seo_title: 'Smart Fitness Watch Series 9 - COD Available',
          seo_description: 'High quality smartwatch with calling in Bangladesh.',
          seo_image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
          inline_order_form: 1
        },
        {
          name: 'Fast Charging 20000mAh Power Bank',
          slug: 'fast-charging-20000mah-power-bank',
          description: '22.5W Super Fast Charging Power Bank with dual input/output ports and smart LED digital display. Charges your phone from 0 to 60% in 30 minutes.',
          features: JSON.stringify(['20000mAh High Capacity Polymer Battery', '22.5W Two-way Fast Charging', 'Digital Battery Percentage Display', 'Multiple Device Simultaneous Charging', 'Overheat & Short Circuit Protection']),
          price: 1850,
          discounted_price: 1450,
          stock: 60,
          status: 'active',
          category: 'Accessories',
          images: JSON.stringify([
            'https://images.unsplash.com/photo-1609592424368-e4b09ec4e3d3?w=800&auto=format&fit=crop&q=80'
          ]),
          variants: JSON.stringify([
            { type: 'Color', options: ['Matte Black', 'Snow White'] }
          ]),
          video_url: '',
          seo_title: '20000mAh Fast Charging Power Bank',
          seo_description: 'Reliable fast charging power bank in BD.',
          seo_image: 'https://images.unsplash.com/photo-1609592424368-e4b09ec4e3d3?w=800&auto=format&fit=crop&q=80',
          inline_order_form: 0
        }
      ];

      const insertProduct = db.prepare(`
        INSERT INTO products (
          name, slug, description, features, price, discounted_price, stock,
          status, category, images, variants, video_url, seo_title, seo_description,
          seo_image, inline_order_form
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const p of sampleProducts) {
        insertProduct.run(
          p.name, p.slug, p.description, p.features, p.price, p.discounted_price,
          p.stock, p.status, p.category, p.images, p.variants, p.video_url,
          p.seo_title, p.seo_description, p.seo_image, p.inline_order_form
        );
      }
    }
    globalForDb.__ecomInit = true;
  } catch (err) {
    // If another worker is initializing, busy_timeout handles it
  }
}

export default db;

// ─── Helpers ───
export function getSettings(): Record<string, string> {
  try {
    const rows = db
      .prepare('SELECT key, value FROM settings')
      .all() as Array<{ key: string; value: string }>;
    const settings: Record<string, string> = {};
    for (const row of rows) settings[row.key] = row.value;
    return settings;
  } catch {
    return {};
  }
}

export function updateSettings(updates: Record<string, string>): void {
  const stmt = db.prepare(
    "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
  );
  db.exec('BEGIN TRANSACTION');
  try {
    for (const [key, value] of Object.entries(updates)) {
      stmt.run(key, value);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
