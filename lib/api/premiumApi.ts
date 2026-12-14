import { apiRequest, ApiError } from "@/lib/api/client";
import { asRec, toList, toNum, toStr, type Rec } from "@/lib/api/mappers";
import type {
  PremiumOrder,
  PremiumOrderStatus,
  PremiumPlan,
} from "@/lib/types/premiumOrder";

// Pembayaran premium siswa:
//   GET  /premium/plans            paket aktif (tanpa paginasi)
//   POST /premium/orders           body HANYA {plan_id}; 201 baru atau 200
//                                  (pesanan pending yang sama dipakai ulang)
//   GET  /premium/orders           pesanan milik sendiri
//   GET  /premium/orders/{id}
// Status pembayaran HANYA dibaca dari backend. Tanpa retry otomatis pada
// operasi menulis (POST).

const STATUSES: PremiumOrderStatus[] = ["pending", "paid", "expired", "failed"];

const mapPlan = (raw: Rec): PremiumPlan => ({
  id: toStr(raw.id),
  code: toStr(raw.code),
  name: toStr(raw.name),
  durationDays: toNum(raw.duration_days),
  priceIdr: toNum(raw.price_idr),
});

const mapOrder = (raw: Rec): PremiumOrder => {
  const status = toStr(raw.status).toLowerCase() as PremiumOrderStatus;
  const plan = asRec(raw.plan);
  return {
    id: toStr(raw.id),
    planName: toStr(plan.name),
    durationDays: toNum(raw.duration_days),
    amountIdr: toNum(raw.amount_idr),
    status: STATUSES.includes(status) ? status : "pending",
    paymentUrl: toStr(raw.payment_url) || undefined,
    createdAt: toStr(raw.created_at),
    expiresAt: toStr(raw.expires_at) || undefined,
    paidAt: toStr(raw.paid_at) || undefined,
    activatedUntil: toStr(raw.activated_until) || undefined,
  };
};

export const getPlansApi = async (): Promise<PremiumPlan[]> => {
  const { data } = await apiRequest<unknown>("/premium/plans");
  return toList(data).map(mapPlan);
};

export const createOrderApi = async (planId: string): Promise<PremiumOrder> => {
  const { data } = await apiRequest<unknown>("/premium/orders", {
    method: "POST",
    body: { plan_id: Number(planId) },
  });
  return mapOrder(asRec(data));
};

export const getOrdersApi = async (): Promise<PremiumOrder[]> => {
  const { data } = await apiRequest<unknown>("/premium/orders", {
    query: { per_page: 50 },
  });
  return toList(data).map(mapOrder);
};

export const getOrderApi = async (id: string): Promise<PremiumOrder> => {
  const { data } = await apiRequest<unknown>(`/premium/orders/${id}`);
  return mapOrder(asRec(data));
};

// payment_url harus alamat https milik penyedia: jangan mengarahkan ke
// skema lain (javascript:, data:, dll).
export const isSafePaymentUrl = (value?: string): value is string => {
  if (!value) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

// Pesan manusiawi untuk galat pembayaran. 422 plan_not_available dan 429
// memakai pesan dari backend bila ada.
export const paymentErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    if (error.code === "payment_gateway_error" || error.status === 502 || error.status === 503)
      return "Layanan pembayaran sedang bermasalah. Coba lagi beberapa saat lagi.";
    if (error.code === "plan_not_available")
      return "Paket ini tidak tersedia lagi. Muat ulang halaman lalu pilih paket lain.";
    if (error.status === 429)
      return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
    return error.message;
  }
  return error instanceof Error ? error.message : "Terjadi kesalahan.";
};

// Id pesanan yang baru dibuat disimpan untuk halaman kembali dari penyedia
// (alamat kembali tidak memuat id pesanan kita). Bukan data sensitif.
const ORDER_KEY = "premium_order_id";
export const rememberOrderId = (id: string) => {
  try {
    window.sessionStorage.setItem(ORDER_KEY, id);
  } catch {
    /* storage bisa diblokir */
  }
};
export const readOrderId = (): string | null => {
  try {
    return window.sessionStorage.getItem(ORDER_KEY);
  } catch {
    return null;
  }
};
export const forgetOrderId = () => {
  try {
    window.sessionStorage.removeItem(ORDER_KEY);
  } catch {
    /* abaikan */
  }
};

