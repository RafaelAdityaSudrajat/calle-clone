import { NextFunction, Request, Response } from "express";
import catchAsync from "../../lib/catchAsync";
import {
  GetCatalogProductDetailParams,
  ListCatalogProductsQuery,
} from "./catalog.schema";
import {
  getCatalogProductDetailService,
  listCatalogCategoriesService,
  listCatalogProductsService,
} from "./catalog.service";

export const listCatalogCategoriesController = catchAsync(
  async (_req: Request, res: Response, _next: NextFunction) => {
    const data = await listCatalogCategoriesService();

    res.status(200).json({
      success: true,
      message: "Catalog categories retrieved successfully",
      data,
    });
  },
);

export const listCatalogProductsController = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const query = (req as any).validatedQuery as ListCatalogProductsQuery;
    const data = await listCatalogProductsService(query);

    res.status(200).json({
      success: true,
      message: "Catalog products retrieved successfully",
      data,
    });
  },
);

export const getCatalogProductDetailController = catchAsync(
  async (req: Request, res: Response, _next: NextFunction) => {
    const { slug } = req.params as unknown as GetCatalogProductDetailParams;
    const data = await getCatalogProductDetailService(slug);

    res.status(200).json({
      success: true,
      message: "Product detail retrieved successfully",
      data,
    });
  },
);