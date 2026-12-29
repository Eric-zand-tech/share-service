'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { API_BASE } from '@/lib/api';
import {
  formatMoney,
  getLowestPriceTier,
  getVisualTypeByCategory,
  type Category,
  type Product,
} from '@/lib/types';
import { ProductVisual } from '@/components/ProductVisual';

export default function FinderPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [protocol, setProtocol] = useState<'matter' | 'zigbee' | 'mqtt'>('matter');
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/portal/categories`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d) && d.length > 0) {
          setCategories(d);
          setCategoryId(d[0].id);
        }
      })
      .catch(() => setCategories([]));
    fetch(`${API_BASE}/api/portal/products`)
      .then((r) => r.json())
      .then((d) => setProducts(Array.isArray(d) ? d : []))
      .catch(() => setProducts([]));
  }, []);

  const matched = products.filter(
    (p) =>
      (categoryId === null || p.categoryId === categoryId) &&
      (p.protocols || []).some((pr) => pr.code.toLowerCase() === protocol)
  );
  const displayList =
    matched.length > 0
      ? matched
      : products.filter((p) => categoryId === null || p.categoryId === categoryId);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-14">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0071e3] mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Hardware &amp; Protocol Matcher
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-[#1d1d1f]">
            Smart Home Hardware Finder
          </h1>
          <p className="text-sm sm:text-base text-[#6e6e73] mt-2">
            Select your target product category and wireless/wired protocol to match certified wholesale hardware.
          </p>
        </div>

        <div className="space-y-8 rounded-3xl bg-[#f5f5f7] p-6 sm:p-10 border border-black/5 mb-12">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73] mb-3">
              Step 1 · Product Category
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {categories.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCategoryId(opt.id)}
                  className={`p-4 rounded-2xl text-left border text-xs font-semibold transition cursor-pointer ${
                    categoryId === opt.id
                      ? 'bg-[#1d1d1f] text-white border-[#1d1d1f]'
                      : 'bg-white text-[#1d1d1f] border-black/8'
                  }`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73] mb-3">
              Step 2 · Preferred Protocol
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: 'matter', title: 'Matter 1.3', desc: 'Apple Home, Alexa, Google & Home Assistant' },
                  { id: 'zigbee', title: 'Zigbee 3.0', desc: 'Ultra-low-power mesh & Zigbee2MQTT' },
                  { id: 'mqtt', title: 'Local MQTT / LAN', desc: '100% offline local API & pro integration' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProtocol(opt.id)}
                  className={`p-4 rounded-2xl text-left border transition cursor-pointer ${
                    protocol === opt.id
                      ? 'bg-white border-[#0071e3] ring-1 ring-[#0071e3]'
                      : 'bg-white/70 border-black/8'
                  }`}
                >
                  <div className="font-semibold text-sm text-[#1d1d1f]">{opt.title}</div>
                  <div className="text-xs text-[#6e6e73] mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-[#1d1d1f] mb-5 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-[#16a34a]" />
            Matched Hardware ({displayList.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayList.map((p) => {
              const lowest = getLowestPriceTier(p);
              return (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  className="rounded-3xl bg-white border border-black/10 p-6 hover:shadow-lg transition flex flex-col justify-between"
                >
                  <div>
                    <div className="rounded-2xl bg-[#f5f5f7] p-3 mb-4">
                      <ProductVisual
                        type={getVisualTypeByCategory(p.categoryName)}
                        market="GLOBAL"
                        className="w-full h-36"
                      />
                    </div>
                    <div className="text-xs font-mono text-[#0071e3] mb-1">
                      {p.categoryName} · {p.skus?.length || 0} SKUs
                    </div>
                    <h3 className="text-lg font-semibold text-[#1d1d1f]">{p.title}</h3>
                    <p className="text-xs text-[#6e6e73] mt-1.5">{p.summary}</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-black/5 flex items-center justify-between">
                    <span className="text-base font-semibold">
                      {lowest ? `From ${formatMoney(lowest.unitPrice, lowest.currency)}` : 'Request Quote'}
                    </span>
                    <span className="apple-pill-primary px-4 py-2 text-xs">
                      View Specs <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
