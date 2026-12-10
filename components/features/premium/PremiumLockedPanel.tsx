import type { ReactNode } from "react";
import { HiOutlineLockClosed } from "react-icons/hi2";

interface Props {
  // Nama fitur yang terkunci, mis. "Papan Juara".
  featureName: string;
  // Tombol/tautan opsional, mis. ke halaman pembayaran (FE-PAY-001).
  action?: ReactNode;
}

// Layar ramah untuk fitur yang hanya untuk siswa premium (403 premium_required).
// Ini bukan galat dan bukan logout: siswa tetap bisa mengisi 7 kebiasaan dan
// melihat poin tiap isian. Penguncian sebenarnya ada di backend.
function PremiumLockedPanel({ featureName, action }: Props) {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="max-w-md rounded-3xl bg-white p-6 text-center shadow-[0_12px_40px_rgba(23,32,78,0.06)] sm:p-8">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFF4D6] text-[#D99500]">
          <HiOutlineLockClosed className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-xl font-black text-[#17204E]">
          {featureName} untuk siswa premium
        </h2>
        <p className="mt-2 text-sm leading-5 text-slate-500">
          Fitur ini hanya bisa dibuka oleh siswa premium. Kamu tetap bisa
          mengisi 7 kebiasaan setiap hari dan melihat poin dari tiap isianmu.
        </p>
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}

export default PremiumLockedPanel;
