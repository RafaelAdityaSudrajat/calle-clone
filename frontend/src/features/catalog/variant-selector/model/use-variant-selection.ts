import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import type { CatalogProductDetail, CatalogVariant } from "@/entities/catalog";

const resolveInitialColor = (
  product: CatalogProductDetail,
  queryColor: string | null,
): string | null => {
  if (product.colors.length === 0) return null;

  if (queryColor) {
    const normalized = queryColor.trim().toUpperCase();
    const matched = product.colors.find((c) => c.color === normalized);
    if (matched) return matched.color;
  }

  const firstAvailable = product.colors.find((c) => !c.is_sold_out);
  return (firstAvailable ?? product.colors[0]).color;
};

const resolveDefaultSizeForColor = (
  variants: CatalogVariant[],
  color: string | null,
  preferredSize?: string | null,
): string | null => {
  const colorVariants = variants.filter((v) => v.color === color);
  const sizedVariants = colorVariants.filter((v) => v.size !== null);
  if (sizedVariants.length === 0) return null;

  if (preferredSize) {
    const kept = sizedVariants.find(
      (v) => v.size === preferredSize && v.is_in_stock,
    );
    if (kept) return kept.size;
  }

  const firstInStock = sizedVariants.find((v) => v.is_in_stock);
  return (firstInStock ?? sizedVariants[0]).size;
};

export const useVariantSelection = (product: CatalogProductDetail) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedColor, setSelectedColor] = useState<string | null>(() =>
    resolveInitialColor(product, searchParams.get("color")),
  );

  const [selectedSize, setSelectedSize] = useState<string | null>(() =>
    resolveDefaultSizeForColor(
      product.variants,
      resolveInitialColor(product, searchParams.get("color")),
    ),
  );

  const [prevProductId, setPrevProductId] = useState(product.id);
  if (product.id !== prevProductId) {
    setPrevProductId(product.id);
    const nextColor = resolveInitialColor(product, searchParams.get("color"));
    setSelectedColor(nextColor);
    setSelectedSize(resolveDefaultSizeForColor(product.variants, nextColor));
  }

  const selectColor = useCallback(
    (nextColor: string | null) => {
      setSelectedColor(nextColor);
      setSelectedSize((prevSize) =>
        resolveDefaultSizeForColor(product.variants, nextColor, prevSize),
      );

      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextColor) next.set("color", nextColor);
          else next.delete("color");
          return next;
        },
        { replace: true },
      );
    },
    [product.variants, setSearchParams],
  );

  const selectSize = useCallback((nextSize: string | null) => {
    setSelectedSize(nextSize);
  }, []);

  const variantsForSelectedColor = useMemo(
    () => product.variants.filter((v) => v.color === selectedColor),
    [product.variants, selectedColor],
  );

  const hasSizes = useMemo(
    () => variantsForSelectedColor.some((v) => v.size !== null),
    [variantsForSelectedColor],
  );

  const selectedVariant = useMemo<CatalogVariant | null>(() => {
    if (variantsForSelectedColor.length === 0) return null;
    if (!hasSizes) return variantsForSelectedColor[0] ?? null;
    return (
      variantsForSelectedColor.find((v) => v.size === selectedSize) ?? null
    );
  }, [variantsForSelectedColor, hasSizes, selectedSize]);

  return {
    selectedColor,
    selectedSize,
    selectedVariant,
    variantsForSelectedColor,
    hasSizes,
    selectColor,
    selectSize,
  };
};