import { AppError } from "../../lib/errors";

export const CatalogErrors = {
  productNotFound: () =>
    new AppError("Product not found", 404, "PRODUCT_NOT_FOUND"),

  internalError: () =>
    new AppError("An unexpected server error occurred", 500, "INTERNAL_ERROR"),
};