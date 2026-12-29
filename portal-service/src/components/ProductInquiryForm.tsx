'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Loader2, Search, Send } from 'lucide-react';
import { fetchProducts, sendProductInquiry } from '@/lib/api';
import { formatMoney, getLowestPriceTier, type Product } from '@/lib/types';

interface ProductInquiryFormProps {
  initialProductIds?: number[];
  fallbackProducts?: Product[];
  onCancel?: () => void;
  onDone?: () => void;
}

export function ProductInquiryForm({
  initialProductIds = [],
  fallbackProducts = [],
  onCancel,
  onDone,
}: ProductInquiryFormProps) {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [loadingProducts, setLoadingProducts] = useState(fallbackProducts.length === 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>(initialProductIds);

  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetchProducts().then((list) => {
      if (!active) return;
      if (list.length > 0) setProducts(list);
      setLoadingProducts(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.categoryName || '').toLowerCase().includes(q) ||
        (p.skus || []).some((s) => s.skuCode.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  const toggleProduct = (id: number) => {
    setErrorMsg('');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setErrorMsg('Please select at least one product from the list.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const result = await sendProductInquiry({
      productIds: selectedIds,
      contactName: contactName.trim(),
      email: email.trim(),
      country: country.trim() || undefined,
      message: message.trim(),
    });
    setSubmitting(false);

    if (result.ok) {
      setSubmitted(true);
    } else {
      setErrorMsg(result.error || 'Failed to send inquiry email.');
    }
  };

  if (submitted) {
    return (
      <div className="py-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#1d1d1f]">
            Inquiry Sent
          </h3>
          <p className="text-xs text-[#6e6e73] max-w-sm mx-auto leading-relaxed">
            We received your email for{' '}
            <span className="font-medium text-[#1d1d1f]">
              {selectedIds.length} product{selectedIds.length > 1 ? 's' : ''}
            </span>{' '}
            and will reply to <span className="font-medium text-[#1d1d1f]">{email}</span> shortly.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setErrorMsg('');
              setMessage('');
            }}
            className="apple-pill-secondary px-5 py-2 text-xs cursor-pointer"
          >
            Send Another
          </button>
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="apple-pill-primary px-6 py-2 text-xs cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      {/* 1. Product Picker */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
            1. Select Products *
          </span>
          <span className="text-[11px] font-medium text-[#0071e3]">
            {selectedIds.length} selected
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#86868b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by product name, category, or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="apple-input !pl-9 !py-2"
          />
        </div>

        <div className="max-h-44 overflow-y-auto rounded-2xl bg-[#f5f5f7] p-2 space-y-1.5 border border-black/5">
          {loadingProducts ? (
            <div className="py-6 flex items-center justify-center gap-2 text-[#6e6e73]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading products...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-6 text-center text-[#6e6e73]">No matching products found.</div>
          ) : (
            filteredProducts.map((p) => {
              const checked = selectedIds.includes(p.id);
              const lowest = getLowestPriceTier(p);
              const thumb = p.images?.[0]?.url;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProduct(p.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                    checked
                      ? 'bg-white border-[#0071e3] ring-1 ring-[#0071e3]/30'
                      : 'bg-white/80 border-transparent hover:bg-white hover:border-black/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={p.title}
                        className="w-9 h-9 rounded-lg object-cover bg-[#f5f5f7] shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-[#f5f5f7] text-[#86868b] flex items-center justify-center text-[10px] font-medium shrink-0">
                        SKU
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-medium text-[#1d1d1f] truncate">{p.title}</div>
                      <div className="text-[11px] text-[#6e6e73] truncate">
                        {p.categoryName}
                        {lowest ? ` · From ${formatMoney(lowest.unitPrice, lowest.currency)}` : ''}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition ${
                      checked ? 'bg-[#0071e3] text-white' : 'border border-black/20 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" strokeWidth={2.5} />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Contact Details */}
      <div className="space-y-2.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
          2. Your Details
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            required
            placeholder="Your Name *"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="apple-input"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="apple-input"
          />
        </div>
        <input
          placeholder="Country / Region (Optional)"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="apple-input"
        />
        <textarea
          required
          rows={3}
          placeholder="Tell us what you are looking for..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="apple-input resize-none"
        />
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="apple-pill-secondary px-5 py-2.5 text-xs cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="apple-pill-primary px-6 py-2.5 text-xs cursor-pointer disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              Send Email
            </>
          )}
        </button>
      </div>
    </form>
  );
}
