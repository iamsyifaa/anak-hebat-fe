"use client";

import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

// Status premium siswa untuk seluruh aplikasi (FE-PREM-001). Dibaca dari
// GET /auth/me, bukan dari parameter redirect pembayaran. Hanya untuk
// tampilan; penegakan aturan ada di backend.
export function usePremium() {
  const user = useSelector((state: RootState) => state.auth.user);
  return {
    isPremium: user?.isPremium === true,
    premiumUntil: user?.premiumUntil,
  };
}
