import crypto from "node:crypto";
import {
  PaymentMethod,
  Prisma,
  type Order,
  type OrderItem,
  type Payment,
} from "../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { toMoneyString } from "../cart/money";
import { PaymentErrors } from "./payment.errors";
import type {
  InitiatePaymentInput,
  PaymentWebhookInput,
} from "./payment.schema";
import type {
  InitiatePaymentResultDto,
  OrderWithPaymentDetailDto,
  PaymentDto,
} from "./payment.dto";

const MAX_WEBHOOK_AGE_SECONDS = 300; // 5 menit window anti-replay attack

type OrderFull = Order & {
  items: OrderItem[];
  payments: Payment[];
};

// ── Security Helpers (HMAC-SHA256 + Timing-Safe Comparison) ──────

function getWebhookSecret(): string {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "PAYMENT_WEBHOOK_SECRET is missing or too short (min 16 chars)",
    );
  }
  return secret;
}

export function signWebhookPayload(
  rawBody: string,
  timestampSeconds: number,
): string {
  const secret = getWebhookSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(`${timestampSeconds}.${rawBody}`)
    .digest("hex");
}

export function verifyWebhookSignature(
  rawBody: string,
  timestampSeconds: number,
  providedSignature: string,
): void {
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (
    !Number.isFinite(timestampSeconds) ||
    Math.abs(nowSeconds - timestampSeconds) > MAX_WEBHOOK_AGE_SECONDS
  ) {
    throw PaymentErrors.webhookTimestampExpired();
  }

  const expectedSignature = signWebhookPayload(rawBody, timestampSeconds);

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const providedBuf = Buffer.from(providedSignature, "utf8");

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    throw PaymentErrors.invalidWebhookSignature();
  }
}

// ── Locking & DTO Helpers ────────────────────────────────────────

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

function generateReferenceCode(method: PaymentMethod): string {
  const randomDigits = crypto.randomInt(100_000_000_000, 999_999_999_999);
  const randomHex = crypto.randomBytes(5).toString("hex").toUpperCase();

  switch (method) {
    case "VIRTUAL_ACCOUNT_BCA":
      return `8801${randomDigits}`;
    case "VIRTUAL_ACCOUNT_MANDIRI":
      return `8902${randomDigits}`;
    case "QRIS":
      return `QRIS-${randomHex}`;
    case "EWALLET_GOPAY":
      return `GOPAY-${randomDigits}`;
  }
}

export function toPaymentDto(payment: Payment): PaymentDto {
  return {
    id: payment.id,
    order_id: payment.orderId,
    provider: payment.provider,
    method: payment.method,
    reference_code: payment.referenceCode,
    amount: toMoneyString(payment.amount),
    status: payment.status,
    expires_at: payment.expiresAt.toISOString(),
    paid_at: payment.paidAt ? payment.paidAt.toISOString() : null,
    created_at: payment.createdAt.toISOString(),
  };
}

function selectActivePayment(payments: Payment[]): PaymentDto | null {
  // Prioritaskan PAID, lalu PENDING terbaru
  const paid = payments.find((p) => p.status === "PAID");
  if (paid) return toPaymentDto(paid);

  const pending = payments.find((p) => p.status === "PENDING");
  if (pending) return toPaymentDto(pending);

  return null;
}

export function toOrderWithPaymentDetailDto(
  order: OrderFull,
): OrderWithPaymentDetailDto {
  return {
    id: order.id,
    status: order.status,
    payment_status: order.paymentStatus,
    total_amount: toMoneyString(order.totalAmount),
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
    courier: order.courier, // BARU
    tracking_number: order.trackingNumber, // BARU
    expires_at: order.expiresAt.toISOString(),
    processing_at: order.processingAt ? order.processingAt.toISOString() : null, // BARU
    shipped_at: order.shippedAt ? order.shippedAt.toISOString() : null, // BARU
    delivered_at: order.deliveredAt ? order.deliveredAt.toISOString() : null, // BARU
    paid_at: order.paidAt ? order.paidAt.toISOString() : null,
    cancelled_at: order.cancelledAt ? order.cancelledAt.toISOString() : null,
    refunded_at: order.refundedAt ? order.refundedAt.toISOString() : null, // BARU
    cancel_reason: order.cancelReason,
    active_payment: selectActivePayment(order.payments),
    created_at: order.createdAt.toISOString(),
    updated_at: order.updatedAt.toISOString(),
  };
}

/**
 * Helper internal: membatalkan order kedaluwarsa & mengembalikan stok varian
 * di dalam transaksi yang sudah memegang lock baris Order.
 */
async function expireLockedOrder(
  tx: Prisma.TransactionClient,
  order: Order & { items: OrderItem[] },
): Promise<void> {
  const now = new Date();

  await tx.order.update({
    where: { id: order.id },
    data: {
      status: "CANCELLED",
      cancelledAt: now,
      cancelReason: "PAYMENT_EXPIRED",
    },
  });

  await tx.payment.updateMany({
    where: { orderId: order.id, status: "PENDING" },
    data: { status: "EXPIRED" },
  });

  // Urutkan berdasarkan productVariantId ASC agar urutan lock baris selalu konsisten (anti-deadlock)
  const sortedItems = [...order.items].sort((a, b) =>
    a.productVariantId.localeCompare(b.productVariantId),
  );

  for (const item of sortedItems) {
    await tx.productVariant.update({
      where: { id: item.productVariantId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

// ── 1. POST /orders/:orderId/payments ────────────────────────────

export async function initiatePaymentService(
  userId: string,
  orderId: string,
  input: InitiatePaymentInput,
): Promise<InitiatePaymentResultDto> {
  const outcome = await prisma.$transaction(async (tx) => {
    const candidate = await tx.order.findFirst({
      where: { id: orderId, userId },
      select: { id: true },
    });

    if (!candidate) {
      throw PaymentErrors.orderNotFound();
    }

    await lockOrderRow(tx, candidate.id);

    const order = await tx.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!order) {
      throw PaymentErrors.orderNotFound();
    }

    // Lazy expiration: jika sudah melewati batas 1 jam, hanguskan & kembalikan stok dulu
    if (order.status === "PENDING_PAYMENT" && order.expiresAt <= new Date()) {
      await expireLockedOrder(tx, order);
      return { kind: "EXPIRED" as const };
    }

    if (order.status !== "PENDING_PAYMENT") {
      throw PaymentErrors.orderNotPayable();
    }

    const activePending = order.payments.find((p) => p.status === "PENDING");

    // BR-PAY-01: Jika metode sama dengan Payment PENDING aktif, kembalikan yang ada (idempoten)
    if (activePending && activePending.method === input.method) {
      return {
        kind: "REUSED" as const,
        payment: activePending,
      };
    }

    // Jika ganti metode bayar, batalkan percobaan PENDING sebelumnya
    if (activePending) {
      await tx.payment.updateMany({
        where: { orderId: order.id, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
    }

    // Buat percobaan pembayaran baru; expiresAt TETAP mewarisi Order.expiresAt (anti-lock abuse)
    const createdPayment = await tx.payment.create({
      data: {
        orderId: order.id,
        provider: "SIMULATOR",
        method: input.method,
        referenceCode: generateReferenceCode(input.method),
        amount: order.totalAmount,
        status: "PENDING",
        expiresAt: order.expiresAt,
      },
    });

    return {
      kind: "CREATED" as const,
      payment: createdPayment,
    };
  });

  // Dilempar setelah transaksi commit agar perubahan status EXPIRED + restore stok tersimpan
  if (outcome.kind === "EXPIRED") {
    throw PaymentErrors.orderExpired();
  }

  return {
    payment: toPaymentDto(outcome.payment),
    created: outcome.kind === "CREATED",
  };
}

// ── 2. POST /payments/webhook ────────────────────────────────────

export async function processPaymentWebhookService(
  input: PaymentWebhookInput,
  rawAuditPayload: Prisma.InputJsonValue,
): Promise<OrderWithPaymentDetailDto> {
  return prisma.$transaction(async (tx) => {
    const paymentCandidate = await tx.payment.findUnique({
      where: { referenceCode: input.referenceCode },
      select: { id: true, orderId: true },
    });

    if (!paymentCandidate) {
      throw PaymentErrors.paymentNotFound();
    }

    // Selalu kunci Order lebih dulu sebelum mengubah Payment maupun ProductVariant
    await lockOrderRow(tx, paymentCandidate.orderId);

    const payment = await tx.payment.findUnique({
      where: { id: paymentCandidate.id },
    });

    const order = await tx.order.findUnique({
      where: { id: paymentCandidate.orderId },
      include: {
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!payment || !order) {
      throw PaymentErrors.paymentNotFound();
    }

    // BR-PAY-04: Validasi nominal wajib sama persis dengan Prisma.Decimal
    const incomingAmount = new Prisma.Decimal(input.amount);
    if (!incomingAmount.equals(payment.amount)) {
      throw PaymentErrors.amountMismatch();
    }

    // BR-PAY-03: Idempotensi webhook — jika sudah berstatus final yang sama, langsung return
    if (payment.status === "PAID") {
      return toOrderWithPaymentDetailDto(order);
    }

    if (input.status === "FAILED") {
      if (payment.status === "PENDING") {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: "FAILED",
            rawWebhookPayload: rawAuditPayload,
          },
        });
      }

      const refreshed = await tx.order.findUniqueOrThrow({
        where: { id: order.id },
        include: {
          items: { orderBy: { createdAt: "asc" } },
          payments: { orderBy: { createdAt: "desc" } },
        },
      });
      return toOrderWithPaymentDetailDto(refreshed);
    }

    // input.status === "PAID"
    // BR-PAY-02: Late webhook setelah order terlanjur CANCELLED / EXPIRED (stok sudah kembali ke publik)
    if (
      order.status === "CANCELLED" ||
      payment.status === "EXPIRED" ||
      payment.status === "CANCELLED"
    ) {
      await tx.payment.update({
        where: { id: payment.id },
        data: { rawWebhookPayload: rawAuditPayload },
      });

      if (order.status === "CANCELLED" && order.paymentStatus === "UNPAID") {
        await tx.order.update({
          where: { id: order.id },
          data: { paymentStatus: "REFUNDED" },
        });
      }

      const refreshed = await tx.order.findUniqueOrThrow({
        where: { id: order.id },
        include: {
          items: { orderBy: { createdAt: "asc" } },
          payments: { orderBy: { createdAt: "desc" } },
        },
      });
      return toOrderWithPaymentDetailDto(refreshed);
    }

    // Jika order sudah terlanjur PAID dari percobaan pembayaran lain
    if (order.status === "PAID") {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "CANCELLED",
          rawWebhookPayload: rawAuditPayload,
        },
      });

      const refreshed = await tx.order.findUniqueOrThrow({
        where: { id: order.id },
        include: {
          items: { orderBy: { createdAt: "asc" } },
          payments: { orderBy: { createdAt: "desc" } },
        },
      });
      return toOrderWithPaymentDetailDto(refreshed);
    }

    // Normal Settlement: PENDING_PAYMENT -> PAID
    const now = new Date();

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        paidAt: now,
        rawWebhookPayload: rawAuditPayload,
      },
    });

    await tx.payment.updateMany({
      where: {
        orderId: order.id,
        id: { not: payment.id },
        status: "PENDING",
      },
      data: { status: "CANCELLED" },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        paymentStatus: "PAID",
        paidAt: now,
      },
    });

    // Increment ProductVariant.soldCount secara atomik (urut ASC untuk anti-deadlock)
    const sortedItems = [...order.items].sort((a, b) =>
      a.productVariantId.localeCompare(b.productVariantId),
    );
    for (const item of sortedItems) {
      await tx.productVariant.update({
        where: { id: item.productVariantId },
        data: { soldCount: { increment: item.quantity } },
      });
    }

    const settledOrder = await tx.order.findUniqueOrThrow({
      where: { id: order.id },
      include: {
        items: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    });

    return toOrderWithPaymentDetailDto(settledOrder);
  });
}

// ── 3. POST /payments/:paymentId/simulate ────────────────────────

export async function simulatePaymentService(
  userId: string,
  paymentId: string,
  action: "PAY" | "FAIL",
): Promise<OrderWithPaymentDetailDto> {
  // Anti-IDOR: pastikan payment benar-benar milik order milik user ini
  const payment = await prisma.payment.findFirst({
    where: {
      id: paymentId,
      order: { userId },
    },
  });

  if (!payment) {
    throw PaymentErrors.paymentNotFound();
  }

  const webhookPayload = {
    reference_code: payment.referenceCode,
    status: action === "PAY" ? ("PAID" as const) : ("FAILED" as const),
    amount: toMoneyString(payment.amount),
    external_event_id: `sim_${crypto.randomUUID()}`,
  };

  // Lewati pipeline penandatanganan & verifikasi HMAC resmi yang sama dengan webhook eksternal
  const rawBody = JSON.stringify(webhookPayload);
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signWebhookPayload(rawBody, timestamp);
  verifyWebhookSignature(rawBody, timestamp, signature);

  return processPaymentWebhookService(
    {
      referenceCode: webhookPayload.reference_code,
      status: webhookPayload.status,
      amount: webhookPayload.amount,
      externalEventId: webhookPayload.external_event_id,
    },
    webhookPayload,
  );
}