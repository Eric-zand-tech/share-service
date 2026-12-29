'use client';

import { useState } from 'react';
import { Check, Layers, Mail, Package, ShieldCheck } from 'lucide-react';
import { formatMoney, type Product } from '@/lib/types';
import { ProductInquiryForm } from '@/components/ProductInquiryForm';

export function ProductConfigurator({ product }: { product: Product }) {
  const skus = product.skus || [];
  const [selectedSkuIdx, setSelectedSkuIdx] = useState(0);
  const [showInquiry, setShowInquiry] = useState(false);

  const activeSku = skus[selectedSkuIdx] || null;
  const tiers = activeSku?.priceTiers || [];
  const activeMoq = tiers.length > 0 ? Math.min(...tiers.map((t) => t.minQty)) : 100;

  return (
    <div className="space-y-6">
      {/* 1. SKU Code Selector */}
      {skus.length > 0 && (
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73] mb-2.5 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#0071e3]" />
            1. Select SKU ({skus.length} Options)
          </div>
          <div className="space-y-2">
            {skus.map((s, idx) => {
              const active = idx === selectedSkuIdx;
              const lowestTier = s.priceTiers?.length
                ? s.priceTiers[s.priceTiers.length - 1]
                : null;
              const minTierQty = s.priceTiers?.length
                ? Math.min(...s.priceTiers.map((t) => t.minQty))
                : 100;
              return (
                <button
                  key={s.id || s.skuCode}
                  type="button"
                  onClick={() => setSelectedSkuIdx(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                    active
                      ? 'border-[#0071e3] bg-[#0071e3]/5 ring-1 ring-[#0071e3]'
                      : 'border-black/10 bg-white hover:border-black/25'
                  }`}
                >
                  <div>
                    <div itemProp="sku" className="text-sm font-mono font-semibold text-[#1d1d1f]">
                      {s.skuCode}
                    </div>
                    <div className="text-[11px] text-[#6e6e73] mt-0.5">
                      <abbr title="Minimum Order Quantity" className="no-underline">MOQ</abbr>{' '}
                      <data value={minTierQty}>{minTierQty}</data> pcs
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {lowestTier && (
                      <span className="text-xs font-semibold text-[#0071e3]">
                        From{' '}
                        <data value={lowestTier.unitPrice}>
                          {formatMoney(lowestTier.unitPrice, lowestTier.currency)}
                        </data>
                      </span>
                    )}
                    {active && <Check className="w-4 h-4 text-[#0071e3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Batch / Tiered Wholesale Pricing Ladder */}
      {tiers.length > 0 && (
        <div className="rounded-3xl bg-[#f5f5f7] p-5 border border-black/5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1d1d1f]">
              Batch Procurement Pricing
            </span>
            <span className="text-[11px] font-mono text-[#6e6e73]">{activeSku?.skuCode}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {tiers.map((t) => (
              <div
                key={t.id || `${t.minQty}-${t.unitPrice}`}
                className="rounded-2xl bg-white p-3.5 border border-black/8"
              >
                <div className="text-[11px] font-medium text-[#6e6e73]">
                  {t.maxQty
                    ? `${t.minQty.toLocaleString()} – ${t.maxQty.toLocaleString()} pcs`
                    : `${t.minQty.toLocaleString()}+ pcs`}
                </div>
                <data
                  value={t.unitPrice}
                  className="block text-xl font-semibold tracking-tight text-[#1d1d1f] mt-1"
                >
                  {formatMoney(t.unitPrice, t.currency)}
                </data>
                <div className="text-[10px] text-[#86868b]">
                  per unit · <abbr title="Free On Board" className="no-underline">FOB</abbr>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Multi-Product Email Inquiry CTA & Shared Form */}
      <div className="pt-2 space-y-4">
        {!showInquiry ? (
          <button
            type="button"
            onClick={() => setShowInquiry(true)}
            className="apple-pill-primary w-full py-4 text-sm sm:text-base cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            Email Us for Wholesale Quote (Multi-Product)
          </button>
        ) : (
          <div className="rounded-3xl bg-white p-5 border border-black/10 shadow-sm space-y-3">
            <div className="font-semibold text-sm text-[#1d1d1f]">
              Send Wholesale Inquiry Email
            </div>
            <ProductInquiryForm
              initialProductIds={[product.id]}
              fallbackProducts={[product]}
              onCancel={() => setShowInquiry(false)}
              onDone={() => setShowInquiry(false)}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 text-[11px] text-[#6e6e73] pt-1">
          <div className="flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-[#0071e3] shrink-0" />
            <span>
              <abbr title="Minimum Order Quantity" className="no-underline">MOQ</abbr> from{' '}
              <data value={activeMoq}>{activeMoq}</data> pcs
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0071e3] shrink-0" />
            <span>
              <abbr title="Original Equipment Manufacturer" className="no-underline">OEM</abbr> /{' '}
              <abbr title="Original Design Manufacturer" className="no-underline">ODM</abbr> Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
