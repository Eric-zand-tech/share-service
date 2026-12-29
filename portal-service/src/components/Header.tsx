'use client';

import Link from 'next/link';
import { SlidersHorizontal } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-40">
      <nav className="apple-glass border-b border-black/[0.06]">
        <div className="max-w-[1024px] mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 font-semibold tracking-tight text-[15px] text-[#1d1d1f] shrink-0"
          >
            <span className="w-5 h-5 rounded-md bg-[#1d1d1f] text-white inline-flex items-center justify-center text-[11px] font-bold">
              A
            </span>
            <span>AURAON</span>
          </Link>

          <div className="hidden md:flex items-center gap-7 text-[12px] font-normal tracking-[-0.01em] text-[#1d1d1f]/80">
            <Link href="/catalog" className="hover:text-[#1d1d1f] transition">
              Store
            </Link>
            <Link href="/catalog?categoryId=1" className="hover:text-[#1d1d1f] transition">
              Plugs
            </Link>
            <Link href="/catalog?categoryId=2" className="hover:text-[#1d1d1f] transition">
              Switches
            </Link>
            <Link href="/catalog?categoryId=3" className="hover:text-[#1d1d1f] transition">
              Doorbells
            </Link>
            <Link href="/catalog?categoryId=4" className="hover:text-[#1d1d1f] transition">
              Relays &amp; DIN
            </Link>
            <Link href="/compare" className="hover:text-[#1d1d1f] transition">
              Compare
            </Link>
            <Link href="/finder" className="hover:text-[#1d1d1f] transition">
              Finder
            </Link>
            <Link href="/guides/protocols" className="hover:text-[#1d1d1f] transition">
              Protocols
            </Link>
          </div>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3 py-1 rounded-full bg-[#1d1d1f] text-white hover:bg-[#3a3a3c] transition shrink-0"
          >
            <SlidersHorizontal className="w-3 h-3" />
            Admin
          </Link>
        </div>
      </nav>
    </header>
  );
}
