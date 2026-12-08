import { Link } from "react-router-dom"; // v7: dari "react-router"
import { cn } from "@/shared/lib/cn";
import { formatRupiah } from "@/shared/utils/formatRupiah";
import type { CatalogProductCardItem } from "../model/catalog.schema";

export interface CatalogProductCardProps {
  item: CatalogProductCardItem;
}

export const CatalogProductCard = ({ item }: CatalogProductCardProps) => {
  const detailHref = item.color
    ? `/products/${item.slug}?color=${encodeURIComponent(item.color)}`
    : `/products/${item.slug}`;

  const priceLabel =
    item.price_min === item.price_max
      ? formatRupiah(item.price_min)
      : `${formatRupiah(item.price_min)} – ${formatRupiah(item.price_max)}`;

  return (
    <article className="flex flex-col group">
      <Link
        to={detailHref}
        className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
      >
        {item.thumbnail_url ? (
          <img
            src={item.thumbnail_url}
            alt={item.color ? `${item.name} - ${item.color}` : item.name}
            loading="lazy"
            className={cn(
              "size-full object-cover transition-transform duration-300 group-hover:scale-105",
              item.is_sold_out && "opacity-75",
            )}
          />
        ) : (
          <div className="flex items-center justify-center text-xs text-gray-400 size-full">
            No image
          </div>
        )}

        {/* Badges status */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {item.is_new_arrival && !item.is_sold_out && (
            <span className="rounded-full bg-gray-900 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white">
              New
            </span>
          )}
          {item.is_sold_out && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-900 shadow-xs">
              Sold Out
            </span>
          )}
        </div>
      </Link>

      <div className="mt-3 flex flex-1 flex-col justify-between space-y-1.5">
        <div>
          <p className="text-xs text-gray-500">{item.category.name}</p>
          <h3 className="mt-0.5 text-sm font-medium text-gray-900 group-hover:underline">
            <Link to={detailHref}>{item.name}</Link>
          </h3>
          {item.color && (
            <p className="text-xs font-medium tracking-wide text-gray-500">
              {item.color}
            </p>
          )}
        </div>

        <div className="space-y-1 pt-0.5">
          <p className="text-sm font-semibold text-gray-900">{priceLabel}</p>

          {item.available_sizes.length > 0 ? (
            <p className="text-xs text-gray-500">
              Size: {item.available_sizes.join(" · ")}
            </p>
          ) : (
            <p className="text-xs text-gray-400">Stok habis</p>
          )}
        </div>
      </div>
    </article>
  );
};