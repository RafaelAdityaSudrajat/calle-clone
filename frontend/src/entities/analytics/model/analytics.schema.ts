import { z } from "zod";
import { orderStatusSchema } from "@/entities/order";

export const analyticsPeriodSchema = z.enum(["7d", "30d", "90d"]);
export type AnalyticsPeriod = z.infer<typeof analyticsPeriodSchema>;

export const lowStockThresholdSchema = z.union([
  z.literal(3),
  z.literal(5),
  z.literal(10),
]);
export type LowStockThreshold = z.infer<typeof lowStockThresholdSchema>;

export const kpiMetricComparisonSchema = z.object({
  current: z.string(),
  previous: z.string(),
  growth_pct: z.number().nullable(),
});
export type KpiMetricComparison = z.infer<typeof kpiMetricComparisonSchema>;

export const kpiCountComparisonSchema = z.object({
  current: z.number().int(),
  previous: z.number().int(),
  growth_pct: z.number().nullable(),
});
export type KpiCountComparison = z.infer<typeof kpiCountComparisonSchema>;

export const fulfillmentQueueSchema = z.object({
  total: z.number().int(),
  paid_count: z.number().int(),
  processing_count: z.number().int(),
});
export type FulfillmentQueue = z.infer<typeof fulfillmentQueueSchema>;

export const adminAnalyticsKpiSchema = z.object({
  net_revenue: kpiMetricComparisonSchema,
  paid_orders: kpiCountComparisonSchema,
  average_order_value: kpiMetricComparisonSchema,
  fulfillment_queue: fulfillmentQueueSchema,
});
export type AdminAnalyticsKpi = z.infer<typeof adminAnalyticsKpiSchema>;

export const dailyRevenuePointSchema = z.object({
  date: z.string().min(1),
  revenue: z.string(),
  orders_count: z.number().int(),
});
export type DailyRevenuePoint = z.infer<typeof dailyRevenuePointSchema>;

export const orderStatusBreakdownItemSchema = z.object({
  status: orderStatusSchema,
  count: z.number().int(),
});
export type OrderStatusBreakdownItem = z.infer<
  typeof orderStatusBreakdownItemSchema
>;

export const topSellingProductSchema = z.object({
  product_id: z.string().min(1),
  product_name: z.string(),
  product_slug: z.string(),
  units_sold: z.number().int(),
  revenue: z.string(),
});
export type TopSellingProduct = z.infer<typeof topSellingProductSchema>;

export const lowStockVariantItemSchema = z.object({
  variant_id: z.string().min(1),
  product_id: z.string().min(1),
  product_name: z.string(),
  sku: z.string(),
  color: z.string(),
  size: z.string(),
  stock: z.number().int(),
});
export type LowStockVariantItem = z.infer<typeof lowStockVariantItemSchema>;

export const adminAnalyticsResponseSchema = z.object({
  period: analyticsPeriodSchema,
  low_stock_threshold: lowStockThresholdSchema,
  range: z.object({
    from: z.string().min(1),
    to: z.string().min(1),
    timezone: z.string(),
  }),
  kpi: adminAnalyticsKpiSchema,
  daily_revenue: z.array(dailyRevenuePointSchema),
  status_breakdown: z.array(orderStatusBreakdownItemSchema),
  top_products: z.array(topSellingProductSchema),
  low_stock: z.object({
    total_count: z.number().int(),
    items: z.array(lowStockVariantItemSchema),
  }),
});
export type AdminAnalyticsData = z.infer<typeof adminAnalyticsResponseSchema>;