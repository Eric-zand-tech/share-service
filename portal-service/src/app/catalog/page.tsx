import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchCategories, fetchProducts, SITE_URL } from '@/lib/api';
import {
  formatMoney,
  getLowestPriceTier,
  getVisualTypeByCategory,
  PROTOCOL_LABELS,
  type ProtocolId,
} from '@/lib/types';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { ProductVisual } from '@/components/ProductVisual';
import { buildItemListJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const categoryId = sp.categoryId;
  const categories = categoryId && categoryId !== 'all' ? await fetchCategories() : [];
  const activeCategory = categories.find((c) => String(c.id) === categoryId);

  const title = activeCategory
    ? `${activeCategory.name} — Smart Home Hardware Catalog`
    : 'Smart Home Hardware Catalog — Plugs, Switches, Doorbells & Relays';
  const description =
    activeCategory?.description ||
    'Browse AURAON smart plugs, no-neutral wall switches, battery-free kinetic wireless doorbells, and universal 110–240V in-wall & DIN-rail relays.';
  const canonical = activeCategory
    ? `${SITE_URL}/catalog?categoryId=${activeCategory.id}`
    : `${SITE_URL}/catalog`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function UnifiedCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string; protocol?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const categoryId = sp.categoryId || 'all';
  const protocol = sp.protocol || 'all';
  const q = sp.q || '';

  const [categories, products] = await Promise.all([
    fetchCategories(),
    fetchProducts({ categoryId, protocol, q }),
  ]);

  const activeCategory = categories.find((c) => String(c.id) === categoryId);

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const qs = new URLSearchParams();
    const next = { categoryId, protocol, q, ...overrides };
    if (next.categoryId && next.categoryId !== 'all') qs.set('categoryId', next.categoryId);
    if (next.protocol && next.protocol !== 'all') qs.set('protocol', next.protocol);
    if (next.q) qs.set('q', next.q);
    return `/catalog${qs.toString() ? `?${qs.toString()}` : ''}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <JsonLd
        data={buildItemListJsonLd(
          products,
          activeCategory ? activeCategory.name : 'AURAON Smart Home Hardware Catalog',
          `${SITE_URL}${buildUrl({})}`,
          activeCategory?.description || undefined
        )}
      />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-semibold tracking-tight text-[#1d1d1f]">
            {activeCategory ? activeCategory.name : 'All Smart Home Hardware'}
          </h1>
          <p className="text-sm text-[#6e6e73] mt-1.5">
            Showing {products.length} product{products.length === 1 ? '' : 's'}.
          </p>
        </div>

        <div className="rounded-3xl bg-[#f5f5f7] p-5 mb-10 space-y-4 border border-black/5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6e6e73] mr-2">Category:</span>
            <Link
              href={buildUrl({ categoryId: 'all' })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                categoryId === 'all' ? 'bg-[#1d1d1f] text-white' : 'bg-white text-[#1d1d1f] hover:bg-black/5'
              }`}
            >
              All Categories
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={buildUrl({ categoryId: String(cat.id) })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                  categoryId === String(cat.id)
                    ? 'bg-[#1d1d1f] text-white'
                    : 'bg-white text-[#1d1d1f] hover:bg-black/5'
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#6e6e73] mr-1">Protocol:</span>
              {(['all', 'matter', 'wifi', 'thread', 'zigbee', 'rf868', 'mqtt', 'ethernet'] as const).map((pr) => (
                <Link
                  key={pr}
                  href={buildUrl({ protocol: pr })}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                    protocol === pr ? 'bg-[#0071e3] text-white' : 'bg-white text-[#1d1d1f] hover:bg-black/5'
                  }`}
                >
                  {pr === 'all' ? 'Any' : PROTOCOL_LABELS[pr as ProtocolId]}
                </Link>
              ))}
            </div>

            <form action="/catalog" method="get" className="flex items-center gap-2">
              {categoryId !== 'all' && <input type="hidden" name="categoryId" value={categoryId} />}
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search SKU, spec, protocol..."
                className="px-3.5 py-1.5 rounded-full bg-white text-xs text-[#1d1d1f] border border-black/10 w-60 outline-none focus:border-[#0071e3]"
              />
              <button type="submit" className="apple-pill-primary px-4 py-1.5 text-xs cursor-pointer">
                Search
              </button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => {
            const lowest = getLowestPriceTier(product);
            const cover = product.images?.[0];
            return (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="group rounded-3xl bg-white border border-black/8 p-6 flex flex-col justify-between hover:shadow-xl hover:border-black/15 transition duration-300"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-3">
                    <span className="font-semibold px-2.5 py-1 rounded-full bg-[#f5f5f7] text-[#1d1d1f]">
                      {product.categoryName}
                    </span>
                    <span className="font-mono text-[#6e6e73]">{product.skus?.length || 0} SKUs</span>
                  </div>
                  <div className="rounded-2xl bg-[#f5f5f7] p-3 mb-4 h-44 flex items-center justify-center overflow-hidden">
                    {cover ? (
                      <img
                        src={cover.url}
                        alt={cover.altSource || product.altSource || product.title}
                        data-alt-source={cover.altSource || undefined}
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform"
                      />
                    ) : (
                      <ProductVisual
                        type={getVisualTypeByCategory(product.categoryName)}
                        market="GLOBAL"
                        className="w-full h-40 group-hover:scale-[1.03] transition-transform"
                      />
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-[#1d1d1f] group-hover:text-[#0071e3] transition">
                    {product.title}
                  </h2>
                  <p className="text-xs text-[#6e6e73] mt-1.5 leading-relaxed">{product.summary}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-black/5 flex items-center justify-between">
                  <span className="text-base font-semibold text-[#1d1d1f]">
                    {lowest ? `From ${formatMoney(lowest.unitPrice, lowest.currency)}` : 'Request Quote'}
                  </span>
                  <span className="apple-pill-primary px-4 py-1.5 text-xs">View Specs</span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
