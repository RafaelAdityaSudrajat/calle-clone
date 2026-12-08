import { useMemo, useState } from "react"; // BARU: tambah useMemo
import type { ProductDetail, ProductImage } from "@/entities/product";
import { ImageColorSelect } from "@/features/products/image-color"; // BARU
import { DeleteImageDialog } from "@/features/products/image-delete";
import { SetPrimaryButton } from "@/features/products/image-set-primary";
import { ImageUploader } from "@/features/products/image-upload";
import { Button, Card } from "@/shared/ui";

export const ImageSection = ({ product }: { product: ProductDetail }) => {
  const [toDelete, setToDelete] = useState<ProductImage | null>(null);

  // BARU: Daftar warna unik dari varian aktif untuk pilihan label warna gambar
  const availableColors = useMemo(() => {
    const colors = product.variants
      .filter((v) => !v.deleted_at && v.color)
      .map((v) => v.color as string);
    return Array.from(new Set(colors)).sort();
  }, [product.variants]);

  return (
    <Card title="Gambar" description="Gambar utama tampil di daftar produk.">
      <div className="space-y-5">
        <ImageUploader
          productId={product.id}
          availableColors={availableColors} // BARU
        />

        {product.images.length === 0 ? (
          <p className="text-sm text-center text-gray-500">
            Belum ada gambar. Gambar pertama yang diunggah otomatis menjadi
            gambar utama.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {/* Backend sudah mengurutkan: gambar utama di depan. */}
            {product.images.map((image, index) => (
              <li
                key={image.id}
                className={`overflow-hidden rounded-lg border bg-white ${
                  image.is_primary
                    ? "border-indigo-500 ring-1 ring-indigo-500"
                    : "border-gray-200"
                }`}
              >
                <div className="relative bg-gray-100 aspect-square">
                  <img
                    src={image.url}
                    alt={`Gambar ${index + 1} dari ${product.name}`}
                    loading="lazy"
                    className="object-cover size-full"
                  />
                  {image.is_primary && (
                    <span className="absolute left-2 top-2 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-medium text-white">
                      Utama
                    </span>
                  )}
                  {/* BARU: Badge label warna gambar di pojok kanan atas */}
                  {image.color && (
                    <span className="absolute right-2 top-2 rounded-full bg-gray-900/80 px-2 py-0.5 text-[11px] font-medium text-white">
                      {image.color}
                    </span>
                  )}
                </div>

                {/* BARU: Dropdown assign/ubah/lepas warna gambar (BR-PM-17) */}
                <ImageColorSelect
                  productId={product.id}
                  image={image}
                  availableColors={availableColors}
                />

                <div className="flex items-center justify-between gap-2 p-2">
                  {image.is_primary ? (
                    <span className="text-xs text-gray-500">Gambar utama</span>
                  ) : (
                    <SetPrimaryButton
                      productId={product.id}
                      imageId={image.id}
                    />
                  )}
                  <Button
                    variant="secondary"
                    className="px-3 py-1.5 text-red-600 hover:bg-red-50"
                    onClick={() => setToDelete(image)}
                    aria-label={`Hapus gambar ${index + 1}`}
                  >
                    Hapus
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <DeleteImageDialog
        product={product}
        image={toDelete}
        onClose={() => setToDelete(null)}
      />
    </Card>
  );
};
