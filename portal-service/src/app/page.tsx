import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ChevronRight, Cpu, Wifi, Zap } from 'lucide-react';
import { fetchProducts, SITE_URL } from '@/lib/api';
import { formatMoney, getLowestPriceTier, type Product } from '@/lib/types';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'AURAON — Local-First Smart Home Hardware (Plugs, Switches, Doorbells & Relays)',
  description:
    'Factory-direct smart plugs, shallow no-neutral wall switches, battery-free kinetic wireless doorbells, and universal 110–240V in-wall & DIN-rail relays with Matter 1.3, Thread, Zigbee 3.0 & local MQTT.',
  alternates: { canonical: `${SITE_URL}/` },
};

function findProduct(products: Product[], id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

export default async function HomePage() {
  const products = await fetchProducts();

  const relayMini = findProduct(products, 1);
  const dinPro = findProduct(products, 2);
  const plugPro = findProduct(products, 3);
  const switchS1 = findProduct(products, 4);
  const doorbellK1 = findProduct(products, 5);

  const relayPrice = relayMini ? getLowestPriceTier(relayMini) : null;
  const dinPrice = dinPro ? getLowestPriceTier(dinPro) : null;
  const plugPrice = plugPro ? getLowestPriceTier(plugPro) : null;
  const switchPrice = switchS1 ? getLowestPriceTier(switchS1) : null;
  const doorbellPrice = doorbellK1 ? getLowestPriceTier(doorbellK1) : null;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Subtle Apple-style top ribbon */}
      <div className="bg-[#f5f5f7] border-b border-black/[0.04] text-center py-2.5 px-4 text-[12px] text-[#1d1d1f]">
        <span>
          Factory-direct OEM / ODM smart home hardware with Matter 1.3, Thread, Zigbee 3.0 &amp; 100% Local MQTT.{' '}
        </span>
        <Link href="/catalog" className="text-[#0071e3] hover:underline inline-flex items-center">
          Explore wholesale pricing <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <main className="flex-1 space-y-3 bg-white">
        {/* ============================================================
            BILLBOARD 1 — FULL-BLEED PURE BLACK HERO (AURAON Relay 1PM Mini)
           ============================================================ */}
        <section className="relative w-full bg-black text-[#f5f5f7] overflow-hidden">
          <div className="max-w-[980px] mx-auto px-4 pt-14 sm:pt-20 pb-6 text-center relative z-10">
            <h1 className="text-[40px] sm:text-[56px] font-semibold tracking-[-0.03em] leading-[1.06] text-white">
              Relay 1PM Mini
            </h1>
            <p className="text-[19px] sm:text-[26px] font-normal tracking-[-0.015em] text-[#f5f5f7]/90 mt-2">
              16A universal in-wall power. Vanishes behind any switch.
            </p>
            <p className="text-[13px] sm:text-[14px] text-[#86868b] mt-2">
              110–240V AC · Matter 1.3 · Local MQTT
              {relayPrice ? ` · From ${formatMoney(relayPrice.unitPrice, relayPrice.currency)}/pc` : ''}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3.5">
              <Link
                href={`/products/${relayMini?.id ?? 1}`}
                className="apple-pill-primary px-5 py-2.5 text-[14px] sm:text-[15px]"
              >
                Learn more
              </Link>
              <Link
                href="/catalog?categoryId=4"
                className="apple-pill-outline-dark px-5 py-2.5 text-[14px] sm:text-[15px]"
              >
                Explore Relays
              </Link>
            </div>
          </div>

          <Link
            href={`/products/${relayMini?.id ?? 1}`}
            className="block max-w-[1120px] mx-auto px-4 pb-8 sm:pb-12 group"
          >
            <img
              src="/images/products/relay-1pm-mini.jpg"
              alt={
                relayMini?.altSource ||
                'AURAON Relay 1PM Mini ultra-compact 16A Matter 1.3 in-wall smart relay studio render'
              }
              className="w-full max-h-[460px] object-contain mx-auto group-hover:scale-[1.015] transition-transform duration-500"
            />
          </Link>
        </section>

        {/* ============================================================
            BILLBOARD 2 — FULL-BLEED APPLE LIGHT GRAY HERO (AURAON Pro 2PM DIN)
           ============================================================ */}
        <section className="relative w-full bg-[#f5f5f7] text-[#1d1d1f] overflow-hidden">
          <div className="max-w-[980px] mx-auto px-4 pt-14 sm:pt-20 pb-4 text-center relative z-10">
            <h2 className="text-[40px] sm:text-[56px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#1d1d1f]">
              Pro 2PM DIN-Rail
            </h2>
            <p className="text-[19px] sm:text-[26px] font-normal tracking-[-0.015em] text-[#1d1d1f]/85 mt-2">
              Dual 16A. Wired Ethernet LAN. Built for breaker panels.
            </p>
            <p className="text-[13px] sm:text-[14px] text-[#6e6e73] mt-2">
              35mm EN 60715 DIN · RJ45 Ethernet · Matter 1.3 · ±1% Metering
              {dinPrice ? ` · From ${formatMoney(dinPrice.unitPrice, dinPrice.currency)}/pc` : ''}
            </p>

            <div className="mt-6 flex items-center justify-center gap-3.5">
              <Link
                href={`/products/${dinPro?.id ?? 2}`}
                className="apple-pill-primary px-5 py-2.5 text-[14px] sm:text-[15px]"
              >
                Learn more
              </Link>
              <Link
                href="/compare"
                className="apple-pill-outline-blue px-5 py-2.5 text-[14px] sm:text-[15px]"
              >
                Compare models
              </Link>
            </div>
          </div>

          <Link
            href={`/products/${dinPro?.id ?? 2}`}
            className="block max-w-[1120px] mx-auto px-4 pb-8 sm:pb-12 group"
          >
            <img
              src="/images/products/pro-2pm-din.jpg"
              alt={
                dinPro?.altSource ||
                'AURAON Pro 2PM DIN-Rail dual 16A Ethernet smart relay studio render'
              }
              className="w-full max-h-[440px] object-contain mx-auto group-hover:scale-[1.015] transition-transform duration-500"
            />
          </Link>
        </section>

        {/* ============================================================
            2-UP PROMO GRID — APPLE SIGNATURE 50/50 TILES WITH 12PX GUTTER
           ============================================================ */}
        <section className="px-0 sm:px-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Tile 1 — Plug Pro Matter (Light) */}
            <div className="bg-[#f5f5f7] text-[#1d1d1f] flex flex-col justify-between overflow-hidden min-h-[540px] sm:min-h-[580px]">
              <div className="px-6 pt-12 sm:pt-14 text-center">
                <h3 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.08]">
                  Plug Pro Matter
                </h3>
                <p className="text-[17px] sm:text-[19px] text-[#1d1d1f]/80 mt-1.5">
                  Precision energy metering. EU, UK &amp; US SKUs.
                </p>
                <p className="text-[12px] text-[#6e6e73] mt-1">
                  16A Schuko · 13A BS 1363 Fused · Matter 1.3
                  {plugPrice ? ` · From ${formatMoney(plugPrice.unitPrice, plugPrice.currency)}` : ''}
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <Link
                    href={`/products/${plugPro?.id ?? 3}`}
                    className="apple-pill-primary px-4 py-2 text-[13px]"
                  >
                    Learn more
                  </Link>
                  <Link
                    href="/catalog?categoryId=1"
                    className="apple-pill-outline-blue px-4 py-2 text-[13px]"
                  >
                    View SKUs
                  </Link>
                </div>
              </div>
              <Link href={`/products/${plugPro?.id ?? 3}`} className="px-6 pb-8 pt-4 group">
                <img
                  src="/images/products/plug-pro-matter.jpg"
                  alt={plugPro?.altSource || 'AURAON Plug Pro Matter energy-metering smart plug'}
                  className="w-full max-h-[320px] object-contain mx-auto group-hover:scale-[1.02] transition-transform duration-500"
                />
              </Link>
            </div>

            {/* Tile 2 — Tactile Switch S1 (Light) */}
            <div className="bg-[#f5f5f7] text-[#1d1d1f] flex flex-col justify-between overflow-hidden min-h-[540px] sm:min-h-[580px]">
              <div className="px-6 pt-12 sm:pt-14 text-center">
                <h3 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.08]">
                  Tactile Switch S1
                </h3>
                <p className="text-[17px] sm:text-[19px] text-[#1d1d1f]/80 mt-1.5">
                  Matte frosted glass. Neutral &amp; No-Neutral.
                </p>
                <p className="text-[12px] text-[#6e6e73] mt-1">
                  Decoupled Smart Bulb Mode · Zigbee 3.0 &amp; Thread
                  {switchPrice ? ` · From ${formatMoney(switchPrice.unitPrice, switchPrice.currency)}` : ''}
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <Link
                    href={`/products/${switchS1?.id ?? 4}`}
                    className="apple-pill-primary px-4 py-2 text-[13px]"
                  >
                    Learn more
                  </Link>
                  <Link
                    href="/catalog?categoryId=2"
                    className="apple-pill-outline-blue px-4 py-2 text-[13px]"
                  >
                    View Switches
                  </Link>
                </div>
              </div>
              <Link href={`/products/${switchS1?.id ?? 4}`} className="px-6 pb-8 pt-4 group">
                <img
                  src="/images/products/switch-s1.jpg"
                  alt={switchS1?.altSource || 'AURAON Tactile Switch S1 matte frosted glass smart wall switch'}
                  className="w-full max-h-[320px] object-contain mx-auto group-hover:scale-[1.02] transition-transform duration-500"
                />
              </Link>
            </div>

            {/* Tile 3 — Kinetic Doorbell K1 (Pure Black) */}
            <div className="bg-black text-[#f5f5f7] flex flex-col justify-between overflow-hidden min-h-[540px] sm:min-h-[580px]">
              <div className="px-6 pt-12 sm:pt-14 text-center">
                <h3 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.08] text-white">
                  Kinetic Doorbell K1
                </h3>
                <p className="text-[17px] sm:text-[19px] text-[#f5f5f7]/85 mt-1.5">
                  Zero batteries. Forever powered by a press.
                </p>
                <p className="text-[12px] text-[#86868b] mt-1">
                  IP65 Outdoor · 300m Sub-GHz RF 868MHz · Matter Chime
                  {doorbellPrice ? ` · From ${formatMoney(doorbellPrice.unitPrice, doorbellPrice.currency)}` : ''}
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <Link
                    href={`/products/${doorbellK1?.id ?? 5}`}
                    className="apple-pill-primary px-4 py-2 text-[13px]"
                  >
                    Learn more
                  </Link>
                  <Link
                    href="/catalog?categoryId=3"
                    className="apple-pill-outline-dark px-4 py-2 text-[13px]"
                  >
                    View Doorbells
                  </Link>
                </div>
              </div>
              <Link href={`/products/${doorbellK1?.id ?? 5}`} className="px-6 pb-8 pt-4 group">
                <img
                  src="/images/products/doorbell-k1.jpg"
                  alt={doorbellK1?.altSource || 'AURAON Kinetic Doorbell K1 battery-free wireless doorbell kit'}
                  className="w-full max-h-[320px] object-contain mx-auto group-hover:scale-[1.02] transition-transform duration-500"
                />
              </Link>
            </div>

            {/* Tile 4 — Local-First Architecture & Protocol Finder (Dark Pro) */}
            <div className="bg-[#161617] text-[#f5f5f7] flex flex-col justify-between overflow-hidden min-h-[540px] sm:min-h-[580px] p-8 sm:p-12">
              <div className="text-center max-w-md mx-auto pt-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2997ff]">
                  Local-First Engineering
                </span>
                <h3 className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.025em] leading-[1.08] text-white mt-2">
                  No cloud required.
                </h3>
                <p className="text-[16px] sm:text-[18px] text-[#a1a1a6] mt-2 leading-relaxed">
                  Sub-15ms LAN response across Apple Home, Home Assistant, Google Home &amp; local MQTT.
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <Link href="/finder" className="apple-pill-primary px-4 py-2 text-[13px]">
                    Hardware Finder
                  </Link>
                  <Link href="/guides/protocols" className="apple-pill-outline-dark px-4 py-2 text-[13px]">
                    Protocol Guide
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-10">
                <div className="rounded-2xl bg-white/[0.05] border border-white/[0.08] p-4">
                  <Cpu className="w-5 h-5 text-[#2997ff] mb-2.5" />
                  <div className="text-sm font-semibold text-white">ESP32-C6</div>
                  <p className="text-[11px] text-[#a1a1a6] mt-1 leading-relaxed">
                    Matter 1.3 + simultaneous local MQTT &amp; HTTP RPC.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/[0.05] border border-white/[0.08] p-4">
                  <Wifi className="w-5 h-5 text-[#30d158] mb-2.5" />
                  <div className="text-sm font-semibold text-white">5 Protocols</div>
                  <p className="text-[11px] text-[#a1a1a6] mt-1 leading-relaxed">
                    Wi-Fi, Thread, Zigbee 3.0, 868MHz RF &amp; RJ45 LAN.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/[0.05] border border-white/[0.08] p-4">
                  <Zap className="w-5 h-5 text-[#ff9f0a] mb-2.5" />
                  <div className="text-sm font-semibold text-white">UL94 V-0</div>
                  <p className="text-[11px] text-[#a1a1a6] mt-1 leading-relaxed">
                    95°C thermal cutoff, CE, UKCA, TÜV GS &amp; BS 1363.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            FULL HARDWARE LINEUP & OEM SOURCING STRIP
           ============================================================ */}
        <section className="max-w-[1120px] mx-auto px-4 sm:px-6 pt-16 pb-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#1d1d1f]">
                Complete Wholesale Lineup.
              </h2>
              <p className="text-sm text-[#6e6e73] mt-1">
                Factory-direct batch procurement tiers at 100 / 500 / 1,000+ units.
              </p>
            </div>
            <Link
              href="/catalog"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-[#0071e3] hover:underline"
            >
              View all {products.length} models <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {products.map((product) => {
              const lowest = getLowestPriceTier(product);
              const cover = product.images?.[0];
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="group rounded-3xl bg-[#f5f5f7] p-5 flex flex-col justify-between hover:bg-[#ececf0] transition"
                >
                  <div>
                    <div className="h-36 flex items-center justify-center mb-4 overflow-hidden rounded-2xl bg-white/80 p-2">
                      {cover ? (
                        <img
                          src={cover.url}
                          alt={cover.altSource || product.altSource || product.title}
                          data-alt-source={cover.altSource || undefined}
                          className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-300"
                        />
                      ) : null}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                      {product.categoryName}
                    </div>
                    <h3 className="text-[15px] font-semibold text-[#1d1d1f] mt-0.5 group-hover:text-[#0071e3] transition">
                      {product.title}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1d1d1f]">
                      {lowest ? `From ${formatMoney(lowest.unitPrice, lowest.currency)}` : 'Quote'}
                    </span>
                    <span className="text-[#0071e3] font-medium">Specs →</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* OEM Trust Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-12">
            {[
              { title: 'Lab Certified', desc: 'CE, UKCA, BS 1363, TÜV GS & CSA Matter 1.3.' },
              { title: 'Tiered Pricing', desc: 'Transparent FOB pricing at 100 / 500 / 1,000+ pcs.' },
              { title: 'OEM / ODM Ready', desc: 'Custom laser logo, packaging & white-label firmware.' },
              { title: '48h Eval Kits', desc: 'Engineering samples dispatched directly.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-[#f5f5f7] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1d1d1f]">
                  <CheckCircle2 className="w-4 h-4 text-[#0071e3]" />
                  {item.title}
                </div>
                <p className="text-[11px] text-[#6e6e73] mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
