import { Router} from "express";
import { authenticate, type AuthRequest } from "../../middlewares/authenticate";
import { validate } from "../../middlewares/validate";
import { getAdminAnalyticsController } from "./admin-analytics.controller";
import { getAdminAnalyticsSchema } from "./admin-analytics.schema";
import { requireAdmin } from "../../middlewares/requireAdmin";

const router = Router();

router.get(
  "/",
  authenticate,
  requireAdmin ,
  validate(getAdminAnalyticsSchema),
  getAdminAnalyticsController,
);

export default router;