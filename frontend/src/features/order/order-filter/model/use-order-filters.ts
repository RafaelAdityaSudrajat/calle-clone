import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import {
  orderStatusSchema,
  type OrderListParams,
  type OrderStatus,
} from "@/entities/order";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

const parsePositiveInt = (raw: string | null, fallback: number): number => {
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : fallback;
};

export interface OrderFilterPatch {
  page?: number;
  status?: OrderStatus | "all";
}

export const useOrderFilters = (limit: number = DEFAULT_LIMIT) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: Required<Pick<OrderListParams, "page" | "limit">> &
    Omit<OrderListParams, "page" | "limit"> = useMemo(() => {
    const statusParsed = orderStatusSchema.safeParse(
      searchParams.get("status")?.trim().toUpperCase(),
    );

    return {
      page: parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE),
      limit,
      status: statusParsed.success ? statusParsed.data : undefined,
    };
  }, [searchParams, limit]);

  const setFilters = useCallback(
    (patch: OrderFilterPatch) => {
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

          // Setiap perubahan filter status otomatis kembali ke halaman 1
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
    hasActiveFilter: Boolean(filters.status),
  };
};