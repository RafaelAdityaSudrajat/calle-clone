import { Router, type NextFunction, type Response } from "express";
import { AppError, UnauthorizedError } from "../../lib/errors";
import { authenticate, type AuthRequest } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import {
  adminCancelOrderController,
  exportAdminOrdersController,
  getAdminOrderByIdController,
  listAdminOrdersController,
  updateAdminOrderStatusController,
} from "./admin-order.controller";
import {
  adminCancelOrderSchema,
  exportAdminOrdersSchema,
  getAdminOrderByIdSchema,
  listAdminOrdersSchema,
  updateAdminOrderStatusSchema,
} from "./admin-order.schema";
import { requireAdmin } from "../../middlewares/requireAdmin";


const router = Router();

// Seluruh endpoint admin wajib terautentikasi dan memiliki role ADMIN
router.use(authenticate, requireAdmin);


router.get(
  "/",
  validate(listAdminOrdersSchema),
  listAdminOrdersController,
);

// Wajib di atas "/:orderId"
router.get(
  "/export",
  validate(exportAdminOrdersSchema),
  exportAdminOrdersController,
);

router.get(
  "/:orderId",
  validate(getAdminOrderByIdSchema),
  getAdminOrderByIdController,
);

router.patch(
  "/:orderId/status",
  validate(updateAdminOrderStatusSchema),
  updateAdminOrderStatusController,
);

router.post(
  "/:orderId/cancel",
  validate(adminCancelOrderSchema),
  adminCancelOrderController,
);

export default router;

