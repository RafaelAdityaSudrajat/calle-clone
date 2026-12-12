import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { AdminAnalyticsParams } from "../model/analytics.types";
import { getAdminAnalytics } from "./analytics.api";

export const adminAnalyticsKeys = {
  all: ["admin-analytics"] as const,
  detail: (params: AdminAnalyticsParams) =>
    [...adminAnalyticsKeys.all, params] as const,
};

export const useAdminAnalytics = (params: AdminAnalyticsParams = {}) =>
  useQuery({
    queryKey: adminAnalyticsKeys.detail(params),
    queryFn: ({ signal }) => getAdminAnalytics(params, signal),
    placeholderData: keepPreviousData,
  });