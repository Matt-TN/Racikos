// Normalisasi nama (B4) dan filter teks (B8). Semua fungsi di sini murni.
import { POLA_TEKS_AMAN } from "../kontrak";

// Bentuk data/aturan-bahan.json (B6)
export type AturanBahan = {
  versi: string;
  kamus_alergen: { kelompok: string; kata_kunci: string[]; sumber: string; status?: string }[];
  bahan_hewani: string[];
  alias: Record<string, string>;
};

// "  Telor  Asin " menjadi "telur asin". Alias hanya mengganti kata utuh, karena hasilnya tampil di Layar 2.
export function normalisasiNama(nama: string, alias: AturanBahan["alias"]): string {
  const rapi = nama.toLowerCase().replace(/\s+/g, " ").trim();
  return Object.entries(alias)
    .reduce((teks, [dari, ke]) => teks.replaceAll(` ${dari} `, ` ${ke} `), ` ${rapi} `)
    .trim();
}

// Untuk teks dari AI dan database: hapus karakter di luar POLA_TEKS_AMAN, rapikan spasi, lalu potong.
// maks: 40 untuk nama bahan, 80 untuk nama menu.
export function bersihkanTeks(teks: string, maks = 80): string {
  // Baris baru dijadikan spasi dulu supaya "saus\ntiram" tidak menjadi satu kata
  const aman = [...teks.normalize("NFC").replace(/\s+/g, " ")]
    .filter((huruf) => POLA_TEKS_AMAN.test(huruf))
    .join("");
  // Potongan bisa berakhir di spasi atau di tengah huruf langka yang memakai dua unit (\p{Cs})
  return aman.replace(/ +/g, " ").trim().slice(0, maks).replace(/[\p{Cs} ]+$/u, "");
}

// Untuk membandingkan resep dengan riwayat. Teks riwayat sudah dibersihkan, jadi teks resep juga harus.
export function kunciNama(teks: string, alias: AturanBahan["alias"]): string {
  return normalisasiNama(bersihkanTeks(teks), alias);
}
