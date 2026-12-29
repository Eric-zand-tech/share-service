'use client';

import { useState } from 'react';
import { Film } from 'lucide-react';
import { API_BASE } from '@/lib/api';
import { getVisualTypeByCategory, type Product } from '@/lib/types';
import { ProductVisual } from './ProductVisual';

function resolveMediaUrl(url: string): string {
  return url.startsWith('http') || url.startsWith('/images/') ? url : `${API_BASE}${url}`;
}

export function ProductMediaGallery({ product }: { product: Product }) {
  const images = (product.images || []).slice(0, 9);
  const video = product.video;
  const hasVideo = Boolean(video && video.url);
  const [activeIdx, setActiveIdx] = useState<number>(0); // 0..images.length-1, or -1 for video

  const showingVideo = activeIdx === -1 && hasVideo;
  const activeImage = images[Math.min(activeIdx, Math.max(0, images.length - 1))];

  return (
    <div className="space-y-4">
      {/* Main Media Stage — Standard <figure>, itemProp="image", alt & aria-label */}
      <figure
        className="rounded-3xl bg-[#f5f5f7] p-6 sm:p-10 border border-black/5 min-h-[340px] flex items-center justify-center overflow-hidden m-0"
        data-alt-source={
          showingVideo
            ? video?.altSource || product.altSource || undefined
            : activeImage?.altSource || product.altSource || undefined
        }
      >
        {showingVideo && video ? (
          <video
            src={resolveMediaUrl(video.url)}
            controls
            playsInline
            title={video.altSource || product.title}
            aria-label={video.altSource || product.title}
            data-alt-source={video.altSource || undefined}
            className="w-full max-h-80 rounded-2xl bg-black"
          />
        ) : activeImage ? (
          <img
            src={resolveMediaUrl(activeImage.url)}
            alt={activeImage.altSource || product.altSource || product.title}
            title={activeImage.altSource || product.title}
            itemProp="image"
            data-alt-source={activeImage.altSource || undefined}
            className="w-full h-72 sm:h-80 object-contain rounded-2xl"
          />
        ) : (
          <ProductVisual
            type={getVisualTypeByCategory(product.categoryName)}
            market="GLOBAL"
            className="w-full h-72 sm:h-80"
          />
        )}
      </figure>

      {/* Thumbnail Strip (up to 9 images + 1 video; every item embeds its own AI alt_source in HTML attributes) */}
      {(images.length > 1 || hasVideo) && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={img.id || `${img.url}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`w-16 h-16 rounded-2xl bg-[#f5f5f7] p-1.5 border shrink-0 overflow-hidden transition cursor-pointer ${
                activeIdx === idx
                  ? 'border-[#0071e3] ring-2 ring-[#0071e3]/30'
                  : 'border-black/10 hover:border-black/30'
              }`}
            >
              <img
                src={resolveMediaUrl(img.url)}
                alt={img.altSource || `${product.title} view ${idx + 1}`}
                data-alt-source={img.altSource || undefined}
                className="w-full h-full object-contain rounded-lg"
              />
            </button>
          ))}

          {hasVideo && video && (
            <button
              type="button"
              onClick={() => setActiveIdx(-1)}
              aria-label={video.altSource || `${product.title} product video`}
              data-alt-source={video.altSource || undefined}
              className={`w-16 h-16 rounded-2xl bg-[#1d1d1f] text-white border shrink-0 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                showingVideo
                  ? 'border-[#0071e3] ring-2 ring-[#0071e3]/40'
                  : 'border-black/10 hover:opacity-90'
              }`}
            >
              <Film className="w-5 h-5" />
              <span className="text-[10px] font-semibold">Video</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
