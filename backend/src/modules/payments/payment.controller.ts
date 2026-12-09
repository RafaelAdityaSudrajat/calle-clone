import { NextFunction, Request, Response } from "express";
import type { Prisma } from "../../generated/prisma";
import catchAsync from "../../lib/catchAsync";
import { UnauthorizedError } from "../../lib/errors";
import { AuthRequest } from "../../middlewares/authenticate";
import type {
  InitiatePaymentInput,
  PaymentWebhookInput,
  SimulatePaymentInput,
} from "./payment.schema";
import {
  initiatePaymentService,
  processPaymentWebhookService,
  simulatePaymentService,
  verifyWebhookSignature,
} from "./payment.service";

type RequestWithRawBody = Request & { rawBody?: Buffer };

export const initiatePaymentController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new UnauthorizedError("Silakan login terlebih dahulu");
    }

    const orderId = req.params.orderId as string;
    const input = req.body as InitiatePaymentInput;

    const { payment, created } = await initiatePaymentService(
      userId,
      orderId,
      input,
    );

    res.status(created ? 201 : 200).json({
      success: true,
      message: created
        ? "Payment initiated successfully"
        : "Active payment retrieved",
      data: payment,
    });
  },
);

export const simulatePaymentController = catchAsync(
  async (req: AuthRequest, res: Response, _next: NextFunction) => {
    const userId = req.auth?.userId;
    if (!userId) {
      throw new UnauthorizedError("Silakan login terlebih dahulu");
    }

    const paymentId = req.params.paymentId as string;
    const { action } = req.body as SimulatePaymentInput;

    const data = await simulatePaymentService(userId, paymentId, action);

    res.status(200).json({
      success: true,
      message:
        action === "PAY"
          ? "Payment simulated as PAID"
          : "Payment simulated as FAILED",
      data,
    });
  },
);

export const paymentWebhookController = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const headers = req.validatedHeaders as
      | { timestamp: number; signature: string }
      | undefined;

    if (!headers) {
      throw new Error(
        "validatedHeaders missing: pasang paymentWebhookSchema di route",
      );
    }

    const rawBody =
      (req as RequestWithRawBody).rawBody?.toString("utf8") ??
      JSON.stringify(req.body);

    verifyWebhookSignature(rawBody, headers.timestamp, headers.signature);

    const input = req.body as PaymentWebhookInput;
    const data = await processPaymentWebhookService(
      input,
      req.body as Prisma.InputJsonValue,
    );

    res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
      data,
    });
  },
);