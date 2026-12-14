"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import StudentDashboardShell from "@/components/features/student/layout/StudentDashboardShell";
import { usePremium } from "@/hook/usePremium";
import {
  createOrderApi,
  getOrdersApi,
  getPlansApi,
  isSafePaymentUrl,
  paymentErrorMessage,
  rememberOrderId,
} from "@/lib/api/premiumApi";
import { legalLinks } from "@/lib/config/legal";
import type { PremiumOrder, PremiumPlan } from "@/lib/types/premiumOrder";
import {
  formatJakartaDate,
  formatJakartaDateTime,
  formatRupiah,
} from "@/lib/utils/date";
import { refreshPremiumStatus } from "@/redux/features/auth/authSlice";
import type { AppDispatch } from "@/redux/store";

const STATUS_LABEL: Record<PremiumOrder["status"], string> = {
  pending: "Menunggu pembayaran",
  paid: "Berhasil",
  expired: "Kedaluwarsa",
  failed: "Gagal",
};
const STATUS_STYLE: Record<PremiumOrder["status"], string> = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-emerald-50 text-emerald-700",
  expired: "bg-slate-100 text-slate-500",
  failed: "bg-rose-50 text-rose-700",
};

const durationLabel = (days: number) => {
  if (days === 30) return "1 bulan";
  if (days === 365) return "1 tahun";
  return `${days} hari`;
};

function StudentPremiumContent() {
  const dispatch = useDispatch<AppDispatch>();
  const { isPremium, premiumUntil } = usePremium();
  const [plans, setPlans] = useState<PremiumPlan[] | null>(null);
  const [orders, setOrders] = useState<PremiumOrder[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  // Penjaga klik ganda: state belum sempat ter-update di antara dua klik cepat.
  const submitting = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void dispatch(refreshPremiumStatus());
    Promise.all([getPlansApi(), getOrdersApi().catch(() => [])])
      .then(([planRows, orderRows]) => {
        if (cancelled) return;
        setPlans(planRows);
        setOrders(orderRows);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(paymentErrorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  const buy = async (plan: PremiumPlan) => {
    if (submitting.current) return;
    submitting.current = true;
    setBuyingId(plan.id);
    setError(null);
    try {
      // Tanpa retry otomatis. Pesanan pending yang sama dipakai ulang oleh BE.
      const order = await createOrderApi(plan.id);
      if (isSafePaymentUrl(order.paymentUrl)) {
        rememberOrderId(order.id);
        window.location.assign(order.paymentUrl);
        // Halaman akan berpindah: tombol sengaja dibiarkan nonaktif.
        return;
      }
      setError(
        "Halaman pembayaran belum tersedia untuk pesanan ini. Coba lagi beberapa saat lagi.",
      );
    } catch (err) {
      setError(paymentErrorMessage(err));
    }
    submitting.current = false;
    setBuyingId(null);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="rounded-3xl bg-gradient-to-br from-[#3474EC] to-[#1854C9] p-5 text-white shadow-[0_12px_30px_rgba(31,90,210,0.2)] sm:p-6">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[#BBD1FF]">
          Premium
        </p>
        <h2 className="mt-1 text-xl font-black sm:text-2xl">
          {isPremium
            ? `Premium aktif sampai ${formatJakartaDate(premiumUntil)}`
            : "Buka Papan Juara, poin total, dan level"}
        </h2>
        <p className="mt-1 text-sm text-white/75">
          {isPremium
            ? "Membayar lagi sebelum masa berlaku habis akan menambah masa dari akhir masa premium yang sekarang."
            : "Mengisi 7 kebiasaan tetap gratis. Premium membuka total poin, level, dan peringkat."}
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-black">Pilih paket</h3>
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700"
          >
            {error}
          </p>
        )}
        {loadError && (
          <p
            role="alert"
            className="rounded-xl bg-white p-4 text-sm font-bold text-red-600"
          >
            {loadError}
          </p>
        )}
        {!plans && !loadError && (
          <p className="text-sm font-bold text-slate-500">Memuat paket...</p>
        )}
        {plans && plans.length === 0 && (
          <p className="rounded-xl bg-white p-4 text-sm font-semibold text-slate-500">
            Belum ada paket yang tersedia saat ini.
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {plans?.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col justify-between rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(23,32,78,0.05)]"
            >
              <div>
                <p className="text-base font-black">{plan.name}</p>
                <p className="mt-0.5 text-sm text-slate-500">
                  Berlaku {durationLabel(plan.durationDays)}
                </p>
                <p className="mt-3 text-2xl font-black text-[#2F6FED]">
                  {formatRupiah(plan.priceIdr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void buy(plan)}
                disabled={buyingId !== null}
                className="mt-4 w-full rounded-2xl bg-[#3A72E3] py-3 text-sm font-black text-white shadow-md transition hover:bg-[#3268D5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {buyingId === plan.id ? "Membuka halaman bayar..." : "Bayar"}
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs leading-5 text-slate-500">
          Pembayaran dilakukan di halaman milik penyedia pembayaran (QRIS,
          virtual account, atau e-wallet), bukan di aplikasi ini. Setelah
          membayar kamu akan kembali ke sini.
          {legalLinks.length > 0 && " "}
          {legalLinks.map((link, index) => (
            <span key={link.href}>
              {index > 0 && " · "}
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#2F6FED] underline"
              >
                {link.label}
              </a>
            </span>
          ))}
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-black">Riwayat pembayaran</h3>
        {orders.length === 0 ? (
          <p className="rounded-xl bg-white p-4 text-sm font-semibold text-slate-500">
            Belum ada pesanan.
          </p>
        ) : (
          <ul className="space-y-2">
            {orders.map((order) => (
              <li
                key={order.id}
                className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_rgba(23,32,78,0.04)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black">{order.planName}</p>
                    <p className="text-xs text-slate-500">
                      {formatJakartaDateTime(order.createdAt)} ·{" "}
                      {formatRupiah(order.amountIdr)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${STATUS_STYLE[order.status]}`}
                  >
                    {STATUS_LABEL[order.status]}
                  </span>
                </div>
                {order.status === "paid" && order.activatedUntil && (
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    Premium aktif sampai {formatJakartaDate(order.activatedUntil)}
                  </p>
                )}
                {order.status === "pending" && isSafePaymentUrl(order.paymentUrl) && (
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <a
                      href={order.paymentUrl}
                      onClick={() => rememberOrderId(order.id)}
                      className="font-black text-[#2F6FED] underline"
                    >
                      Lanjutkan pembayaran
                    </a>
                    <Link
                      href="/dashboard/student/premium/return"
                      onClick={() => rememberOrderId(order.id)}
                      className="font-bold text-slate-500 underline"
                    >
                      Periksa status
                    </Link>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function StudentPremium() {
  return (
    <StudentDashboardShell headerMode="profile-only">
      <StudentPremiumContent />
    </StudentDashboardShell>
  );
}
