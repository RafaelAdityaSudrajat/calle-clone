import type {
  AnalyticsPeriod,
  LowStockThreshold,
} from "./analytics.schema";

export interface AdminAnalyticsParams {
  period?: AnalyticsPeriod;
  low_stock_threshold?: LowStockThreshold;
}