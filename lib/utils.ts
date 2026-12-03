import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

// ─── Order number ───

export function generateOrderNo(): string {
  const d = new Date();
  const prefix =
    String(d.getFullYear()).slice(2) +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `ORD-${prefix}-${rand}`;
}

// ─── Slug ───

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// ─── Event ID ───

export function generateEventId(): string {
  return uuidv4();
}

// ─── Price formatting ───

export function formatPrice(price: number, currency = '৳'): string {
  return `${currency}${price.toLocaleString('en-IN')}`;
}

// ─── Hashing ───

export function hashSHA256(value: string): string {
  return crypto
    .createHash('sha256')
    .update(value.trim().toLowerCase())
    .digest('hex');
}

// ─── Bangladeshi phone validation ───

export function validateBDPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return /^(\+?880)?01[3-9]\d{8}$/.test(cleaned);
}

export function normalizeBDPhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+880')) return cleaned;
  if (cleaned.startsWith('880')) return `+${cleaned}`;
  if (cleaned.startsWith('0')) return `+880${cleaned.slice(1)}`;
  return `+880${cleaned}`;
}

// ─── IP extraction ───

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

// ─── UTM params ───

export function extractUTMParams(
  url: string
): Record<string, string> {
  try {
    const u = new URL(url);
    const params: Record<string, string> = {};
    for (const key of [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'fbclid',
    ]) {
      const val = u.searchParams.get(key);
      if (val) params[key] = val;
    }
    return params;
  } catch {
    return {};
  }
}

export function parseFBC(fbclid: string): string {
  if (!fbclid) return '';
  return `fb.1.${Math.floor(Date.now() / 1000)}.${fbclid}`;
}

// ─── JSON helpers ───

export function parseJSON<T>(str: string, fallback: T): T {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

// ─── Rate limiter (in-memory) ───

const rateLimitMap = new Map<
  string,
  { count: number; resetAt: number }
>();

export function checkRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count++;
  return true;
}

// ─── Dhaka district list ───

export const DHAKA_DISTRICTS = [
  'Dhaka',
  'Gazipur',
  'Narayanganj',
  'Manikganj',
  'Munshiganj',
  'Narsingdi',
  'Tangail',
  'Kishoreganj',
  'Faridpur',
  'Gopalganj',
  'Madaripur',
  'Rajbari',
  'Shariatpur',
];

export function isInsideDhaka(district: string): boolean {
  return DHAKA_DISTRICTS.some(
    (d) => d.toLowerCase() === district.toLowerCase()
  );
}

// ─── Bangladesh districts (all) ───

export const BD_DISTRICTS = [
  'Bagerhat','Bandarban','Barguna','Barisal','Bhola','Bogra','Brahmanbaria',
  'Chandpur','Chapainawabganj','Chittagong','Comilla','Cox\'s Bazar','Dhaka',
  'Dinajpur','Faridpur','Feni','Gaibandha','Gazipur','Gopalganj','Habiganj',
  'Jamalpur','Jessore','Jhalokathi','Jhenaidah','Joypurhat','Khagrachari',
  'Khulna','Kishoreganj','Kurigram','Kushtia','Lakshmipur','Lalmonirhat',
  'Madaripur','Magura','Manikganj','Meherpur','Moulvibazar','Munshiganj',
  'Mymensingh','Naogaon','Narail','Narayanganj','Narsingdi','Natore',
  'Nawabganj','Netrokona','Nilphamari','Noakhali','Pabna','Panchagarh',
  'Patuakhali','Pirojpur','Rajbari','Rajshahi','Rangamati','Rangpur',
  'Satkhira','Shariatpur','Sherpur','Sirajganj','Sunamganj','Sylhet',
  'Tangail','Thakurgaon',
];
