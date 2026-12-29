'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight, Mail, X } from 'lucide-react';
import { WHATSAPP_NUMBER } from '@/lib/api';
import { ProductInquiryForm } from '@/components/ProductInquiryForm';

const WHATSAPP_GREETING =
  'Hello AURAON team, I would like to inquire about your smart home hardware products.';

/**
 * Official WhatsApp glyph (Meta Brand Guidelines / Simple Icons path).
 */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.758.461 3.477 1.336 4.992L2 22l5.172-1.359a9.93 9.93 0 0 0 4.859 1.266h.004c5.512 0 9.965-4.453 9.965-9.969A9.91 9.91 0 0 0 19.08 4.9 9.903 9.903 0 0 0 12.031 2zm5.813 14.129c-.246.695-1.434 1.328-1.992 1.41-.512.074-1.176.105-1.898-.121-.438-.141-1-.324-1.719-.637-3.023-1.305-4.996-4.355-5.148-4.559-.148-.203-1.227-1.633-1.227-3.117 0-1.484.777-2.215 1.055-2.516.277-.301.602-.375.805-.375.199 0 .402.004.578.012.184.008.434-.07.68.516.25.602.852 2.082.926 2.234.074.148.125.324.023.523-.098.203-.148.328-.301.504-.148.176-.316.391-.449.527-.148.148-.305.312-.133.613.176.301.777 1.281 1.668 2.074 1.148 1.023 2.113 1.34 2.414 1.488.301.152.477.129.652-.074.176-.203.754-.879.953-1.18.203-.301.402-.25.676-.148.277.102 1.754.828 2.055.977.301.152.5.227.574.352.074.129.074.73-.172 1.426z" />
    </svg>
  );
}

function DockItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="group relative flex items-center justify-end">
      <span className="pointer-events-none absolute right-14 whitespace-nowrap rounded-full bg-[#1d1d1f]/90 px-3 py-1.5 text-[12px] font-medium text-white opacity-0 translate-x-1 shadow-md transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
        {label}
      </span>
      {children}
    </div>
  );
}

export function FloatingContactDock() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const currentProductId = useMemo(() => {
    const match = pathname?.match(/^\/products\/(\d+)/);
    return match ? Number(match[1]) : null;
  }, [pathname]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  if (pathname?.startsWith('/admin')) return null;

  const whatsappHref = WHATSAPP_NUMBER
    ? `https://web.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(WHATSAPP_GREETING)}`
    : 'https://web.whatsapp.com/';

  return (
    <>
      <aside
        aria-label="Quick Contact Actions"
        className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center"
      >
        <div className="apple-glass rounded-full p-1.5 border border-black/10 shadow-[0_10px_32px_rgba(0,0,0,0.12)] flex flex-col items-center">
          <div
            className={`flex flex-col items-center gap-1.5 transition-all duration-200 ${
              collapsed
                ? 'max-h-0 opacity-0 scale-90 overflow-hidden pointer-events-none'
                : 'max-h-40 opacity-100 scale-100 mb-1.5'
            }`}
          >
            <DockItem label="Email Inquiry">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                aria-label="Open product email inquiry"
                title="Email Inquiry"
                className="w-11 h-11 rounded-full bg-white/90 text-[#0071e3] border border-black/6 shadow-sm flex items-center justify-center transition-all duration-200 hover:bg-[#0071e3] hover:text-white hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Mail className="w-[20px] h-[20px]" strokeWidth={1.85} />
              </button>
            </DockItem>

            <DockItem label="WhatsApp Chat">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp Web"
                title="WhatsApp Web"
                className="w-11 h-11 rounded-full bg-white/90 text-[#25D366] border border-black/6 shadow-sm flex items-center justify-center transition-all duration-200 hover:bg-[#25D366] hover:text-white hover:scale-105 active:scale-95"
              >
                <WhatsAppIcon className="w-[22px] h-[22px]" />
              </a>
            </DockItem>

            <div className="w-6 h-px bg-black/10 my-0.5" />
          </div>

          <DockItem label={collapsed ? 'Expand' : 'Collapse'}>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand quick contact actions' : 'Collapse quick contact actions'}
              aria-expanded={!collapsed}
              title={collapsed ? 'Expand' : 'Collapse'}
              className="w-9 h-9 rounded-full bg-white/80 text-[#6e6e73] border border-black/6 flex items-center justify-center transition-all duration-200 hover:bg-[#f5f5f7] hover:text-[#1d1d1f] active:scale-95 cursor-pointer"
            >
              {collapsed ? (
                <ChevronLeft className="w-4 h-4" strokeWidth={2} />
              ) : (
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              )}
            </button>
          </DockItem>
        </div>
      </aside>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="floating-inquiry-title"
        >
          <div
            className="w-full sm:max-w-[540px] max-h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-white border border-black/10 shadow-[0_24px_80px_rgba(0,0,0,0.22)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-black/6">
              <div>
                <h2
                  id="floating-inquiry-title"
                  className="text-xl font-semibold tracking-[-0.02em] text-[#1d1d1f]"
                >
                  Product Inquiry
                </h2>
                <p className="text-xs text-[#6e6e73] mt-1">
                  Select one or more products and send us an email to start the conversation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close inquiry window"
                className="w-8 h-8 rounded-full bg-[#f5f5f7] text-[#6e6e73] hover:text-[#1d1d1f] hover:bg-black/10 flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5">
              <ProductInquiryForm
                initialProductIds={currentProductId ? [currentProductId] : []}
                onCancel={() => setModalOpen(false)}
                onDone={() => setModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
