import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { buildFaqJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/api';

export const metadata: Metadata = {
  title: 'EU vs UK Smart Home Hardware: Why Type F Schuko & BS 1363 Are Distinct SKUs',
  description:
    'Complete electrical comparison of EU Type F 16A Schuko vs UK BS 1363 13A fused smart plugs, 60mm EU flush boxes vs 25mm UK BS 4662 No-Neutral switch boxes, and CE vs UKCA certifications.',
  alternates: { canonical: `${SITE_URL}/guides/eu-vs-uk` },
};

const FAQS = [
  {
    question: 'Can I use an EU Type F smart plug in the UK with a travel adapter?',
    answer:
      'No. Never use a travel adapter on a high-current smart plug. UK sockets operate on 32A ring finals and rely on the integrated 13A BS 1362 cartridge fuse inside a proper UK BS 1363 plug. Always order our dedicated UK SKU (UKCA & BS 1363 certified).',
  },
  {
    question: 'Why are UK smart wall switches built differently from EU smart switches?',
    answer:
      'Most UK residential lighting circuits use a ceiling-rose loop-in topology with no neutral wire at the switch and shallow 25mm BS 4662 back boxes (60.3mm screw centers). AURAON Switch One UK uses a 21mm shallow chassis and No-Neutral circuitry specifically for UK walls.',
  },
];

export default function EuVsUkGuidePage() {
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'EU vs UK Smart Home Hardware Standards: Schuko 16A vs BS 1363 13A & Wall Box Guide',
    description: metadata.description,
    url: `${SITE_URL}/guides/eu-vs-uk`,
    author: { '@type': 'Organization', name: 'AURAON Smart Home Engineering' },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <JsonLd data={[articleLd, buildFaqJsonLd(FAQS)]} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-14 space-y-12">
        <header>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0071e3]">
            Regional Electrical Compliance · EU vs UK
          </span>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f] mt-2">
            Why EU and UK Are Distinct Products.
          </h1>
          <p className="text-base sm:text-lg text-[#6e6e73] mt-4 leading-relaxed">
            <strong>Quick Answer:</strong> Continental Europe uses <strong>Type F Schuko (CEE 7/7, 16A / 3680W, CE)</strong> and <strong>60mm round flush boxes</strong>, while the United Kingdom uses <strong>BS 1363 Type G (13A BS 1362 Fused / 2990W, UKCA)</strong> and <strong>shallow 25mm BS 4662 No-Neutral back boxes</strong>. AURAON engineers, certifies, and stocks EU and UK hardware as completely separate SKUs.
          </p>
        </header>

        <section className="overflow-x-auto rounded-3xl border border-black/8 bg-white">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-black/8">
                <th className="py-4 px-5 font-semibold">Specification</th>
                <th className="py-4 px-5 font-semibold">EU Dedicated SKUs (€)</th>
                <th className="py-4 px-5 font-semibold">UK Dedicated SKUs (£)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-[#6e6e73]">
              <tr>
                <td className="py-3.5 px-5 font-semibold text-[#1d1d1f]">Smart Plug Geometry</td>
                <td className="py-3.5 px-5">Type F Schuko (CEE 7/7) · Side earth clips</td>
                <td className="py-3.5 px-5">Type G (BS 1363) · 3-pin shuttered + 13A BS 1362 fuse</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-semibold text-[#1d1d1f]">Max Plug Load</td>
                <td className="py-3.5 px-5 font-mono text-[#1d1d1f]">16A / 3680W @ 230V</td>
                <td className="py-3.5 px-5 font-mono text-[#1d1d1f]">13A Fused / 2990W @ 230V</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-semibold text-[#1d1d1f]">Wall Switch Back Box</td>
                <td className="py-3.5 px-5">60mm Round / 86mm Flush Box (Neutral &amp; No-Neutral)</td>
                <td className="py-3.5 px-5">BS 4662 86×86mm (21mm shallow for 25mm UK boxes)</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-semibold text-[#1d1d1f]">Certifications</td>
                <td className="py-3.5 px-5">CE, RoHS, TÜV GS, EN 60669</td>
                <td className="py-3.5 px-5">UKCA, BS 1363, BS EN 60669, CE</td>
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-semibold text-[#1d1d1f]">Dispatch Warehouse</td>
                <td className="py-3.5 px-5">Frankfurt, Germany (1–3 days EU)</td>
                <td className="py-3.5 px-5">Milton Keynes, UK (Next-day DPD/Royal Mail)</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#1d1d1f]">Frequently Asked Questions</h2>
          {FAQS.map((f) => (
            <div key={f.question} className="rounded-2xl bg-[#f5f5f7] p-6">
              <h3 className="text-base font-semibold text-[#1d1d1f]">{f.question}</h3>
              <p className="text-sm text-[#6e6e73] mt-2 leading-relaxed">{f.answer}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap gap-3">
          <Link href="/catalog" className="apple-pill-primary px-6 py-3 text-sm">
            Browse Hardware Catalog
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
