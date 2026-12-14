// Paket dan pesanan premium (Handoff FE v2, bagian 4.7; kontrak pembayaran
// Midtrans). Harga dan paket SELALU dari backend, tidak ditulis di FE.
export interface PremiumPlan {
  id: string;
  code: string;
  name: string;
  durationDays: number;
  priceIdr: number;
}

export type PremiumOrderStatus = "pending" | "paid" | "expired" | "failed";

export interface PremiumOrder {
  id: string;
  planName: string;
  durationDays: number;
  amountIdr: number;
  status: PremiumOrderStatus;
  // Terisi hanya bila status pending.
  paymentUrl?: string;
  createdAt: string;
  expiresAt?: string;
  paidAt?: string;
  activatedUntil?: string;
}
