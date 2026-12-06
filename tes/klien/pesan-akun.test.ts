import { expect, it } from "vitest";
import { pesanAkun } from "../../lib/klien/pesan-akun";

it.each([
  [{ code: "invalid_credentials", status: 400 }, "Email atau kata sandi salah."],
  [{ code: "signup_disabled", status: 422 }, "Pendaftaran sedang ditutup. Hubungi tim Racikos."],
  [{ status: 0 }, "Tidak ada internet. Cek koneksimu, lalu coba lagi."],
  [{ status: 503 }, "Racikos sedang bermasalah. Coba lagi sebentar lagi."],
])("%j", (galat, pesan) => {
  expect(pesanAkun(galat)).toBe(pesan);
});
