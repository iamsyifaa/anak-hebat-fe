export const getLocalDateKey = (date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatIndonesianDate = (dateKey?: string): string => {
  const date = dateKey ? new Date(`${dateKey}T00:00:00`) : new Date();
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

export const toDateInputValue = (date = new Date()): string =>
  getLocalDateKey(date);

// Tanggal dan waktu dari backend (ISO 8601 UTC) selalu ditampilkan dalam zona
// Asia/Jakarta.
const JAKARTA = "Asia/Jakarta";

export const formatJakartaDate = (iso?: string | null): string => {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

export const formatJakartaDateTime = (iso?: string | null): string => {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return `${new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)} WIB`;
};

export const formatRupiah = (value: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
