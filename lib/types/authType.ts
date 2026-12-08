// Role resmi mengikuti Dokumen Requirement ANAKHEBAT v2 bagian 2
// (Super Admin, Headmaster, Teacher, Student).
export type UserRole = "super_admin" | "headmaster" | "teacher" | "student";

// Login hanya mengembalikan id, role, name. Sisanya (sekolah, nisn, rombel,
// foto) diisi dari GET /auth/me dan bisa kosong.
export interface AuthenticatedUser {
  id: string;
  name: string;
  role: UserRole;
  username?: string;
  nisn?: string;
  nip?: string;
  gender?: string;
  schoolId?: string;
  schoolName?: string;
  rombelId?: string;
  rombelName?: string;
  avatarUrl?: string;
  // URL foto terproteksi dari backend (null/kosong = belum ada foto).
  // Jangan dipasang di <img>; ambil lewat useProtectedAvatar.
  photoUrl?: string;
  // Status premium dari GET /auth/me (Tugas FE v1.7, DRAF). premium_until =
  // masa berlaku efektif dari tiga tingkat (siswa, kelas, sekolah), format
  // UTC dari backend. Field tidak ada dianggap non-premium. Hanya untuk
  // tampilan: penegakan aturan ada di backend.
  isPremium?: boolean;
  premiumUntil?: string;
}

export interface StudentPasswordLoginPayload {
  nisn: string;
  password: string;
}

export interface AuthResult {
  accessToken: string;
  user: AuthenticatedUser;
}
