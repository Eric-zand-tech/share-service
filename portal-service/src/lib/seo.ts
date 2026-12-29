import { SITE_URL } from './api';
import { getLowestPriceTier, type Product } from './types';

function toAbsoluteUrl(url: string): string {
  if (!url) return url;
  return url.startsWith('http://') || url.startsWith('https://')
    ? url
    : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'AURAON Smart Home',
    url: SITE_URL,
    description:
      'OEM/Wholesale smart home hardware manufacturer: universal smart relays, energy-metering smart plugs, tactile wall switches, and battery-free kinetic doorbells with Matter 1.3, Zigbee 3.0, Thread, and local MQTT.',
    sameAs: ['https://github.com/auraon-smarthome'],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'wholesale sales',
        email: 'sales@auraon.io',
        availableLanguage: ['English'],
      },
    ],
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'AURAON Smart Home',
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/catalog?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildProductJsonLd(product: Product) {
  const url = `${SITE_URL}/products/${product.id}`;
  const lowestTier = getLowestPriceTier(product);

  const skuOffers = (product.skus || [])
    .filter((sku) => sku.priceTiers && sku.priceTiers.length > 0)
    .map((sku) => {
      const sorted = [...sku.priceTiers].sort((a, b) => a.unitPrice - b.unitPrice);
      const best = sorted[0];
      return {
        '@type': 'Offer',
        sku: sku.skuCode,
        url,
        priceCurrency: best.currency,
        price: Number(best.unitPrice).toFixed(2),
        availability: 'https://schema.org/InStock',
        priceSpecification: sku.priceTiers.map((tier) => ({
          '@type': 'UnitPriceSpecification',
          price: Number(tier.unitPrice).toFixed(2),
          priceCurrency: tier.currency,
          referenceQuantity: {
            '@type': 'QuantitativeValue',
            minValue: tier.minQty,
            ...(tier.maxQty ? { maxValue: tier.maxQty } : {}),
            unitCode: 'C62',
          },
        })),
      };
    });

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    sku: product.skus?.[0]?.skuCode || String(product.id),
    description: product.altSource || product.seoDescription || product.summary,
    image: (product.images || []).map((img) => ({
      '@type': 'ImageObject',
      url: toAbsoluteUrl(img.url),
      description: img.altSource || product.title,
    })),
    brand: {
      '@type': 'Brand',
      name: 'AURAON',
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'AURAON Smart Home',
      url: SITE_URL,
    },
    category: product.categoryName,
    url,
    additionalProperty: [
      ...(product.altSource ? [{ '@type': 'PropertyValue', name: 'alt_source', value: product.altSource }] : []),
      ...(product.protocols?.length
        ? [
            {
              '@type': 'PropertyValue',
              name: 'Supported Protocols',
              value: product.protocols
                .map((p) => (p.description ? `${p.name} (${p.description})` : p.name))
                .join(', '),
            },
          ]
        : []),
      ...(product.certifications?.length
        ? [
            {
              '@type': 'PropertyValue',
              name: 'Certifications',
              value: product.certifications
                .map((c) => (c.certificateNo ? `${c.name} (${c.fullName}, ${c.certificateNo})` : `${c.name} (${c.fullName})`))
                .join(', '),
            },
          ]
        : []),
    ],
    offers: lowestTier
      ? {
          '@type': 'AggregateOffer',
          url,
          priceCurrency: lowestTier.currency,
          lowPrice: Number(lowestTier.unitPrice).toFixed(2),
          offerCount: skuOffers.length || product.skus?.length || 1,
          availability: 'https://schema.org/InStock',
          ...(skuOffers.length > 0 ? { offers: skuOffers } : {}),
        }
      : undefined,
  };
}

export function buildVideoObjectJsonLd(product: Product) {
  if (!product.video?.url) return null;
  const thumbnail = product.images?.[0]?.url;
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${product.title} — Product Overview`,
    description: product.video.altSource || product.altSource || product.summary,
    contentUrl: toAbsoluteUrl(product.video.url),
    ...(thumbnail ? { thumbnailUrl: [toAbsoluteUrl(thumbnail)] } : {}),
    uploadDate: product.updatedAt || product.createdAt,
  };
}

export function buildItemListJsonLd(
  products: Product[],
  name: string,
  url: string,
  description?: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    ...(description ? { description } : {}),
    url,
    numberOfItems: products.length,
    itemListElement: products.map((product, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}/products/${product.id}`,
      name: product.title,
      ...(product.images?.[0]?.url ? { image: toAbsoluteUrl(product.images[0].url) } : {}),
    })),
  };
}

export function buildFaqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
