import type { NextFunction, Response } from "express";
import catchAsync from "../../lib/catchAsync";
import type { AuthRequest } from "../../middlewares/authenticate";
import type { GetAdminAnalyticsQuery } from "./admin-analytics.schema";
import { getAdminAnalyticsService } from "./admin-analytics.service";

export const getAdminAnalyticsController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const query = (req.validatedQuery as GetAdminAnalyticsQuery | undefined) ?? {
      period: "30d" as const,
      low_stock_threshold: 5 as const,
    };

    const data = await getAdminAnalyticsService(query);

    res.status(200).json({
      success: true,
      message: "Admin analytics retrieved successfully",
      data,
    });
  },
);