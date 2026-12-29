'use client';

import { useState } from 'react';
import { Check, Eye, Layers, ShieldCheck, X } from 'lucide-react';
import { ProductMediaGallery } from '@/components/ProductMediaGallery';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { formatMoney, type Product } from '@/lib/types';

export function AdminProductPreviewModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const skus = product.skus || [];
  const [selectedSkuIdx, setSelectedSkuIdx] = useState(0);
  const activeSku = skus[selectedSkuIdx] || null;
  const tiers = activeSku?.priceTiers || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-3xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-black/10">
        {/* Preview Top Bar */}
        <div className="h-14 px-5 bg-[#161618] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 text-xs">
            <Eye className="w-4 h-4 text-[#2997ff]" />
            <span className="font-semibold">整页前台预览（Storefront Product Page Preview）</span>
            <span className="hidden sm:inline px-2 py-0.5 rounded-full bg-white/10 text-[10px] text-[#a1a1a6]">
              实时反映当前表单中的图片、视频、SKU 阶梯价、协议证书与 Markdown 详情
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs cursor-pointer"
          >
            <X className="w-3.5 h-3.5" /> 关闭预览
          </button>
        </div>

        {/* Scrollable Storefront Page Content */}
        <div className="flex-1 overflow-y-auto bg-white">
          <article className="max-w-6xl mx-auto px-5 sm:px-8 py-8">
            {/* Breadcrumb */}
            <nav className="text-xs text-[#6e6e73] mb-6 flex items-center gap-2">
              <span>AURAON</span>
              <span>/</span>
              <span>{product.categoryName || '未选分类'}</span>
              <span>/</span>
              <span className="text-[#1d1d1f] font-medium">{product.title || '未命名商品'}</span>
            </nav>

            {/* Apple Two-Column Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-12">
              {/* Left: Media Gallery + Badges */}
              <div className="lg:col-span-7 space-y-4">
                <ProductMediaGallery product={product} />

                <div className="flex flex-wrap items-center gap-2">
                  {(product.certifications || []).map((cert) => (
                    <span
                      key={cert.id}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f5f5f7] text-xs font-semibold text-[#1d1d1f]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0071e3]" />
                      {cert.name}
                    </span>
                  ))}
                  {(product.protocols || []).map((pr) => (
                    <span
                      key={pr.id}
                      className="px-3 py-1 rounded-full bg-white border border-black/10 text-xs font-medium text-[#1d1d1f]"
                    >
                      {pr.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right: Title, Summary, SKU Selector & Price Tiers */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <h1 className="text-3xl font-semibold tracking-tight text-[#1d1d1f] leading-tight">
                    {product.title || 'Product Title Preview'}
                  </h1>
                  <p className="text-sm text-[#6e6e73] mt-2.5 leading-relaxed">
                    {product.summary || '暂无一句话简介'}
                  </p>
                </div>

                {skus.length > 0 && (
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73] mb-2 flex items-center gap-1.5">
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
                            key={`${s.skuCode}-${idx}`}
                            type="button"
                            onClick={() => setSelectedSkuIdx(idx)}
                            className={`w-full text-left px-4 py-3 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                              active
                                ? 'border-[#0071e3] bg-[#0071e3]/5 ring-1 ring-[#0071e3]'
                                : 'border-black/10 bg-white hover:border-black/25'
                            }`}
                          >
                            <div>
                              <div className="text-sm font-mono font-semibold text-[#1d1d1f]">
                                {s.skuCode || `SKU-${idx + 1}`}
                              </div>
                              <div className="text-[11px] text-[#6e6e73] mt-0.5">MOQ {minTierQty} pcs</div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {lowestTier && (
                                <span className="text-xs font-semibold text-[#0071e3]">
                                  From {formatMoney(lowestTier.unitPrice, lowestTier.currency)}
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

                {tiers.length > 0 && (
                  <div className="rounded-3xl bg-[#f5f5f7] p-4 border border-black/5">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#1d1d1f]">
                        Batch Procurement Pricing
                      </span>
                      <span className="text-[11px] font-mono text-[#6e6e73]">{activeSku?.skuCode}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {tiers.map((t, idx) => (
                        <div key={idx} className="rounded-2xl bg-white p-3 border border-black/8">
                          <div className="text-[11px] font-medium text-[#6e6e73]">
                            {t.maxQty
                              ? `${t.minQty.toLocaleString()} – ${t.maxQty.toLocaleString()} pcs`
                              : `${t.minQty.toLocaleString()}+ pcs`}
                          </div>
                          <div className="text-lg font-semibold text-[#1d1d1f] mt-1">
                            {formatMoney(t.unitPrice, t.currency)}
                          </div>
                          <div className="text-[10px] text-[#86868b]">per unit · FOB</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Markdown Rich Content */}
            {product.richContentMd && (
              <section className="rounded-3xl bg-white border border-black/8 p-6 sm:p-8 mb-8">
                <MarkdownRenderer content={product.richContentMd} />
              </section>
            )}

            {/* Certifications */}
            {product.certifications && product.certifications.length > 0 && (
              <section className="rounded-3xl bg-[#f5f5f7] p-6 border border-black/5">
                <h2 className="text-base font-semibold text-[#1d1d1f] mb-3">Compliance &amp; Certifications</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {product.certifications.map((cert) => (
                    <div key={cert.id} className="rounded-2xl bg-white p-3.5 border border-black/5">
                      <div className="font-semibold text-[#1d1d1f] flex items-center justify-between gap-2">
                        <span>{cert.name}</span>
                        {cert.certificateNo && (
                          <span className="font-mono text-[10px] text-[#6e6e73]">{cert.certificateNo}</span>
                        )}
                      </div>
                      <div className="text-[#6e6e73] mt-1">{cert.fullName}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
