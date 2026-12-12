import { z } from "zod";
import { apiResponseSchema, http } from "@/shared/api";
import { adminAnalyticsResponseSchema } from "../model/analytics.schema";
import type { AdminAnalyticsParams } from "../model/analytics.types";

const parse = <T extends z.ZodType>(schema: T, body: unknown): z.output<T> => {
  const parsed = apiResponseSchema(schema).parse(body) as { data: z.output<T> };
  return parsed.data;
};


export const getAdminAnalytics = async (
  params: AdminAnalyticsParams = {},
  signal?: AbortSignal,
) => {
  const res = await http.get("/admin/analytics", {
    signal,
    params: {
      period: params.period,
      low_stock_threshold: params.low_stock_threshold,
    },
  });
  return parse(adminAnalyticsResponseSchema, res.data);
};