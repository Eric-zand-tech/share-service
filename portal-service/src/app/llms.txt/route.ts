import { fetchCategories, fetchProducts, SITE_URL } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [categories, products] = await Promise.all([fetchCategories(), fetchProducts()]);

  const lines: string[] = [
    '# AURAON Smart Home',
    '',
    '> Local-first OEM/wholesale smart home hardware manufacturer specializing in smart plugs, no-neutral wall switches, battery-free kinetic wireless doorbells, and universal 110-240V in-wall & DIN-rail relays supporting Matter 1.3, Thread, Zigbee 3.0, Sub-GHz RF 868MHz, and local MQTT.',
    '',
    '## Core Pages',
    `- [Home](${SITE_URL}/): Flagship smart home hardware showcase`,
    `- [Hardware Catalog](${SITE_URL}/catalog): Filterable catalog by category and protocol`,
    `- [Protocols Guide](${SITE_URL}/guides/protocols): Technical comparison of Matter 1.3, Thread, Zigbee 3.0, RF 868MHz, and local MQTT`,
    `- [Compare Models](${SITE_URL}/compare): Side-by-side hardware specification comparison`,
    `- [Protocol & Hardware Finder](${SITE_URL}/finder): Interactive hardware selection guide`,
    `- [Full LLM Specification Feed](${SITE_URL}/llms-full.txt): Complete Markdown product specifications, SKUs, tiered FOB pricing, and certifications`,
    `- [XML Sitemap](${SITE_URL}/sitemap.xml): Machine-readable URL index`,
    '',
  ];

  if (categories.length > 0) {
    lines.push('## Categories');
    for (const cat of categories) {
      const desc = cat.description ? `: ${cat.description}` : '';
      lines.push(`- [${cat.name}](${SITE_URL}/catalog?categoryId=${cat.id})${desc}`);
    }
    lines.push('');
  }

  if (products.length > 0) {
    lines.push('## Products');
    for (const p of products) {
      const protocols = (p.protocols || []).map((pr) => pr.name).join(', ');
      const suffix = protocols ? ` (${protocols})` : '';
      lines.push(`- [${p.title}](${SITE_URL}/products/${p.id}): ${p.summary || p.seoDescription}${suffix}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
    },
  });
}
