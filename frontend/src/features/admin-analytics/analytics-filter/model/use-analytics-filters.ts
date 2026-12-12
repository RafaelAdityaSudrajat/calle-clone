import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom"; // v7: dari "react-router"
import {
  analyticsPeriodSchema,
  lowStockThresholdSchema,
  type AnalyticsPeriod,
  type LowStockThreshold,
} from "@/entities/analytics";

const DEFAULT_PERIOD: AnalyticsPeriod = "30d";
const DEFAULT_THRESHOLD: LowStockThreshold = 5;

export const useAnalyticsFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const parsedPeriod = analyticsPeriodSchema.safeParse(
      searchParams.get("period")?.trim(),
    );
    const rawThreshold = Number(searchParams.get("threshold"));
    const parsedThreshold = lowStockThresholdSchema.safeParse(rawThreshold);

    return {
      period: parsedPeriod.success ? parsedPeriod.data : DEFAULT_PERIOD,
      low_stock_threshold: parsedThreshold.success
        ? parsedThreshold.data
        : DEFAULT_THRESHOLD,
    };
  }, [searchParams]);

  const setPeriod = useCallback(
    (period: AnalyticsPeriod) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (period === DEFAULT_PERIOD) {
            next.delete("period");
          } else {
            next.set("period", period);
          }
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const setThreshold = useCallback(
    (threshold: LowStockThreshold) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (threshold === DEFAULT_THRESHOLD) {
            next.delete("threshold");
          } else {
            next.set("threshold", String(threshold));
          }
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  return {
    filters,
    setPeriod,
    setThreshold,
  };
};