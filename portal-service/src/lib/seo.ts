import { SITE_URL } from './api';
import { getLowestPriceTier, type Product } from './types';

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

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    sku: product.skus?.[0]?.skuCode || String(product.id),
    description: product.altSource || product.seoDescription || product.summary,
    image: (product.images || []).map((img) => ({
      '@type': 'ImageObject',
      url: img.url,
      description: img.altSource || product.title,
    })),
    brand: {
      '@type': 'Brand',
      name: 'AURAON',
    },
    category: product.categoryName,
    url,
    additionalProperty: [
      ...(product.altSource ? [{ '@type': 'PropertyValue', name: 'alt_source', value: product.altSource }] : []),
      ...(product.protocols?.length
        ? [{ '@type': 'PropertyValue', name: 'Supported Protocols', value: product.protocols.map((p) => p.name).join(', ') }]
        : []),
      ...(product.certifications?.length
        ? [
            {
              '@type': 'PropertyValue',
              name: 'Certifications',
              value: product.certifications.map((c) => `${c.name} (${c.fullName})`).join(', '),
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
          offerCount: product.skus?.length || 1,
          availability: 'https://schema.org/InStock',
        }
      : undefined,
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
