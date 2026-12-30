import { fetchProducts, SITE_URL } from '@/lib/api';
import { formatMoney } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const products = await fetchProducts();

  const lines: string[] = [
    '# AURAON Smart Home — Full Product Specifications',
    '',
    `Source: ${SITE_URL}`,
    'Contact: sales@auraon.io',
    'Capabilities: Factory-direct OEM / ODM, tiered FOB batch sourcing, CE / UKCA / CSA Matter 1.3 compliance.',
    '',
  ];

  for (const p of products) {
    lines.push(`## ${p.title}`);
    lines.push(`- URL: ${SITE_URL}/products/${p.id}`);
    lines.push(`- Category: ${p.categoryName}`);
    if (p.updatedAt) lines.push(`- Last Updated: ${p.updatedAt}`);
    if (p.protocols?.length) {
      lines.push(`- Protocols: ${p.protocols.map((pr) => pr.name).join(', ')}`);
    }
    if (p.certifications?.length) {
      const certs = p.certifications
        .map((c) => (c.certificateNo ? `${c.name} (${c.fullName}, ${c.certificateNo})` : `${c.name} (${c.fullName})`))
        .join('; ');
      lines.push(`- Certifications: ${certs}`);
    }
    if (p.skus?.length) {
      lines.push('- SKUs & Tiered FOB Pricing:');
      for (const sku of p.skus) {
        const tiers = (sku.priceTiers || [])
          .map((t) => {
            const range = t.maxQty ? `${t.minQty}-${t.maxQty} pcs` : `${t.minQty}+ pcs`;
            return `${range}: ${formatMoney(t.unitPrice, t.currency)}`;
          })
          .join(' | ');
        lines.push(`  - ${sku.skuCode}${tiers ? ` — ${tiers}` : ''}`);
      }
    }
    lines.push('');
    lines.push(p.altSource || p.seoDescription || p.summary);
    if (p.richContentMd) {
      lines.push('');
      lines.push(p.richContentMd.trim());
    }
    if (p.faqs && p.faqs.length > 0) {
      lines.push('');
      lines.push('### Frequently Asked Questions');
      for (const faq of p.faqs) {
        lines.push(`- **Q: ${faq.question}**`);
        lines.push(`  A: ${faq.answer}`);
      }
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
    },
  });
}
