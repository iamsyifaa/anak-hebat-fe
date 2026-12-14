// Tautan syarat layanan, kebijakan privasi, dan refund (FEAT-LEGAL-001).
// Alamatnya belum ditetapkan: isi lewat env (NEXT_PUBLIC_TERMS_URL,
// NEXT_PUBLIC_PRIVACY_URL, NEXT_PUBLIC_REFUND_URL). Tautan yang belum diisi
// tidak ditampilkan supaya tidak ada tautan rusak.
const clean = (value: string | undefined) => (value ?? "").trim();

export const legalLinks = [
  { label: "Syarat layanan", href: clean(process.env.NEXT_PUBLIC_TERMS_URL) },
  {
    label: "Kebijakan privasi",
    href: clean(process.env.NEXT_PUBLIC_PRIVACY_URL),
  },
  { label: "Kebijakan refund", href: clean(process.env.NEXT_PUBLIC_REFUND_URL) },
].filter((item) => /^https?:\/\//i.test(item.href));
