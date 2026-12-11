import {
  AuditEvent,
  OrderStatus,
  PaymentStatus,
  Prisma,
} from "../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { toMoneyString } from "../cart/money";
import { toPaymentDto } from "../payments/payment.service";
import { AdminOrderErrors } from "./admin-order.errors";
import type {
  AdminCancelOrderInput,
  ExportAdminOrdersQuery,
  ListAdminOrdersQuery,
  UpdateAdminOrderStatusInput,
} from "./admin-order.schema";
import type {
  AdminOrderAuditLogDto,
  AdminOrderDetailDto,
  AdminOrderListDto,
  AdminOrderSummaryDto,
  AdminRequestContext,
} from "./admin-order.dto";

const MAX_CSV_EXPORT_ROWS = 1000;

const ALLOWED_FORWARD_TRANSITIONS: Record<OrderStatus, OrderStatus | null> = {
  PENDING_PAYMENT: null, // Hanya boleh lewat webhook PAID atau cancel
  PAID: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "DELIVERED",
  DELIVERED: null,
  CANCELLED: null,
};

type AdminOrderFull = Prisma.OrderGetPayload<{
  include: {
    user: { select: { id: true; email: true } };
    items: { orderBy: { createdAt: "asc" } };
    payments: { orderBy: { createdAt: "desc" } };
  };
}>;

// ── Security Helpers: PII Masking & CSV Injection Sanitizer ──────

export function maskPhoneNumber(rawPhone: string): string {
  const cleaned = rawPhone.trim();
  if (cleaned.length <= 4) {
    return "****";
  }
  if (cleaned.length <= 7) {
    return `${cleaned.slice(0, 2)}***${cleaned.slice(-2)}`;
  }
  return `${cleaned.slice(0, 4)}****${cleaned.slice(-3)}`;
}

/**
 * Mencegah CSV Formula Injection (Excel / Google Sheets) jika sel diawali
 * karakter rumus (=, +, -, @, tab, CR) setelah spasi opsional.
 */
function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '""';
  }

  let str = String(value);
  if (/^[\s]*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  return `"${str.replace(/"/g, '""')}"`;
}

// ── Query & DTO Helpers ──────────────────────────────────────────

function buildAdminOrderWhere(filters: {
  status?: OrderStatus;
  payment_status?: PaymentStatus;
  date_from?: string;
  date_to?: string;
  search?: string;
}): Prisma.OrderWhereInput {
  const { status, payment_status, date_from, date_to, search } = filters;

  const createdAtFilter: Prisma.DateTimeFilter = {};
  if (date_from) {
    createdAtFilter.gte = new Date(`${date_from}T00:00:00.000Z`);
  }
  if (date_to) {
    createdAtFilter.lte = new Date(`${date_to}T23:59:59.999Z`);
  }

  return {
    ...(status ? { status } : {}),
    ...(payment_status ? { paymentStatus: payment_status } : {}),
    ...(date_from || date_to ? { createdAt: createdAtFilter } : {}),
    ...(search
      ? {
          OR: [
            { id: { contains: search, mode: "insensitive" } },
            { user: { email: { contains: search, mode: "insensitive" } } },
            {
              shippingRecipientName: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              trackingNumber: {
                contains: search,
                mode: "insensitive",
              },
            },
            {
              payments: {
                some: {
                  referenceCode: { contains: search, mode: "insensitive" },
                },
              },
            },
          ],
        }
      : {}),
  };
}

async function lockOrderRow(
  tx: Prisma.TransactionClient,
  orderId: string,
): Promise<void> {
  await tx.$queryRaw`
    SELECT id
    FROM "Order"
    WHERE id = ${orderId}
    FOR UPDATE
  `;
}

async function fetchOrderAuditLogs(
  targetUserId: string,
): Promise<AdminOrderAuditLogDto[]> {
  const logs = await prisma.auditLog.findMany({
    where: {
      targetUserId,
      event: {
        in: [
          AuditEvent.ADMIN_ORDER_STATUS_UPDATED,
          AuditEvent.ADMIN_ORDER_CANCELLED,
          AuditEvent.ADMIN_ORDER_REFUNDED,
        ],
      },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      actor: { select: { email: true } },
    },
  });

  return logs.map((l) => ({
    id: l.id,
    event: l.event,
    actor_email: l.actor?.email ?? null,
    ip_address: l.ipAddress,
    created_at: l.createdAt.toISOString(),
  }));
}

function toAdminOrderDetailDto(
  order: AdminOrderFull,
  auditLogs: AdminOrderAuditLogDto[],
): AdminOrderDetailDto {
  return {
    id: order.id,
    status: order.status,
    payment_status: order.paymentStatus,
    total_amount: toMoneyString(order.totalAmount),
    customer: {
      id: order.user.id,
      email: order.user.email,
    },
    shipping_address: {
      recipient_name: order.shippingRecipientName,
      phone: order.shippingPhone,
      address_line: order.shippingAddressLine,
      city: order.shippingCity,
      postal_code: order.shippingPostalCode,
    },
    items: order.items.map((i) => ({
      id: i.id,
      product_variant_id: i.productVariantId,
      product_name: i.productName,
      variant_sku: i.variantSku,
      unit_price: toMoneyString(i.unitPrice),
      quantity: i.quantity,
      subtotal: toMoneyString(i.subtotal),
    })),
    payments: order.payments.map(toPaymentDto),
    audit_logs: auditLogs,
    idempotency_key: order.idempotencyKey,
    courier: order.courier,
    tracking_number: order.trackingNumber,
    expires_at: order.expiresAt.toISOString(),
    processing_at: order.processingAt ? order.processingAt.toISOString() : null,
    shipped_at: order.shippedAt ? order.shippedAt.toISOString() : null,
    delivered_at: order.deliveredAt ? order.deliveredAt.toISOString() : null,
    paid_at: order.paidAt ? order.paidAt.toISOString() : null,
    cancelled_at: order.cancelledAt ? order.cancelledAt.toISOString() : null,
    refunded_at: order.refundedAt ? order.refundedAt.toISOString() : null,
    cancel_reason: order.cancelReason,
    created_at: order.createdAt.toISOString(),
    updated_at: order.updatedAt.toISOString(),
  };
}

// ── 1. GET /api/v1/admin/orders ──────────────────────────────────

export async function getAdminOrdersService(
  query: ListAdminOrdersQuery,
): Promise<AdminOrderListDto> {
  const { page, limit } = query;
  const skip = (page - 1) * limit;
  const where = buildAdminOrderWhere(query);

  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: limit,
      select: {
        id: true,
        status: true,
        paymentStatus: true,
        totalAmount: true,
        shippingRecipientName: true,
        shippingPhone: true,
        courier: true,
        trackingNumber: true,
        expiresAt: true,
        paidAt: true,
        createdAt: true,
        user: { select: { id: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);

  const orders: AdminOrderSummaryDto[] = rows.map((o) => ({
    id: o.id,
    status: o.status,
    payment_status: o.paymentStatus,
    total_amount: toMoneyString(o.totalAmount),
    total_items: o._count.items,
    customer: {
      id: o.user.id,
      email: o.user.email,
    },
    shipping_recipient_name: o.shippingRecipientName,
    shipping_phone_masked: maskPhoneNumber(o.shippingPhone),
    courier: o.courier,
    tracking_number: o.trackingNumber,
    expires_at: o.expiresAt.toISOString(),
    paid_at: o.paidAt ? o.paidAt.toISOString() : null,
    created_at: o.createdAt.toISOString(),
  }));

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      total_pages: totalPages,
    },
  };
}

// ── 2. GET /api/v1/admin/orders/export ───────────────────────────

export async function exportAdminOrdersCsvService(
  query: ExportAdminOrdersQuery,
  ctx: AdminRequestContext,
): Promise<{ filename: string; csvContent: string }> {
  const where = buildAdminOrderWhere(query);

  const rows = await prisma.order.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_CSV_EXPORT_ROWS,
    include: {
      user: { select: { email: true } },
      items: {
        orderBy: { createdAt: "asc" },
        select: { variantSku: true, quantity: true },
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      event: AuditEvent.ADMIN_ORDERS_EXPORTED,
      actorUserId: ctx.actorUserId,
      targetUserId: null,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    },
  });

  const headers = [
    "Order ID",
    "Created At (UTC)",
    "Order Status",
    "Payment Status",
    "Total Amount (IDR)",
    "Customer Email",
    "Recipient Name",
    "Phone",
    "Address",
    "City",
    "Postal Code",
    "Courier",
    "Tracking Number",
    "Items (SKU x Qty)",
    "Paid At (UTC)",
  ];

  const lines: string[] = [headers.map(sanitizeCsvCell).join(",")];

  for (const row of rows) {
    const itemsSummary = row.items
      .map((i) => `${i.variantSku} x${i.quantity}`)
      .join("; ");

    const cells = [
      row.id,
      row.createdAt.toISOString(),
      row.status,
      row.paymentStatus,
      toMoneyString(row.totalAmount),
      row.user.email,
      row.shippingRecipientName,
      row.shippingPhone,
      row.shippingAddressLine,
      row.shippingCity,
      row.shippingPostalCode,
      row.courier ?? "",
      row.trackingNumber ?? "",
      itemsSummary,
      row.paidAt ? row.paidAt.toISOString() : "",
    ];

    lines.push(cells.map(sanitizeCsvCell).join(","));
  }

  const today = new Date().toISOString().slice(0, 10);
  // Prefix UTF-8 BOM agar karakter terbaca rapi saat dibuka di Microsoft Excel
  const csvContent = `\uFEFF${lines.join("\r\n")}`;

  return {
    filename: `orders-export-${today}.csv`,
    csvContent,
  };
}

// ── 3. GET /api/v1/admin/orders/:orderId ─────────────────────────

export async function getAdminOrderByIdService(
  orderId: string,
): Promise<AdminOrderDetailDto> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { id: true, email: true } },
      items: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) {
    throw AdminOrderErrors.notFound();
  }

  const auditLogs = await fetchOrderAuditLogs(order.userId);
  return toAdminOrderDetailDto(order, auditLogs);
}

// ── 4. PATCH /api/v1/admin/orders/:orderId/status ────────────────

export async function updateAdminOrderStatusService(
  orderId: string,
  input: UpdateAdminOrderStatusInput,
  ctx: AdminRequestContext,
): Promise<AdminOrderDetailDto> {
  const updatedOrder = await prisma.$transaction(async (tx) => {
    const exists = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true },
    });

    if (!exists) {
      throw AdminOrderErrors.notFound();
    }

    await lockOrderRow(tx, orderId);

    const order = await tx.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw AdminOrderErrors.notFound();
    }

    const expectedNext = ALLOWED_FORWARD_TRANSITIONS[order.status];
    if (expectedNext !== input.status) {
      throw AdminOrderErrors.invalidTransition(order.status, input.status);
    }

    const now = new Date();
    const updateData: Prisma.OrderUpdateInput = {
      status: input.status,
    };

    if (input.status === "PROCESSING") {
      updateData.processingAt = now;
    } else if (input.status === "SHIPPED") {
      updateData.courier = input.courier!;
      updateData.trackingNumber = input.tracking_number!;
      updateData.shippedAt = now;
    } else if (input.status === "DELIVERED") {
      updateData.deliveredAt = now;
    }

    await tx.order.update({
      where: { id: order.id },
      data: updateData,
    });

    await tx.auditLog.create({
      data: {
        event: AuditEvent.ADMIN_ORDER_STATUS_UPDATED,
        actorUserId: ctx.actorUserId,
        targetUserId: order.userId,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
      },
    });

    return tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: {
        user: { select: { id: true, email: true } },
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });
  });

  const auditLogs = await fetchOrderAuditLogs(updatedOrder.userId);
  return toAdminOrderDetailDto(updatedOrder, auditLogs);
}

// ── 5. POST /api/v1/admin/orders/:orderId/cancel ─────────────────

export async function adminCancelOrderService(
  orderId: string,
  input: AdminCancelOrderInput,
  ctx: AdminRequestContext,
): Promise<AdminOrderDetailDto> {
  const updatedOrder = await prisma.$transaction(async (tx) => {
    const exists = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true },
    });

    if (!exists) {
      throw AdminOrderErrors.notFound();
    }

    await lockOrderRow(tx, orderId);

    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        items: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) {
      throw AdminOrderErrors.notFound();
    }

    // BR-ADM-ORD-02: Hanya diizinkan sebelum SHIPPED (PENDING_PAYMENT, PAID, PROCESSING)
    const isUnpaidCancel = order.status === "PENDING_PAYMENT";
    const isPreShipRefund =
      order.status === "PAID" || order.status === "PROCESSING";

    if (!isUnpaidCancel && !isPreShipRefund) {
      throw AdminOrderErrors.cannotBeCancelled(
        `Cannot cancel or refund order in ${order.status} status`,
      );
    }

    const now = new Date();
    const isAlreadyExpired = isUnpaidCancel && order.expiresAt <= now;
    const reasonText = isAlreadyExpired
      ? "PAYMENT_EXPIRED"
      : `Admin: ${input.reason}`;

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        paymentStatus: isPreShipRefund ? "REFUNDED" : order.paymentStatus,
        cancelledAt: now,
        refundedAt: isPreShipRefund ? now : order.refundedAt,
        cancelReason: reasonText,
      },
    });

    await tx.payment.updateMany({
      where: { orderId: order.id, status: "PENDING" },
      data: { status: isAlreadyExpired ? "EXPIRED" : "CANCELLED" },
    });

    // Urutkan productVariantId ASC agar urutan row-lock konsisten (anti-deadlock)
    const sortedItems = [...order.items].sort((a, b) =>
      a.productVariantId.localeCompare(b.productVariantId),
    );

    for (const item of sortedItems) {
      if (isPreShipRefund) {
        // BR-ADM-ORD-03: Pulihkan stok + kurangi soldCount secara atomik dengan floor 0
        const variant = await tx.productVariant.findUnique({
          where: { id: item.productVariantId },
          select: { soldCount: true },
        });
        const nextSoldCount = Math.max(
          0,
          (variant?.soldCount ?? 0) - item.quantity,
        );

        await tx.productVariant.update({
          where: { id: item.productVariantId },
          data: {
            stock: { increment: item.quantity },
            soldCount: nextSoldCount,
          },
        });
      } else {
        await tx.productVariant.update({
          where: { id: item.productVariantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        event: isPreShipRefund
          ? AuditEvent.ADMIN_ORDER_REFUNDED
          : AuditEvent.ADMIN_ORDER_CANCELLED,
        actorUserId: ctx.actorUserId,
        targetUserId: order.userId,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
      },
    });

    return tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: {
        user: { select: { id: true, email: true } },
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });
  });

  const auditLogs = await fetchOrderAuditLogs(updatedOrder.userId);
  return toAdminOrderDetailDto(updatedOrder, auditLogs);
}