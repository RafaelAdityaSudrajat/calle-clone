import {  useMemo, useState } from "react";
import type { CatalogImage } from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";

export interface ProductGalleryProps {
  productName: string;
  images: CatalogImage[];
  selectedColor: string | null;
}

export const ProductGallery = ({
  productName,
  images,
  selectedColor,
}: ProductGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

   const [prevResetKey, setPrevResetKey] = useState({
    color: selectedColor,
    name: productName,
  });
  if (
    prevResetKey.color !== selectedColor ||
    prevResetKey.name !== productName
  ) {
    setPrevResetKey({ color: selectedColor, name: productName });
    setActiveIndex(0);
  }

   const displayImages = useMemo(() => {
    if (images.length === 0) return [];
    if (!selectedColor) return images;

    const colorSpecific = images.filter((img) => img.color === selectedColor);
    const generalImages = images.filter((img) => img.color === null);
    const combined = [...colorSpecific, ...generalImages];

    // Fallback ke seluruh gambar jika warna terpilih belum memiliki foto spesifik maupun foto umum
    return combined.length > 0 ? combined : images;
  }, [images, selectedColor]);

  if (displayImages.length === 0) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl bg-gray-100 text-sm text-gray-400">
        Gambar produk belum tersedia
      </div>
    );
  }

  const safeIndex = activeIndex < displayImages.length ? activeIndex : 0;
  const activeImage = displayImages[safeIndex];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {/* Daftar Thumbnail */}
      {displayImages.length > 1 && (
        <div
          role="listbox"
          aria-label="Galeri foto produk"
          className="flex gap-2.5 overflow-x-auto pb-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pb-0"
        >
          {displayImages.map((img, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={img.id}
                type="button"
                role="option"
                aria-selected={isActive}
                aria-label={`Lihat foto ${index + 1}${img.color ? ` (${img.color})` : ""}`}
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border bg-gray-100 transition-all sm:w-full",
                  isActive
                    ? "border-gray-900 ring-1 ring-gray-900"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <img
                  src={img.url}
                  alt=""
                  loading="lazy"
                  className="object-cover size-full"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Foto Utama */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-gray-100">
        <img
          src={activeImage.url}
          alt={
            activeImage.color
              ? `${productName} - ${activeImage.color} (${safeIndex + 1})`
              : `${productName} (${safeIndex + 1})`
          }
          className="object-cover size-full"
        />

        {displayImages.length > 1 && (
          <div className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-gray-700 shadow-xs">
            {safeIndex + 1} / {displayImages.length}
          </div>
        )}
      </div>
    </div>
  );
};