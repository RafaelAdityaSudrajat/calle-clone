import type {
  AuditEvent,
  OrderStatus,
  PaymentStatus,
} from "../../generated/prisma";
import type {
  PaymentDto,
  PaymentOrderItemDto,
  PaymentShippingAddressDto,
} from "../payments/payment.dto";

export type AdminRequestContext = {
  actorUserId: string;
  ipAddress: string | null;
  userAgent: string | null;
};

export type AdminOrderCustomerDto = {
  id: string;
  email: string;
};

export type AdminOrderSummaryDto = {
  id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  total_amount: string;
  total_items: number;
  customer: AdminOrderCustomerDto;
  shipping_recipient_name: string;
  /** Disamarkan di endpoint list (contoh: "0812****890") untuk mencegah kebocoran PII massal */
  shipping_phone_masked: string;
  courier: string | null;
  tracking_number: string | null;
  expires_at: string;
  paid_at: string | null;
  created_at: string;
};

export type AdminOrderListDto = {
  orders: AdminOrderSummaryDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};

export type AdminOrderAuditLogDto = {
  id: string;
  event: AuditEvent;
  actor_email: string | null;
  ip_address: string | null;
  created_at: string;
};

export type AdminOrderDetailDto = {
  id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  total_amount: string;
  customer: AdminOrderCustomerDto;
  /** Alamat & nomor telepon lengkap (unmasked) hanya dimuat di endpoint detail */
  shipping_address: PaymentShippingAddressDto;
  items: PaymentOrderItemDto[];
  payments: PaymentDto[];
  audit_logs: AdminOrderAuditLogDto[];
  idempotency_key: string;
  courier: string | null;
  tracking_number: string | null;
  expires_at: string;
  processing_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  paid_at: string | null;
  cancelled_at: string | null;
  refunded_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
};