import type { CatalogColorOption, CatalogVariant } from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";

export interface VariantSelectorProps {
  colors: CatalogColorOption[];
  variantsForColor: CatalogVariant[];
  hasSizes: boolean;
  selectedColor: string | null;
  selectedSize: string | null;
  selectedVariant: CatalogVariant | null;
  onSelectColor: (color: string | null) => void;
  onSelectSize: (size: string | null) => void;
}

export const VariantSelector = ({
  colors,
  variantsForColor,
  hasSizes,
  selectedColor,
  selectedSize,
  selectedVariant,
  onSelectColor,
  onSelectSize,
}: VariantSelectorProps) => {
  const showColorSelector =
    colors.length > 1 || (colors.length === 1 && colors[0].color !== null);

  return (
    <div className="space-y-5">
      {/* Pemilih Warna (Sibling Colors — BR-CAT-15) */}
      {showColorSelector && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-900">Warna</span>
            {selectedColor && (
              <span className="text-xs font-medium tracking-wide text-gray-500">
                {selectedColor}
              </span>
            )}
          </div>

          <div role="radiogroup" aria-label="Pilih warna" className="flex flex-wrap gap-2.5">
            {colors.map((option) => {
              const isSelected = option.color === selectedColor;
              const label = option.color ?? "Default";

              return (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={
                    option.is_sold_out ? `${label} (Stok habis)` : label
                  }
                  onClick={() => onSelectColor(option.color)}
                  className={cn(
                    "group relative flex items-center gap-2 rounded-lg border p-1.5 pr-3 text-left transition-all",
                    isSelected
                      ? "border-gray-900 ring-1 ring-gray-900"
                      : "border-gray-200 hover:border-gray-400",
                    option.is_sold_out && "opacity-60",
                  )}
                >
                  {option.thumbnail_url ? (
                    <img
                      src={option.thumbnail_url}
                      alt=""
                      className="object-cover bg-gray-100 rounded-md size-8"
                    />
                  ) : (
                    <span className="flex size-8 items-center justify-center rounded-md bg-gray-100 text-[10px] text-gray-400">
                      N/A
                    </span>
                  )}
                  <span className="text-xs font-medium text-gray-800">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Pemilih Ukuran per Warna Terpilih */}
      {hasSizes && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-900">Ukuran</span>
            {selectedVariant && (
              <span className="text-xs text-gray-400">
                SKU: {selectedVariant.sku}
              </span>
            )}
          </div>

          <div role="radiogroup" aria-label="Pilih ukuran" className="flex flex-wrap gap-2">
            {variantsForColor.map((variant) => {
              if (!variant.size) return null;
              const isSelected = variant.size === selectedSize;

              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-disabled={!variant.is_in_stock}
                  onClick={() => onSelectSize(variant.size)}
                  className={cn(
                    "relative min-w-12 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
                    isSelected
                      ? "border-gray-900 bg-gray-900 text-white"
                      : "border-gray-300 bg-white text-gray-800 hover:border-gray-900",
                    !variant.is_in_stock &&
                      (isSelected
                        ? "border-gray-400 bg-gray-400 text-white line-through"
                        : "border-gray-200 bg-gray-50 text-gray-400 line-through"),
                  )}
                >
                  {variant.size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Indikator Ketersediaan Stok (BR-CAT-09: low_stock_remaining 1..4) */}
      <div aria-live="polite" className="text-xs">
        {!selectedVariant || !selectedVariant.is_in_stock ? (
          <p className="font-medium text-red-600">
            Stok untuk varian ini sedang habis.
          </p>
        ) : selectedVariant.low_stock_remaining !== null ? (
          <p className="font-medium text-amber-700">
            Stok menipis — tersisa {selectedVariant.low_stock_remaining} pcs lagi!
          </p>
        ) : (
          <p className="text-emerald-700">Stok tersedia</p>
        )}
      </div>
    </div>
  );
};