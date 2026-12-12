import type { OrderStatus } from "../../generated/prisma";

export type AnalyticsPeriod = "7d" | "30d" | "90d";
export type LowStockThreshold = 3 | 5 | 10;

export type KpiMetricComparisonDto = {
  current: string;
  previous: string;
  /** Persentase pertumbuhan vs periode sebelumnya; null jika periode lalu 0 dan periode ini > 0 */
  growth_pct: number | null;
};

export type KpiCountComparisonDto = {
  current: number;
  previous: number;
  growth_pct: number | null;
};

export type FulfillmentQueueDto = {
  total: number;
  paid_count: number;
  processing_count: number;
};

export type AdminAnalyticsKpiDto = {
  net_revenue: KpiMetricComparisonDto;
  paid_orders: KpiCountComparisonDto;
  average_order_value: KpiMetricComparisonDto;
  fulfillment_queue: FulfillmentQueueDto;
};

export type DailyRevenuePointDto = {
  date: string; // YYYY-MM-DD (Asia/Jakarta)
  revenue: string;
  orders_count: number;
};

export type OrderStatusBreakdownItemDto = {
  status: OrderStatus;
  count: number;
};

export type TopSellingProductDto = {
  product_id: string;
  product_name: string;
  product_slug: string;
  units_sold: number;
  revenue: string;
};

export type LowStockVariantItemDto = {
  variant_id: string;
  product_id: string;
  product_name: string;
  sku: string;
  color: string | null;
  size: string | null;
  stock: number;
};

export type AdminAnalyticsDto = {
  period: AnalyticsPeriod;
  low_stock_threshold: LowStockThreshold;
  range: {
    from: string;
    to: string;
    timezone: "Asia/Jakarta";
  };
  kpi: AdminAnalyticsKpiDto;
  daily_revenue: DailyRevenuePointDto[];
  status_breakdown: OrderStatusBreakdownItemDto[];
  top_products: TopSellingProductDto[];
  low_stock: {
    total_count: number;
    items: LowStockVariantItemDto[];
  };
};