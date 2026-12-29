import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { fetchProducts, SITE_URL } from '@/lib/api';
import { formatMoney, getLowestPriceTier } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Compare Smart Home Hardware Models & Batch Pricing',
  description:
    'Side-by-side comparison of AURAON smart plugs, wall switches, kinetic doorbells, and in-wall/DIN relays with protocols, certifications, and wholesale batch pricing.',
  alternates: { canonical: `${SITE_URL}/compare` },
};

export default async function ComparePage() {
  const products = await fetchProducts();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-14">
        <div className="mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0071e3]">
            Complete Specification Matrix
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-[#1d1d1f] mt-1">
            Compare Hardware Models
          </h1>
          <p className="text-sm text-[#6e6e73] mt-2 max-w-2xl">
            Compare categories, supported protocols, certifications, available specifications, and tiered wholesale starting prices.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-black/8 bg-white">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-black/8">
                <th className="py-4 px-4 font-semibold">Model &amp; SKU</th>
                <th className="py-4 px-4 font-semibold">Category</th>
                <th className="py-4 px-4 font-semibold">Protocols</th>
                <th className="py-4 px-4 font-semibold">Certifications</th>
                <th className="py-4 px-4 font-semibold">Specs</th>
                <th className="py-4 px-4 font-semibold">Batch Price From</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {products.map((p) => {
                const lowest = getLowestPriceTier(p);
                return (
                  <tr key={p.id} className="hover:bg-[#f5f5f7]/50">
                    <td className="py-4 px-4">
                      <Link
                        href={`/products/${p.id}`}
                        className="font-semibold text-[#0071e3] hover:underline block"
                      >
                        {p.title}
                      </Link>
                      <span className="font-mono text-[11px] text-[#6e6e73]">
                        {(p.skus || []).map((v) => v.skuCode).join(' / ')}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-[#1d1d1f]">{p.categoryName}</td>
                    <td className="py-4 px-4 text-[#6e6e73]">
                      {(p.protocols || []).map((pr) => pr.name).join(', ')}
                    </td>
                    <td className="py-4 px-4 text-[#6e6e73]">
                      {(p.certifications || []).map((c) => c.name).join(', ')}
                    </td>
                    <td className="py-4 px-4 text-[#1d1d1f]">{p.skus?.length || 0}</td>
                    <td className="py-4 px-4 font-semibold text-[#1d1d1f]">
                      {lowest
                        ? `${formatMoney(lowest.unitPrice, lowest.currency)} (${lowest.minQty}+ pcs)`
                        : 'Request Quote'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </div>
  );
}
