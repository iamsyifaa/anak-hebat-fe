"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import StudentDashboardShell from "@/components/features/student/layout/StudentDashboardShell";
import {
  forgetOrderId,
  getOrderApi,
  getOrdersApi,
  paymentErrorMessage,
  readOrderId,
} from "@/lib/api/premiumApi";
import type { PremiumOrder } from "@/lib/types/premiumOrder";
import { formatJakartaDate, formatRupiah } from "@/lib/utils/date";
import { refreshPremiumStatus } from "@/redux/features/auth/authSlice";
import { resetLeaderboard } from "@/redux/features/student/leaderboard/leaderboardSlice";
import { resetProfile } from "@/redux/features/student/profile/profileSlice";
import type { AppDispatch } from "@/redux/store";

// Polling terbatas: 10 kali, jeda 3 detik (sekitar 30 detik).
const MAX_ATTEMPTS = 10;
const INTERVAL_MS = 3000;

type Phase = "checking" | "settled" | "slow" | "none" | "error";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function PremiumReturnContent() {
  const dispatch = useDispatch<AppDispatch>();
  const [phase, setPhase] = useState<Phase>("checking");
  const [order, setOrder] = useState<PremiumOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Naik tiap kali siswa menekan "Periksa lagi".
  const [round, setRound] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        // Status HANYA dari backend, bukan dari parameter pada alamat kembali.
        // Id pesanan diingat saat membuat pesanan; bila tidak ada (mis. tab
        // baru), pakai pesanan terbaru milik siswa.
        let id = readOrderId();
        if (!id) {
          const orders = await getOrdersApi();
          const latest = [...orders].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
          )[0];
          id = latest?.id ?? null;
        }
        if (!id) {
          if (!cancelled) setPhase("none");
          return;
        }

        for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
          const current = await getOrderApi(id);
          if (cancelled) return;
          setOrder(current);
          if (current.status !== "pending") {
            if (current.status === "paid") {
              forgetOrderId();
              // Fitur terbuka tanpa login ulang: segarkan status premium dan
              // buang data profil/papan juara yang tersimpan saat terkunci.
              void dispatch(refreshPremiumStatus());
              dispatch(resetLeaderboard());
              dispatch(resetProfile());
            }
            setPhase("settled");
            return;
          }
          await sleep(INTERVAL_MS);
          if (cancelled) return;
        }
        setPhase("slow");
      } catch (err) {
        if (cancelled) return;
        setError(paymentErrorMessage(err));
        setPhase("error");
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [dispatch, round]);

  const recheck = () => {
    setPhase("checking");
    setError(null);
    setRound((value) => value + 1);
  };

  const box = "mx-auto max-w-md rounded-3xl bg-white p-6 text-center shadow-[0_12px_40px_rgba(23,32,78,0.06)] sm:p-8";
  const linkBtn =
    "mt-5 inline-block rounded-2xl bg-[#3A72E3] px-5 py-3 text-sm font-black text-white shadow-md hover:bg-[#3268D5]";

  if (phase === "checking")
    return (
      <div className={box}>
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#D7E3FF] border-t-[#3A72E3]" />
        <h2 className="mt-4 text-lg font-black">Memeriksa pembayaran...</h2>
        <p className="mt-1 text-sm text-slate-500">
          Mohon tunggu sebentar, jangan tutup halaman ini.
        </p>
      </div>
    );

  if (phase === "none")
    return (
      <div className={box}>
        <h2 className="text-lg font-black">Belum ada pesanan</h2>
        <p className="mt-1 text-sm text-slate-500">
          Kami tidak menemukan pesanan premium. Pilih paket untuk memulai.
        </p>
        <Link href="/dashboard/student/premium" className={linkBtn}>
          Lihat paket premium
        </Link>
      </div>
    );

  if (phase === "error")
    return (
      <div className={box}>
        <h2 className="text-lg font-black">Belum bisa memeriksa pembayaran</h2>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <button type="button" onClick={recheck} className={linkBtn}>
          Coba periksa lagi
        </button>
      </div>
    );

  if (phase === "slow")
    return (
      <div className={box}>
        <h2 className="text-lg font-black">Pembayaran sedang diproses</h2>
        <p className="mt-1 text-sm text-slate-500">
          Pembayaranmu belum terkonfirmasi. Coba lagi beberapa menit lagi. Kalau
          kamu sudah membayar, premium akan aktif otomatis begitu pembayaran
          terkonfirmasi. Jika tetap belum berubah, hubungi admin ANAKTUMBUH
          dengan menyebut nomor pesanan{order?.id ? ` ${order.id}` : ""}.
        </p>
        <button type="button" onClick={recheck} className={linkBtn}>
          Periksa lagi
        </button>
        <div>
          <Link
            href="/dashboard/student/premium"
            className="mt-3 inline-block text-sm font-bold text-slate-500 underline"
          >
            Kembali ke halaman premium
          </Link>
        </div>
      </div>
    );

  // phase === "settled": paid, expired, atau failed.
  if (order?.status === "paid")
    return (
      <div className={box}>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
          ✓
        </div>
        <h2 className="mt-3 text-xl font-black">Pembayaran berhasil</h2>
        <p className="mt-1 text-sm text-slate-500">
          {order.planName} · {formatRupiah(order.amountIdr)}
        </p>
        {order.activatedUntil && (
          <p className="mt-2 text-sm font-bold">
            Premium aktif sampai {formatJakartaDate(order.activatedUntil)}
          </p>
        )}
        <Link href="/dashboard/student/leaderboard" className={linkBtn}>
          Lihat Papan Juara
        </Link>
      </div>
    );

  return (
    <div className={box}>
      <h2 className="text-lg font-black">
        {order?.status === "expired"
          ? "Pesanan sudah kedaluwarsa"
          : "Pembayaran tidak berhasil"}
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Kamu bisa membuat pesanan baru kapan saja.
      </p>
      <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-left text-xs text-slate-500">
        Jika uang sudah terpotong tetapi status belum berubah, tunggu beberapa
        menit lalu muat ulang halaman. Jika tetap sama, hubungi admin
        ANAKTUMBUH dengan menyebut nomor pesanan{order?.id ? ` ${order.id}` : ""}.
      </p>
      <Link href="/dashboard/student/premium" className={linkBtn}>
        Buat pesanan baru
      </Link>
    </div>
  );
}

export default function PremiumReturn() {
  return (
    <StudentDashboardShell headerMode="profile-only">
      <PremiumReturnContent />
    </StudentDashboardShell>
  );
}
