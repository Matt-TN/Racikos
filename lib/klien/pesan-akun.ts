// Mengubah galat Supabase Auth menjadi pesan untuk pengguna (C3.2).
// Kode: https://supabase.com/docs/guides/auth/debugging/error-codes
const PESAN: Record<string, string> = {
  invalid_credentials: "Email atau kata sandi salah.",
  user_already_exists: "Email ini sudah terdaftar. Pilih Masuk.",
  email_exists: "Email ini sudah terdaftar. Pilih Masuk.",
  weak_password: "Kata sandi terlalu pendek. Pakai minimal 8 karakter.",
  signup_disabled: "Pendaftaran sedang ditutup. Hubungi tim Racikos.",
  email_provider_disabled: "Pendaftaran sedang ditutup. Hubungi tim Racikos.",
  validation_failed: "Email ini tidak bisa dipakai. Cek lagi penulisannya.",
  email_address_invalid: "Email ini tidak bisa dipakai. Cek lagi penulisannya.",
  over_request_rate_limit: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
  over_email_send_rate_limit: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
};

export function pesanAkun(galat: { code?: string; status?: number }): string {
  // Supabase memberi status 0 kalau permintaan tidak sampai ke server
  if (galat.status === 0) return "Tidak ada internet. Cek koneksimu, lalu coba lagi.";
  return PESAN[galat.code ?? ""] ?? "Racikos sedang bermasalah. Coba lagi sebentar lagi.";
}
