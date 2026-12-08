import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CatalogProductListParams } from "../model/catalog.types";
import {
  getCatalogCategories,
  getCatalogProductBySlug,
  getCatalogProducts,
} from "./catalog.api";

export const catalogKeys = {
  all: ["catalog"] as const,
  categories: () => [...catalogKeys.all, "categories"] as const,
  lists: () => [...catalogKeys.all, "list"] as const,
  list: (params: CatalogProductListParams) =>
    [...catalogKeys.lists(), params] as const,
  details: () => [...catalogKeys.all, "detail"] as const,
  detail: (slug: string) => [...catalogKeys.details(), slug] as const,
};

export const useCatalogCategories = () =>
  useQuery({
    queryKey: catalogKeys.categories(),
    queryFn: ({ signal }) => getCatalogCategories(signal),
    staleTime: 5 * 60_000,
  });

export const useCatalogProducts = (params: CatalogProductListParams = {}) =>
  useQuery({
    queryKey: catalogKeys.list(params),
    queryFn: ({ signal }) => getCatalogProducts(params, signal),
    placeholderData: keepPreviousData,
  });

export const useCatalogProductDetail = (slug: string) =>
  useQuery({
    queryKey: catalogKeys.detail(slug),
    queryFn: ({ signal }) => getCatalogProductBySlug(slug, signal),
    enabled: Boolean(slug),
  });