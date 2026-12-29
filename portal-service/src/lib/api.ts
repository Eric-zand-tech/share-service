import type { Category, Product, ProductInquiryPayload } from './types';

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://auraon.io';
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').replace(/\D/g, '');

export async function fetchCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_BASE}/api/portal/categories`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = (await res.json()) as Category[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function fetchProducts(params?: {
  categoryId?: string | number;
  protocol?: string;
  q?: string;
}): Promise<Product[]> {
  const qs = new URLSearchParams();
  if (params?.categoryId && String(params.categoryId) !== 'all') {
    qs.set('categoryId', String(params.categoryId));
  }
  if (params?.protocol && params.protocol !== 'all') qs.set('protocol', params.protocol);
  if (params?.q) qs.set('q', params.q);

  try {
    const res = await fetch(`${API_BASE}/api/portal/products${qs.toString() ? `?${qs.toString()}` : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Product[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function fetchProductById(id: string | number): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE}/api/portal/products/${encodeURIComponent(String(id))}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as Product;
  } catch {
    return null;
  }
}

export async function sendProductInquiry(
  payload: ProductInquiryPayload
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/portal/mail/inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { ok: true };
    const err = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    return { ok: false, error: err.error || err.message || 'Failed to send inquiry email.' };
  } catch {
    return { ok: false, error: 'Network error while sending email. Please try again.' };
  }
}
