import {  useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom"; // v7: dari "react-router"
import {
  useCatalogProductDetail,
  type CatalogProductDetail,
} from "@/entities/catalog";
import { useAddToCart } from "@/features/cart/add-to-cart"; // BARU
import {
  useVariantSelection,
  VariantSelector,
} from "@/features/catalog/variant-selector";
import { getErrorMessage, isApiError } from "@/shared/api";
import { formatRupiah } from "@/shared/utils/formatRupiah";
import { Button, EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import { ProductGallery } from "@/widgets/product-gallery";

const PageShell = ({ children }: { children: ReactNode }) => (
  <main className="max-w-6xl px-4 py-8 mx-auto space-y-6 sm:px-6 lg:px-8">
    {children}
  </main>
);

const DetailSkeleton = () => (
  <div
    aria-busy="true"
    aria-label="Memuat detail produk"
    className="grid gap-8 lg:grid-cols-12"
  >
    <div className="lg:col-span-7">
      <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
    </div>
    <div className="space-y-5 lg:col-span-5">
      <Skeleton className="w-24 h-4" />
      <Skeleton className="w-3/4 h-8" />
      <Skeleton className="w-1/3 h-7" />
      <Skeleton className="w-full h-28 rounded-xl" />
      <Skeleton className="w-full h-12 rounded-xl" />
    </div>
  </div>
);

interface ProductDetailContentProps {
  product: CatalogProductDetail;
  onAddToCart?: (variantId: string, quantity: number) => void;
  isAddingToCart?: boolean;
}

const ProductDetailContent = ({
  product,
  onAddToCart,
  isAddingToCart = false,
}: ProductDetailContentProps) => {
  const {
    selectedColor,
    selectedSize,
    selectedVariant,
    variantsForSelectedColor,
    hasSizes,
    selectColor,
    selectSize,
  } = useVariantSelection(product);

  const [quantity, setQuantity] = useState(1);

  const { mutate: addToCart, isPending: isMutatingCart } = useAddToCart({
    onSuccess: () => {
      setQuantity(1); // ✅ aman: ini callback async, bukan body effect
    },
  });

  // Batasi jumlah maksimum sesuai low_stock_remaining jika stok menipis (1..4)
  const maxPurchasableQty = selectedVariant?.low_stock_remaining ?? 99;

const [prevClamp, setPrevClamp] = useState({
    variantId: selectedVariant?.id,
    maxQty: maxPurchasableQty,
  });
  if (
    prevClamp.variantId !== selectedVariant?.id ||
    prevClamp.maxQty !== maxPurchasableQty
  ) {
    setPrevClamp({
      variantId: selectedVariant?.id,
      maxQty: maxPurchasableQty,
    });
    setQuantity((prev) => Math.min(Math.max(1, prev), maxPurchasableQty));
  }

  const priceDisplay = useMemo(() => {
    if (selectedVariant) {
      return formatRupiah(selectedVariant.price);
    }
    const prices = product.variants.map((v) => v.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max
      ? formatRupiah(min)
      : `${formatRupiah(min)} – ${formatRupiah(max)}`;
  }, [selectedVariant, product.variants]);

  const canPurchase = Boolean(selectedVariant && selectedVariant.is_in_stock);
  const submitting = isAddingToCart || isMutatingCart; // BARU

  const handleAddClick = () => {
    if (!selectedVariant || !canPurchase) return;
    if (onAddToCart) { // BARU
      onAddToCart(selectedVariant.id, quantity); // BARU
      return; // BARU
    } // BARU
    addToCart({ // BARU
      product_variant_id: selectedVariant.id, // BARU
      quantity, // BARU
    }); // BARU
  };

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-gray-500"
      >
        <Link to="/products" className="hover:text-gray-900">
          Katalog
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category.slug)}`}
          className="hover:text-gray-900"
        >
          {product.category.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-gray-900">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Kolom Kiri: Galeri Foto Dinamis per Warna (BR-CAT-16) */}
        <div className="lg:col-span-7">
          <ProductGallery
            productName={product.name}
            images={product.images}
            selectedColor={selectedColor}
          />
        </div>

        {/* Kolom Kanan: Info Produk, Variant Selector & CTA */}
        <div className="space-y-6 lg:sticky lg:top-6 lg:col-span-5">
          <header className="pb-5 space-y-2 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Link
                to={`/products?category=${encodeURIComponent(product.category.slug)}`}
                className="text-xs font-medium tracking-wider text-gray-500 uppercase hover:text-gray-900"
              >
                {product.category.name}
              </Link>
              {product.is_new_arrival && (
                <span className="rounded-full bg-gray-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  New Arrival
                </span>
              )}
            </div>

            <h1 className="text-2xl font-semibold text-gray-900 sm:text-3xl">
              {product.name}
            </h1>

            <p className="text-xl font-semibold text-gray-900">
              {priceDisplay}
            </p>
          </header>

          <VariantSelector
            colors={product.colors}
            variantsForColor={variantsForSelectedColor}
            hasSizes={hasSizes}
            selectedColor={selectedColor}
            selectedSize={selectedSize}
            selectedVariant={selectedVariant}
            onSelectColor={selectColor}
            onSelectSize={selectSize}
          />

          {/* Stepper Jumlah + Tombol Tambah ke Keranjang */}
          <div className="pt-1 space-y-3">
            <div className="flex items-stretch gap-3">
              <div
                aria-label="Jumlah pembelian"
                className="inline-flex items-center bg-white border border-gray-300 rounded-xl"
              >
                <button
                  type="button"
                  disabled={!canPurchase || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="px-3.5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <span className="text-sm font-semibold text-center text-gray-900 min-w-8">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!canPurchase || quantity >= maxPurchasableQty}
                  onClick={() =>
                    setQuantity((q) => Math.min(maxPurchasableQty, q + 1))
                  }
                  aria-label="Tambah jumlah"
                  className="px-3.5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <Button
                type="button"
                disabled={!canPurchase || submitting} // BARU
                onClick={handleAddClick}
                className="flex-1 py-3 text-sm font-semibold rounded-xl"
              >
                {!canPurchase
                  ? "Stok Habis"
                  : submitting // BARU
                    ? "Menambahkan..."
                    : "Tambah ke Keranjang"}
              </Button>
            </div>
          </div>

          {product.description && (
            <section
              aria-label="Deskripsi produk"
              className="pt-5 space-y-2 border-t border-gray-200"
            >
              <h2 className="text-sm font-semibold text-gray-900">
                Deskripsi Produk
              </h2>
              <p className="text-sm leading-relaxed text-gray-600 whitespace-pre-line">
                {product.description}
              </p>
            </section>
          )}
        </div>
      </div>
    </>
  );
};

export const ProductDetailPage = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useCatalogProductDetail(slug);

  if (isPending) {
    return (
      <PageShell>
        <DetailSkeleton />
      </PageShell>
    );
  }

  if (isError || !product) {
    const notFound =
      isApiError(error) && (error.status === 404 || error.status === 400);

    return (
      <PageShell>
        <div className="bg-white border border-gray-200 rounded-xl">
          {notFound ? (
            <EmptyState
              title="Produk tidak ditemukan"
              description="Produk mungkin sudah tidak tersedia atau tautan yang Anda buka salah."
              action={
                <Link
                  to="/products"
                  className="text-sm font-medium text-gray-900 underline"
                >
                  Kembali ke katalog produk
                </Link>
              }
            />
          ) : (
            <ErrorState
              message={getErrorMessage(error)}
              onRetry={() => void refetch()}
            />
          )}
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <ProductDetailContent key={product.id} product={product} />
    </PageShell>
  );
};