export type Market = 'GLOBAL' | 'EU' | 'UK' | 'US';
export type Currency = 'USD' | 'EUR' | 'GBP';
export type ProtocolId =
  | 'matter'
  | 'wifi'
  | 'zigbee'
  | 'thread'
  | 'ble'
  | 'rf868'
  | 'mqtt'
  | 'ethernet';

export interface Category {
  id: number;
  name: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

export interface ProductMedia {
  id?: number;
  mediaType: 'IMAGE' | 'VIDEO';
  url: string;
  altSource: string;
  sortOrder?: number;
}

export interface ProtocolInfo {
  id: number;
  code: string;
  name: string;
  description: string;
}

export interface CertificationInfo {
  id: number;
  name: string;
  fullName: string;
  certificateNo?: string | null;
}

export interface ProductPriceTier {
  id?: number;
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
  currency: Currency;
}

export interface ProductSku {
  id?: number;
  skuCode: string;
  sortOrder?: number;
  priceTiers: ProductPriceTier[];
}

export interface ProductFaq {
  id: number;
  productId: number;
  productTitle?: string;
  question: string;
  answer: string;
  sortOrder: number;
  visibleToVisitor: boolean;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  title: string;
  summary: string;
  richContentMd: string;
  seoTitle: string;
  seoDescription: string;
  altSource: string;
  status: ProductStatus;
  images: ProductMedia[];
  video: ProductMedia | null;
  protocols: ProtocolInfo[];
  certifications: CertificationInfo[];
  skus: ProductSku[];
  faqs?: ProductFaq[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductInquiryPayload {
  productIds: number[];
  contactName: string;
  email: string;
  country?: string;
  message: string;
}

export function getLowestPriceTier(product: Product): ProductPriceTier | null {
  let lowest: ProductPriceTier | null = null;
  for (const s of product.skus || []) {
    for (const t of s.priceTiers || []) {
      if (!lowest || t.unitPrice < lowest.unitPrice) {
        lowest = t;
      }
    }
  }
  return lowest;
}

export function getVisualTypeByCategory(
  categoryName: string
): 'plug-eu' | 'plug-uk' | 'switch-neutral' | 'doorbell-rf' | 'relay-mini' | 'relay-din' {
  const lower = (categoryName || '').toLowerCase();
  if (lower.includes('plug')) return 'plug-eu';
  if (lower.includes('switch')) return 'switch-neutral';
  if (lower.includes('doorbell') || lower.includes('bell')) return 'doorbell-rf';
  return 'relay-mini';
}

export function formatMoney(amount: number, currency: Currency | string = 'USD'): string {
  const symbol = currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
  return `${symbol}${Number(amount).toFixed(2)}`;
}

export const PROTOCOL_LABELS: Record<ProtocolId, string> = {
  matter: 'Matter 1.3',
  wifi: 'Wi-Fi',
  zigbee: 'Zigbee 3.0',
  thread: 'Thread',
  ble: 'BLE 5.0',
  rf868: 'RF 868MHz',
  mqtt: 'Local MQTT',
  ethernet: 'Ethernet LAN',
};
