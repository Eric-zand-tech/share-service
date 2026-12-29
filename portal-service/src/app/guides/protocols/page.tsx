import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { buildFaqJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Smart Home Protocols Explained: Matter 1.3 vs Thread vs Zigbee 3.0 vs RF 868MHz & Local MQTT',
  description:
    'Technical buying guide comparing Matter over Wi-Fi, Matter over Thread, Zigbee 3.0, Sub-GHz RF 868MHz kinetic doorbells, and local MQTT/HTTP RPC for EU and UK smart homes.',
  alternates: { canonical: `${SITE_URL}/guides/protocols` },
};

const FAQS = [
  {
    question: 'Which smart home protocol is best for smart plugs and in-wall relays?',
    answer:
      'For single-room or hub-free setups, Matter 1.3 over Wi-Fi with local MQTT (such as AURAON Plug S Matter and Relay Mini Gen3) is ideal because it works natively with Apple Home, Home Assistant, Google Home, and Alexa without extra hubs. For 30+ devices or weak Wi-Fi zones, Zigbee 3.0 plugs act as mesh repeaters.',
  },
  {
    question: 'What protocol do battery-free wireless doorbells use?',
    answer:
      'Battery-free kinetic wireless doorbells use Sub-GHz RF 868MHz (in Europe and the UK) between the outdoor push button and the indoor plug-in chime. 868MHz penetrates brick walls up to 300m using micro-joules of kinetic energy, while the indoor chime bridges rings over Wi-Fi/Matter/MQTT.',
  },
  {
    question: 'Why does local MQTT / HTTP RPC matter if a device already supports Matter?',
    answer:
      'While Matter provides cross-ecosystem interoperability across Apple Home, Alexa, and Google Home, local MQTT and HTTP/WebSocket RPC unlock advanced features like high-frequency power metering, detached switch triggers, and on-device scripting in Home Assistant with zero cloud dependency.',
  },
];

export default function ProtocolsGuidePage() {
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: 'Smart Home Protocols Explained: Matter 1.3, Thread, Zigbee 3.0, RF 868MHz & Local MQTT',
    description: metadata.description,
    url: `${SITE_URL}/guides/protocols`,
    author: { '@type': 'Organization', name: 'AURAON Smart Home Engineering' },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <JsonLd data={[articleLd, buildFaqJsonLd(FAQS)]} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-14 space-y-12">
        <header>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0071e3]">
            Engineering Reference · GEO Pillar Guide
          </span>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f] mt-2">
            Smart Home Protocols Explained.
          </h1>
          <p className="text-base sm:text-lg text-[#6e6e73] mt-4 leading-relaxed">
            <strong>Quick Answer:</strong> Choose <strong>Matter over Wi-Fi + Local MQTT</strong> for hub-free smart plugs and in-wall relays; <strong>Matter over Thread</strong> or <strong>Zigbee 3.0</strong> for whole-home wall switches and mesh repeaters; <strong>Sub-GHz RF 868MHz + Kinetic</strong> for battery-free outdoor doorbells; and <strong>Wired Ethernet + MQTT</strong> for metal DIN-rail breaker panels.
          </p>
        </header>

        <section className="overflow-x-auto rounded-3xl border border-black/8 bg-white">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#f5f5f7] text-[#1d1d1f] border-b border-black/8">
                <th className="py-3.5 px-4 font-semibold">Protocol</th>
                <th className="py-3.5 px-4 font-semibold">Frequency</th>
                <th className="py-3.5 px-4 font-semibold">Hub Needed</th>
                <th className="py-3.5 px-4 font-semibold">Primary AURAON Product</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-[#6e6e73]">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1d1d1f]">Matter 1.3 over Wi-Fi</td>
                <td className="py-3.5 px-4">2.4GHz</td>
                <td className="py-3.5 px-4">No</td>
                <td className="py-3.5 px-4">Plug S Matter, Relay Mini Gen3</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1d1d1f]">Matter over Thread</td>
                <td className="py-3.5 px-4">2.4GHz (802.15.4)</td>
                <td className="py-3.5 px-4">Thread Border Router</td>
                <td className="py-3.5 px-4">Switch One (EU 60mm / UK 25mm)</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1d1d1f]">Zigbee 3.0</td>
                <td className="py-3.5 px-4">2.4GHz (802.15.4)</td>
                <td className="py-3.5 px-4">Zigbee Coordinator</td>
                <td className="py-3.5 px-4">Plug Z3 Mesh Router</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1d1d1f]">Sub-GHz RF Kinetic</td>
                <td className="py-3.5 px-4">868MHz (EU/UK)</td>
                <td className="py-3.5 px-4">No (Chime Bridges Wi-Fi)</td>
                <td className="py-3.5 px-4">Bell Air Kinetic Doorbell</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1d1d1f]">Ethernet + Local MQTT</td>
                <td className="py-3.5 px-4">Wired RJ45</td>
                <td className="py-3.5 px-4">No</td>
                <td className="py-3.5 px-4">Relay DIN 2PM Pro</td>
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
          <Link href="/finder" className="apple-pill-primary px-6 py-3 text-sm">
            Launch 3-Step Protocol Finder
          </Link>
          <Link href="/catalog" className="apple-pill-secondary px-6 py-3 text-sm">
            Browse Hardware Catalog
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
