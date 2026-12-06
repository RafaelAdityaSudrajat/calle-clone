import { Router } from "express";
import { validate } from "../../middlewares/validate";
import {
  getCatalogProductDetailConfig,
  listCatalogProductsConfig,
} from "./catalog.schema";
import {
  getCatalogProductDetailController,
  listCatalogCategoriesController,
  listCatalogProductsController,
} from "./catalog.controller";

const router = Router();

router.get("/categories", listCatalogCategoriesController);

router.get(
  "/products",
  validate(listCatalogProductsConfig),
  listCatalogProductsController,
);

router.get(
  "/products/:slug",
  validate(getCatalogProductDetailConfig),
  getCatalogProductDetailController,
);

export default router;