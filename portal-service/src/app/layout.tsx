import type { Metadata } from 'next';
import './globals.css';
import { JsonLd } from '@/components/JsonLd';
import { FloatingContactDock } from '@/components/FloatingContactDock';
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/api';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'AURAON — Local-First Smart Home Hardware Manufacturer',
    template: '%s | AURAON Smart Home',
  },
  description:
    'Apple-grade minimalist smart plugs, no-neutral wall switches, battery-free kinetic wireless doorbells, and universal 110–240V in-wall & DIN-rail relays with Matter 1.3, Thread, Zigbee 3.0 & local MQTT.',
  openGraph: {
    type: 'website',
    siteName: 'AURAON Smart Home',
    locale: 'en_US',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#1d1d1f] antialiased">
        <JsonLd data={[buildOrganizationJsonLd(), buildWebSiteJsonLd()]} />
        {children}
        <FloatingContactDock />
      </body>
    </html>
  );
}
