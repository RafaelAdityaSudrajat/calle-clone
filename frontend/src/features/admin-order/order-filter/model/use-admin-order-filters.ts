import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import {
  orderStatusSchema,
  paymentStatusSchema,
  type AdminOrderListParams,
  type OrderStatus,
  type PaymentStatus,
} from "@/entities/order";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 15;
const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const parsePositiveInt = (raw: string | null, fallback: number): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : fallback;
};

const parseIsoDateOnly = (raw: string | null): string | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!ISO_DATE_ONLY_REGEX.test(trimmed) || Number.isNaN(Date.parse(trimmed))) {
    return undefined;
  }
  return trimmed;
};

export interface AdminOrderFilterPatch {
  page?: number;
  status?: OrderStatus | "all";
  payment_status?: PaymentStatus | "all";
  date_from?: string;
  date_to?: string;
  search?: string;
}

export const useAdminOrderFilters = (limit: number = DEFAULT_LIMIT) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: Required<Pick<AdminOrderListParams, "page" | "limit">> &
    Omit<AdminOrderListParams, "page" | "limit"> = useMemo(() => {
    const statusParsed = orderStatusSchema.safeParse(
      searchParams.get("status")?.trim().toUpperCase(),
    );
    const paymentStatusParsed = paymentStatusSchema.safeParse(
      searchParams.get("payment_status")?.trim().toUpperCase(),
    );
    const dateFrom = parseIsoDateOnly(searchParams.get("date_from"));
    const dateTo = parseIsoDateOnly(searchParams.get("date_to"));
    const searchRaw = searchParams.get("search")?.trim();

    const isValidRange = !(dateFrom && dateTo && dateFrom > dateTo);

    return {
      page: parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE),
      limit,
      status: statusParsed.success ? statusParsed.data : undefined,
      payment_status: paymentStatusParsed.success
        ? paymentStatusParsed.data
        : undefined,
      date_from: isValidRange ? dateFrom : undefined,
      date_to: isValidRange ? dateTo : undefined,
      search: searchRaw ? searchRaw : undefined,
    };
  }, [searchParams, limit]);

  const setFilters = useCallback(
    (patch: AdminOrderFilterPatch) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          if ("status" in patch) {
            if (patch.status && patch.status !== "all") {
              next.set("status", patch.status);
            } else {
              next.delete("status");
            }
          }

          if ("payment_status" in patch) {
            if (patch.payment_status && patch.payment_status !== "all") {
              next.set("payment_status", patch.payment_status);
            } else {
              next.delete("payment_status");
            }
          }

          if ("date_from" in patch) {
            if (patch.date_from) {
              next.set("date_from", patch.date_from);
            } else {
              next.delete("date_from");
            }
          }

          if ("date_to" in patch) {
            if (patch.date_to) {
              next.set("date_to", patch.date_to);
            } else {
              next.delete("date_to");
            }
          }

          if ("search" in patch) {
            const trimmed = patch.search?.trim();
            if (trimmed) {
              next.set("search", trimmed);
            } else {
              next.delete("search");
            }
          }

          if ("page" in patch) {
            if (patch.page && patch.page > 1) {
              next.set("page", String(patch.page));
            } else {
              next.delete("page");
            }
          } else {
            next.delete("page");
          }

          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const setPage = useCallback(
    (page: number) => {
      setFilters({ page });
    },
    [setFilters],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: false });
  }, [setSearchParams]);

  return {
    filters,
    setFilters,
    setPage,
    resetFilters,
    hasActiveFilter: Boolean(
      filters.status ||
        filters.payment_status ||
        filters.date_from ||
        filters.date_to ||
        filters.search,
    ),
  };
};