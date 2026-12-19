"use client";

import { useState } from "react";
import { ProductImage, resolveMediaUrl } from "../../lib/api";

export function ImageZoom({
  images,
  productName,
}: {
  images: ProductImage[];
  productName: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const current = images[activeIdx] || images[0];
  const src = resolveMediaUrl(current?.image);

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setZoomed((z) => !z)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setOrigin({ x, y });
        }}
        onMouseLeave={() => setZoomed(false)}
        aria-label={zoomed ? "Zoom out product image" : "Zoom in product image"}
        className="relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden border border-clay/20 bg-ivory"
      >
        {src ? (
          <img
            src={src}
            alt={current?.alt || productName}
            style={{
              transformOrigin: `${origin.x}% ${origin.y}%`,
              transform: zoomed ? "scale(1.85)" : "scale(1)",
            }}
            className="h-full w-full object-cover transition-transform duration-200"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-xl text-walnut">
            {productName}
          </div>
        )}
      </button>

      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((img, idx) => {
            const thumb = resolveMediaUrl(img.image);
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`View image ${idx + 1}`}
                className={`aspect-square w-20 overflow-hidden border ${
                  idx === activeIdx
                    ? "border-espresso ring-1 ring-espresso"
                    : "border-clay/30 opacity-75 hover:opacity-100"
                }`}
              >
                {thumb && (
                  <img
                    src={thumb}
                    alt={img.alt || `${productName} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
