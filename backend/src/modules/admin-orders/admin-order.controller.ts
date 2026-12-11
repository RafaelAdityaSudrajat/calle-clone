
import type { NextFunction, Response } from "express";
import catchAsync from "../../lib/catchAsync";
import { UnauthorizedError } from "../../lib/errors";
import type { AuthRequest } from "../../middlewares/authenticate";
import type {
  AdminCancelOrderInput,
  ExportAdminOrdersQuery,
  ListAdminOrdersQuery,
  UpdateAdminOrderStatusInput,
} from "./admin-order.schema";
import {
  adminCancelOrderService,
  exportAdminOrdersCsvService,
  getAdminOrderByIdService,
  getAdminOrdersService,
  updateAdminOrderStatusService,
} from "./admin-order.service";
import type { AdminRequestContext } from "./admin-order.dto";

function extractAdminContext(req: AuthRequest): AdminRequestContext {
  const actorUserId = req.auth?.userId;
  if (!actorUserId) {
    throw new UnauthorizedError("Silakan login terlebih dahulu");
  }

  return {
    actorUserId,
    ipAddress: req.ip ?? req.socket.remoteAddress ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

export const listAdminOrdersController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const query = req.validatedQuery as ListAdminOrdersQuery | undefined;
    if (!query) {
      throw new Error(
        "validatedQuery missing: pasang listAdminOrdersSchema di route",
      );
    }

    const data = await getAdminOrdersService(query);

    res.status(200).json({
      success: true,
      message: "Admin orders retrieved successfully",
      data,
    });
  },
);

export const exportAdminOrdersController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const ctx = extractAdminContext(req);
    const query = (req.validatedQuery as ExportAdminOrdersQuery | undefined) ?? {};

    const { filename, csvContent } = await exportAdminOrdersCsvService(
      query,
      ctx,
    );

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.status(200).send(csvContent);
  },
);

export const getAdminOrderByIdController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const orderId = req.params.orderId as string;
    const data = await getAdminOrderByIdService(orderId);

    res.status(200).json({
      success: true,
      message: "Admin order retrieved successfully",
      data,
    });
  },
);

export const updateAdminOrderStatusController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const ctx = extractAdminContext(req);
    const orderId = req.params.orderId as string;
    const input = req.body as UpdateAdminOrderStatusInput;

    const data = await updateAdminOrderStatusService(orderId, input, ctx);

    res.status(200).json({
      success: true,
      message: `Order status updated to ${input.status}`,
      data,
    });
  },
);

export const adminCancelOrderController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const ctx = extractAdminContext(req);
    const orderId = req.params.orderId as string;
    const input = req.body as AdminCancelOrderInput;

    const data = await adminCancelOrderService(orderId, input, ctx);

    res.status(200).json({
      success: true,
      message:
        data.payment_status === "REFUNDED"
          ? "Order cancelled and refunded successfully"
          : "Order cancelled successfully",
      data,
    });
  },
);