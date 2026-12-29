'use client';

import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#f5f5f7] border-t border-black/5 text-[#6e6e73] text-xs mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-black/10">
          <div>
            <div className="font-semibold text-[#1d1d1f] mb-3">Hardware Catalog</div>
            <ul className="space-y-2">
              <li><Link href="/catalog?categoryId=1" className="hover:text-[#1d1d1f]">Smart Plugs</Link></li>
              <li><Link href="/catalog?categoryId=2" className="hover:text-[#1d1d1f]">Smart Switches</Link></li>
              <li><Link href="/catalog?categoryId=3" className="hover:text-[#1d1d1f]">Wireless Doorbells</Link></li>
              <li><Link href="/catalog?categoryId=4" className="hover:text-[#1d1d1f]">Relays &amp; DIN Breakers</Link></li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-[#1d1d1f] mb-3">Protocols &amp; Tools</div>
            <ul className="space-y-2">
              <li><Link href="/guides/protocols" className="hover:text-[#1d1d1f]">Matter / Thread / Zigbee Guide</Link></li>
              <li><Link href="/finder" className="hover:text-[#1d1d1f]">Hardware &amp; Protocol Finder</Link></li>
              <li><Link href="/compare" className="hover:text-[#1d1d1f]">Compare Hardware Models</Link></li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-[#1d1d1f] mb-3">SEO &amp; Feeds</div>
            <ul className="space-y-2">
              <li><a href="/sitemap.xml" className="hover:text-[#1d1d1f]">/sitemap.xml</a></li>
              <li><a href="/robots.txt" className="hover:text-[#1d1d1f]">/robots.txt</a></li>
              <li><a href="/llms.txt" className="hover:text-[#1d1d1f]">/llms.txt</a></li>
              <li><a href="/llms-full.txt" className="hover:text-[#1d1d1f]">/llms-full.txt</a></li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-[#1d1d1f] mb-3">Operations</div>
            <ul className="space-y-2">
              <li><Link href="/admin" className="hover:text-[#1d1d1f]">Admin Console</Link></li>
              <li><span>OEM / ODM Factory Direct</span></li>
              <li><span>Tiered Batch Sourcing</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} AURAON Smart Home. Local-First Smart Home Hardware.</p>
          <p className="font-mono text-[11px]">CE · UKCA · BS 1363 · EN 60669 · CSA Matter 1.3</p>
        </div>
      </div>
    </footer>
  );
}
