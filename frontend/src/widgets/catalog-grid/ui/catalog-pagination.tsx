import type { CatalogPagination as CatalogPaginationData } from "@/entities/catalog";
import { cn } from "@/shared/lib/cn";

export interface CatalogPaginationProps {
  pagination: CatalogPaginationData;
  onPageChange: (page: number) => void;
}

function buildPageNumbers(current: number, total: number): Array<number | "..."> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | "..."> = [1];

  if (current > 3) {
    pages.push("...");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push("...");
  }

  pages.push(total);
  return pages;
}

export const CatalogPagination = ({
  pagination,
  onPageChange,
}: CatalogPaginationProps) => {
  const { page, limit, total, total_pages } = pagination;

  if (total_pages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const pages = buildPageNumbers(page, total_pages);

  return (
    <div className="flex flex-col items-center justify-between gap-4 pt-6 border-t border-gray-200 sm:flex-row">
      <p className="text-xs text-gray-500">
        Menampilkan <span className="font-medium text-gray-900">{from}</span>–
        <span className="font-medium text-gray-900">{to}</span> dari{" "}
        <span className="font-medium text-gray-900">{total}</span> produk
      </p>

      <nav aria-label="Navigasi halaman katalog" className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Sebelumnya
        </button>

        <div className="flex items-center gap-1">
          {pages.map((entry, idx) =>
            entry === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 py-1 text-xs text-gray-400"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-current={entry === page ? "page" : undefined}
                onClick={() => onPageChange(entry)}
                className={cn(
                  "min-w-8 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                  entry === page
                    ? "bg-gray-900 text-white"
                    : "text-gray-700 hover:bg-gray-100",
                )}
              >
                {entry}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Berikutnya
        </button>
      </nav>
    </div>
  );
};