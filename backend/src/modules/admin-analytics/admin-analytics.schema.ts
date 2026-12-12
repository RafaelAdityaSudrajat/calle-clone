import { z } from "zod";
import type {
  AnalyticsPeriod,
  LowStockThreshold,
} from "./admin-analytics.dto";

const ANALYTICS_PERIODS = ["7d", "30d", "90d"] as const satisfies readonly AnalyticsPeriod[];
const ALLOWED_THRESHOLDS = new Set<number>([3, 5, 10]);

export const getAdminAnalyticsQuerySchema = z.strictObject({
  period: z
    .enum(ANALYTICS_PERIODS, {
      error: "period must be one of 7d, 30d, or 90d",
    })
    .default("30d"),

  low_stock_threshold: z.coerce
    .number({ error: "low_stock_threshold must be a number" })
    .int({ error: "low_stock_threshold must be an integer" })
    .refine((val): val is LowStockThreshold => ALLOWED_THRESHOLDS.has(val), {
      error: "low_stock_threshold must be 3, 5, or 10",
    })
    .default(5),
});

export const getAdminAnalyticsSchema = {
  query: getAdminAnalyticsQuerySchema,
};

export type GetAdminAnalyticsQuery = z.output<
  typeof getAdminAnalyticsQuerySchema
>;