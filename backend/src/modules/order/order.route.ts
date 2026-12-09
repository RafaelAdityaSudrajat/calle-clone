import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import {
  initiatePaymentController, // BARU
} from "../payments/payment.controller";
import { initiatePaymentSchema } from "../payments/payment.schema"; // BARU
import {
  cancelOrderController, // BARU
  getOrderByIdController,
  listOrdersController,
} from "./order.controller";
import {
  cancelOrderSchema, // BARU
  getOrderByIdSchema,
  listOrdersSchema,
} from "./order.schema";

const router = Router();

router.get("/", authenticate, validate(listOrdersSchema), listOrdersController);

router.get(
  "/:orderId",
  authenticate,
  validate(getOrderByIdSchema),
  getOrderByIdController,
);

// BARU: Inisiasi atau ganti metode pembayaran pada order PENDING_PAYMENT
router.post(
  "/:orderId/payments",
  authenticate,
  validate(initiatePaymentSchema),
  initiatePaymentController,
);

// BARU: Batalkan order PENDING_PAYMENT & pulihkan stok
router.post(
  "/:orderId/cancel",
  authenticate,
  validate(cancelOrderSchema),
  cancelOrderController,
);

export default router;