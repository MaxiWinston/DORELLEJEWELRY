const RAW_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export const API_BASE =
  typeof window === "undefined" && RAW_PUBLIC_API_URL.startsWith("/")
    ? `${(process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000").replace(/\/$/, "")}${RAW_PUBLIC_API_URL}`
    : RAW_PUBLIC_API_URL;

export const MEDIA_BASE = RAW_PUBLIC_API_URL.replace(/\/api\/?$/, "");

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      const parsed = new URL(url);
      if (
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
        parsed.pathname.startsWith("/media/")
      ) {
        return `${MEDIA_BASE}${parsed.pathname}`;
      }
    } catch {
      // keep original URL
    }
    return url;
  }
  return `${MEDIA_BASE}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function formatGHS(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  const safe = Number.isFinite(num) ? num : 0;
  return `GH₵${safe.toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  role: "customer" | "super_admin" | "product_manager" | "order_manager";
  is_active: boolean;
  is_admin_user: boolean;
  date_joined: string;
}

export interface Address {
  id: number;
  label: string;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  country: string;
  is_default: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  is_visible: boolean;
  position: number;
  product_count: number;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  is_visible: boolean;
  position: number;
  product_count: number;
}

export interface Material {
  id: number;
  name: string;
}

export interface ProductImage {
  id: number;
  image: string;
  alt: string;
  position: number;
}

export interface Variant {
  id: number;
  product: number;
  product_name?: string;
  product_slug?: string;
  size: string;
  colour: string;
  sku: string;
  stock: number;
  low_stock_threshold: number;
  price_override: string | null;
  is_low_stock: boolean;
  effective_price: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description: string;
  care_instructions: string;
  category: Category;
  collections: Collection[];
  materials: Material[];
  price: string;
  sale_price: string | null;
  effective_price: string;
  is_featured: boolean;
  is_published: boolean;
  is_demo: boolean;
  popularity: number;
  images: ProductImage[];
  variants: Variant[];
  total_stock: number;
  primary_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShippingMethod {
  id: number;
  name: string;
  fee: string;
  estimated_days: string;
  is_active: boolean;
}

export interface OrderItem {
  id: number;
  variant: number | null;
  product_name: string;
  variant_label: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface OrderStatusEvent {
  id: number;
  status: string;
  note: string;
  created_at: string;
}

export interface PaymentRecord {
  id: number;
  provider: string;
  reference: string;
  channel: string;
  amount: string;
  currency: string;
  state: string;
  created_at: string;
}

export interface Order {
  id: number;
  reference: string;
  email: string;
  phone: string;
  status: string;
  ship_name: string;
  ship_line1: string;
  ship_line2: string;
  ship_city: string;
  ship_region: string;
  ship_country: string;
  shipping_method: number | null;
  shipping_method_name: string;
  subtotal: string;
  shipping_fee: string;
  discount_total: string;
  total: string;
  discount_code_text: string;
  is_demo: boolean;
  tracking_number: string;
  items: OrderItem[];
  events: OrderStatusEvent[];
  payments: PaymentRecord[];
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: number;
  announcement_text: string;
  announcement_active: boolean;
  about_title: string;
  about_body: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
}

export interface Banner {
  id: number;
  slot: "hero" | "campaign";
  headline: string;
  subtext: string;
  image: string;
  cta_label: string;
  cta_url: string;
  is_active: boolean;
  position: number;
}

export interface Testimonial {
  id: number;
  author: string;
  rating: number;
  body: string;
  is_published: boolean;
}

export interface DiscountCode {
  id: number;
  code: string;
  kind: "percent" | "fixed";
  value: string;
  min_purchase: string;
  usage_limit: number | null;
  times_used: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export interface AuditLogEntry {
  id: number;
  actor_email: string;
  actor_name: string;
  action: string;
  target: string;
  detail: Record<string, unknown>;
  ip: string | null;
  created_at: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

function getStoredAuth(): { access?: string; refresh?: string } {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem("maison-auth");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed?.state || {};
  } catch {
    return {};
  }
}

function saveNewAccess(access: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem("maison-auth");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed?.state) {
      parsed.state.access = access;
      window.localStorage.setItem("maison-auth", JSON.stringify(parsed));
    }
  } catch {
    // ignore storage errors
  }
}

async function tryRefreshToken(): Promise<string | null> {
  const { refresh } = getStoredAuth();
  if (!refresh) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.access) {
      saveNewAccess(data.access);
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<T> {
  const { skipAuth, headers: customHeaders, ...rest } = options;
  const url = path.startsWith("http") ? path : `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;

  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;
  const headers = new Headers(customHeaders || {});
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const { access } = getStoredAuth();
    if (access && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${access}`);
    }
  }

  let res = await fetch(url, { ...rest, headers, cache: "no-store" });
  if (res.status === 401 && !skipAuth) {
    const newAccess = await tryRefreshToken();
    if (newAccess) {
      headers.set("Authorization", `Bearer ${newAccess}`);
      res = await fetch(url, { ...rest, headers, cache: "no-store" });
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text || res.statusText };
  }

  if (!res.ok) {
    const errObj = data as Record<string, unknown>;
    const detail =
      (typeof errObj?.detail === "string" && errObj.detail) ||
      (typeof errObj?.message === "string" && errObj.message) ||
      (errObj &&
        Object.entries(errObj)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
          .join(" | ")) ||
      `Request failed (${res.status})`;
    throw new Error(detail);
  }

  return data as T;
}
