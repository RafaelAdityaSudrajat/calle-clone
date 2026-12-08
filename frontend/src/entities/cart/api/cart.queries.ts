import { useQuery } from "@tanstack/react-query";
import { getCart } from "./cart.api";

export const cartKeys = {
  all: ["cart"] as const,
  detail: () => [...cartKeys.all, "detail"] as const,
};

export interface UseCartOptions {
  enabled?: boolean;
}

export const useCart = (options: UseCartOptions = {}) =>
  useQuery({
    queryKey: cartKeys.detail(),
    queryFn: ({ signal }) => getCart(signal),
    enabled: options.enabled ?? true,
  });