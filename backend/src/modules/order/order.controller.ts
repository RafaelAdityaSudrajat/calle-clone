import { NextFunction, Response } from "express";
import { AuthRequest } from "../../middlewares/authenticate";
import { UnauthorizedError } from "../../lib/errors";
import catchAsync from "../../lib/catchAsync";
import {
  cancelOrderService, // BARU
  getOrderByIdService,
  getOrdersService,
} from "./order.service";
import {
  CancelOrderInput, // BARU
  ListOrdersQuery,
  OrderParams,
} from "./order.schema";

export const listOrdersController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new UnauthorizedError("Silakan login terlebih dahulu");
    }

    const query = req.validatedQuery as ListOrdersQuery | undefined;
    if (!query) {
      throw new Error(
        "validatedQuery missing: pasang listOrdersSchema di route",
      );
    }

    const data = await getOrdersService(userId, query);

    res.status(200).json({
      success: true,
      message: "Orders retrieved successfully",
      data,
    });
  },
);

export const getOrderByIdController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new UnauthorizedError("Silakan login terlebih dahulu");
    }

    const params = req.params as OrderParams | undefined;
    if (!params) {
      throw new Error(
        "validatedParams missing: pasang getOrderByIdSchema di route",
      );
    }

    const data = await getOrderByIdService(userId, params.orderId);

    res.status(200).json({
      success: true,
      message: "Order retrieved successfully",
      data,
    });
  },
);

// BARU: POST /api/v1/orders/:orderId/cancel
export const cancelOrderController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new UnauthorizedError("Silakan login terlebih dahulu");
    }

    const orderId = req.params.orderId as string;
    const input = (req.body as CancelOrderInput | undefined) ?? {};

    const data = await cancelOrderService(userId, orderId, input);

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data,
    });
  },
);