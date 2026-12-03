// ─── Database Row Types ───

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  features: string; // JSON array of strings
  price: number;
  discounted_price: number | null;
  stock: number;
  status: 'active' | 'inactive';
  category: string;
  images: string; // JSON array of URLs
  variants: string; // JSON array of { type, options[] }
  video_url: string;
  seo_title: string;
  seo_description: string;
  seo_image: string;
  inline_order_form: number; // 0 or 1
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  order_no: string;
  customer_name: string;
  phone: string;
  address: string;
  district: string;
  area: string;
  notes: string;
  subtotal: number;
  delivery_charge: number;
  total: number;
  status: OrderStatus;
  admin_notes: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
  fbp: string;
  fbc: string;
  ip_address: string;
  user_agent: string;
  event_id: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  product_image: string;
  variant: string;
  quantity: number;
  price: number;
  total: number;
}

export interface AdminUser {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
}

export interface TrackingLog {
  id: number;
  event_name: string;
  event_id: string;
  order_id: number | null;
  platform: string;
  status: string;
  request_body: string;
  response: string;
  attempts: number;
  created_at: string;
  updated_at: string;
}

// ─── Client-Side Types ───

export interface CartItem {
  productId: number;
  name: string;
  slug: string;
  price: number;
  discountedPrice: number | null;
  image: string;
  variant: string;
  quantity: number;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  address: string;
  district: string;
  area: string;
  notes: string;
  honeypot: string; // spam prevention
}

// ─── Tracking Types ───

export interface TrackingEventData {
  event_name: string;
  event_id: string;
  event_time: number;
  user_data: {
    client_ip_address?: string;
    client_user_agent?: string;
    fbp?: string;
    fbc?: string;
    ph?: string;
    fn?: string;
    ct?: string;
  };
  custom_data?: {
    currency?: string;
    value?: number;
    content_name?: string;
    content_ids?: string[];
    content_type?: string;
    contents?: Array<{ id: string; quantity: number; item_price: number }>;
    order_id?: string;
  };
  event_source_url?: string;
  action_source: 'website';
}

// ─── API Response Types ───

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Settings ───

export interface SiteSettings {
  site_name: string;
  site_logo: string;
  site_favicon: string;
  phone: string;
  whatsapp: string;
  address: string;
  footer_text: string;
  delivery_charge_inside_dhaka: string;
  delivery_charge_outside_dhaka: string;
  currency: string;
  meta_pixel_id: string;
  gtm_id: string;
  ga4_id: string;
  tiktok_pixel_id: string;
  meta_access_token: string;
  meta_test_event_code: string;
  sgtm_endpoint: string;
  head_scripts: string;
  body_scripts: string;
  cookie_consent_enabled: string;
  [key: string]: string;
}
