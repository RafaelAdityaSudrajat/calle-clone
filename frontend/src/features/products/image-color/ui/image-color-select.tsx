import { useId } from "react";
import type { ProductImage } from "@/entities/product";
import { useUpdateImageColor } from "../model/use-update-image-color";

export interface ImageColorSelectProps {
  productId: string;
  image: ProductImage;
  availableColors: string[];
}

export const ImageColorSelect = ({
  productId,
  image,
  availableColors,
}: ImageColorSelectProps) => {
  const selectId = useId();
  const { mutate, isPending } = useUpdateImageColor(productId, image.id);

  // Pastikan warna aktif gambar tetap muncul di opsi meskipun variannya sudah dihapus
  const options =
    image.color && !availableColors.includes(image.color)
      ? [image.color, ...availableColors]
      : availableColors;

  return (
    <div className="px-2 pt-2">
      <label htmlFor={selectId} className="sr-only">
        Warna gambar
      </label>
      <select
        id={selectId}
        aria-label="Warna gambar"
        value={image.color ?? ""}
        disabled={isPending}
        onChange={(e) => {
          const nextColor = e.target.value || null;
          if (nextColor !== image.color) {
            mutate({ color: nextColor });
          }
        }}
        className="w-full px-2 py-1 text-xs text-gray-700 border border-gray-200 rounded-md bg-gray-50 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60"
      >
        <option value="">Umum (semua warna)</option>
        {options.map((color) => (
          <option key={color} value={color}>
            Warna: {color}
          </option>
        ))}
      </select>
    </div>
  );
};