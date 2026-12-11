import { useEffect, useId, useState } from "react";
import { Search, X } from "lucide-react";
import type { OrderStatus, PaymentStatus } from "@/entities/order";
import { cn } from "@/shared/lib/cn";
import type { AdminOrderFilterPatch } from "../model/use-admin-order-filters";

const STATUS_TABS: Array<{ value: OrderStatus | "all"; label: string }> = [
  { value: "all", label: "Semua Status" },
  { value: "PENDING_PAYMENT", label: "Menunggu Bayar" },
  { value: "PAID", label: "Dibayar" },
  { value: "PROCESSING", label: "Sedang Dikemas" },
  { value: "SHIPPED", label: "Dikirim" },
  { value: "DELIVERED", label: "Selesai" },
  { value: "CANCELLED", label: "Dibatalkan" },
];

const PAYMENT_STATUS_OPTIONS: Array<{
  value: PaymentStatus | "all";
  label: string;
}> = [
  { value: "all", label: "Semua Status Bayar" },
  { value: "UNPAID", label: "Belum Dibayar (UNPAID)" },
  { value: "PAID", label: "Lunas (PAID)" },
  { value: "FAILED", label: "Gagal (FAILED)" },
  { value: "REFUNDED", label: "Refund (REFUNDED)" },
];

export interface AdminOrderFilterToolbarProps {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  onChangeFilters: (patch: AdminOrderFilterPatch) => void;
}

export const AdminOrderFilterToolbar = ({
  status,
  paymentStatus,
  dateFrom,
  dateTo,
  search,
  onChangeFilters,
}: AdminOrderFilterToolbarProps) => {
  const [searchDraft, setSearchDraft] = useState(search ?? "");
  const dateFromId = useId();
  const dateToId = useId();

  useEffect(() => {
    setSearchDraft(search ?? "");
  }, [search]);

  useEffect(() => {
    const trimmedDraft = searchDraft.trim();
    const currentSearch = search ?? "";
    if (trimmedDraft === currentSearch) return;

    const timer = window.setTimeout(() => {
      onChangeFilters({ search: trimmedDraft });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchDraft, search, onChangeFilters]);

  const activeStatus = status ?? "all";

  return (
    <div className="p-4 space-y-4 bg-white border border-gray-200 rounded-xl">
      {/* Baris 1: Pencarian Multi-Kolom + Filter Payment Status + Rentang Tanggal */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search
            className="absolute text-gray-400 -translate-y-1/2 pointer-events-none top-1/2 left-3 size-4"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder="Cari ID order, email, penerima, resi, atau kode VA..."
            aria-label="Cari pesanan"
            className="w-full py-2 text-xs text-gray-900 bg-white border border-gray-300 rounded-lg pr-9 pl-9 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
          />
          {searchDraft && (
            <button
              type="button"
              onClick={() => {
                setSearchDraft("");
                onChangeFilters({ search: "" });
              }}
              aria-label="Hapus kata kunci pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-700"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Filter status pembayaran"
            value={paymentStatus ?? "all"}
            onChange={(e) =>
              onChangeFilters({
                payment_status: e.target.value as PaymentStatus | "all",
              })
            }
            className="w-full px-3 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg focus:border-gray-900 focus:outline-none"
          >
            {PAYMENT_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:col-span-4">
          <div className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5">
            <label
              htmlFor={dateFromId}
              className="shrink-0 text-[11px] font-medium text-gray-500"
            >
              Dari
            </label>
            <input
              id={dateFromId}
              type="date"
              value={dateFrom ?? ""}
              max={dateTo || undefined}
              onChange={(e) =>
                onChangeFilters({ date_from: e.target.value || undefined })
              }
              className="flex-1 min-w-0 text-xs text-gray-900 bg-transparent focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5">
            <label
              htmlFor={dateToId}
              className="shrink-0 text-[11px] font-medium text-gray-500"
            >
              Sampai
            </label>
            <input
              id={dateToId}
              type="date"
              value={dateTo ?? ""}
              min={dateFrom || undefined}
              onChange={(e) =>
                onChangeFilters({ date_to: e.target.value || undefined })
              }
              className="flex-1 min-w-0 text-xs text-gray-900 bg-transparent focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Baris 2: Tab Status Fulfillment */}
      <div
        role="tablist"
        aria-label="Filter status pesanan"
        className="flex flex-wrap gap-2 pt-3 border-t border-gray-100"
      >
        {STATUS_TABS.map((tab) => {
          const isSelected = activeStatus === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onChangeFilters({ status: tab.value })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                isSelected
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};