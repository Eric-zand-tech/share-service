'use client';

import { useEffect } from 'react';
import { API_BASE } from '@/lib/api';

export function ProductTracker({
  productId,
}: {
  productId?: number;
}) {
  useEffect(() => {
    fetch(`${API_BASE}/api/portal/analytics/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: productId || null,
        path: typeof window !== 'undefined' ? window.location.pathname : '/',
        type: productId ? 'PRODUCT_CLICK' : 'PAGE_VIEW',
        referrer: typeof document !== 'undefined' && document.referrer ? document.referrer : 'direct',
      }),
    }).catch(() => {});
  }, [productId]);

  return null;
}
