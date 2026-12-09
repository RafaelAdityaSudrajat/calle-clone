import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import {
  paymentWebhookController,
  simulatePaymentController,
} from "./payment.controller";
import {
  paymentWebhookSchema,
  simulatePaymentSchema,
} from "./payment.schema";

const router = Router();

// Webhook eksternal: diautentikasi via HMAC-SHA256 header (tanpa JWT user)
router.post(
  "/webhook",
  validate(paymentWebhookSchema),
  paymentWebhookController,
);

// Simulator pembayaran untuk demo/portfolio: wajib login & verifikasi kepemilikan order
router.post(
  "/:paymentId/simulate",
  authenticate,
  validate(simulatePaymentSchema),
  simulatePaymentController,
);

export default router;