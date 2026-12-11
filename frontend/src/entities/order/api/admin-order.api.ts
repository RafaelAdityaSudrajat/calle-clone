import { z } from "zod";
import { apiResponseSchema, http } from "@/shared/api";
import {
  adminOrderDetailSchema,
  adminOrderListResponseSchema,
} from "../model/admin-order.schema";
import type {
  AdminCancelOrderPayload,
  AdminOrderFilterParams,
  AdminOrderListParams,
  UpdateAdminOrderStatusPayload,
} from "../model/admin-order.types";

const ADMIN_ORDERS_BASE = "/admin/orders";

const parse = <T extends z.ZodType>(schema: T, body: unknown): z.output<T> => {
  const parsed = apiResponseSchema(schema).parse(body) as { data: z.output<T> };
  return parsed.data;
};

const extractFilenameFromDisposition = (
  headerValue: string | undefined,
): string => {
  if (headerValue) {
    const match = /filename="?([^";\n]+)"?/i.exec(headerValue);
    if (match?.[1]) return match[1];
  }
  const today = new Date().toISOString().slice(0, 10);
  return `orders-export-${today}.csv`;
};

export const getAdminOrders = async (
  params: AdminOrderListParams = {},
  signal?: AbortSignal,
) => {
  const res = await http.get(ADMIN_ORDERS_BASE, {
    signal,
    params: {
      page: params.page,
      limit: params.limit,
      status: params.status,
      payment_status: params.payment_status,
      date_from: params.date_from,
      date_to: params.date_to,
      search: params.search,
    },
  });
  return parse(adminOrderListResponseSchema, res.data);
};

export const exportAdminOrdersCsv = async (
  params: AdminOrderFilterParams = {},
): Promise<{ filename: string }> => {
  try {
    const res = await http.get<Blob>(`${ADMIN_ORDERS_BASE}/export`, {
      responseType: "blob",
      params: {
        status: params.status,
        payment_status: params.payment_status,
        date_from: params.date_from,
        date_to: params.date_to,
        search: params.search,
      },
    });

    const filename = extractFilenameFromDisposition(
      res.headers["content-disposition"] as string | undefined,
    );

    const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
    const objectUrl = window.URL.createObjectURL(blob);

    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(objectUrl);

    return { filename };
  } catch (err: unknown) {
    // Jika server mengembalikan JSON error dalam bentuk Blob, baca pesan error-nya
    if (
      typeof err === "object" &&
      err !== null &&
      "response" in err &&
      typeof (err as { response?: { data?: unknown } }).response?.data ===
        "object" &&
      (err as { response?: { data?: unknown } }).response?.data instanceof Blob
    ) {
      const blob = (err as { response: { data: Blob } }).response.data;
      const text = await blob.text();
      try {
        const json = JSON.parse(text) as { message?: string };
        if (json.message) {
          throw new Error(json.message);
        }
      } catch (parseErr) {
        if (parseErr instanceof Error && parseErr.message !== text) {
          throw parseErr;
        }
      }
    }
    throw err;
  }
};

export const getAdminOrderById = async (
  orderId: string,
  signal?: AbortSignal,
) => {
  const res = await http.get(
    `${ADMIN_ORDERS_BASE}/${encodeURIComponent(orderId)}`,
    { signal },
  );
  return parse(adminOrderDetailSchema, res.data);
};

export const updateAdminOrderStatus = async (
  orderId: string,
  payload: UpdateAdminOrderStatusPayload,
) => {
  const res = await http.patch(
    `${ADMIN_ORDERS_BASE}/${encodeURIComponent(orderId)}/status`,
    payload,
  );
  return parse(adminOrderDetailSchema, res.data);
};

export const cancelAdminOrder = async (
  orderId: string,
  payload: AdminCancelOrderPayload,
) => {
  const res = await http.post(
    `${ADMIN_ORDERS_BASE}/${encodeURIComponent(orderId)}/cancel`,
    payload,
  );
  return parse(adminOrderDetailSchema, res.data);
};