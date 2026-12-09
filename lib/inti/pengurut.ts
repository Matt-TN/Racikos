// Skor, rotasi 7 hari, dan urutan resep (B5). Waktu sekarang diberikan sebagai parameter supaya bisa dites.
import type { BahanFinal, ResepAI, ResepTampil, RiwayatRingkas } from "@/lib/kontrak";
import { kunciNama, normalisasiNama, type AturanBahan } from "./normalisasi";
import { alatLainDiLangkah, type KonteksRacik } from "./pemeriksa";
import { hitungPreferensi } from "./preferensi";

export const TUJUH_HARI_MS = 7 * 24 * 60 * 60 * 1000;

// Bahan final yang dikirim ke /api/racik-resep hanya bahan yang masih aman dimasak:
// kondisi "kurang_segar" dikirim sebagai hampir_busuk: true, sedangkan bahan "busuk" tidak pernah dikirim.
function hampirBusukTerpakai(resep: ResepAI, bahanFinal: BahanFinal[], alias: AturanBahan["alias"]): string[] {
  const dipakai = resep.bahan
    .filter((bahan) => bahan.sumber === "ada")
    .map((bahan) => normalisasiNama(bahan.nama, alias));
  const hampirBusuk = bahanFinal
    .filter((bahan) => bahan.hampir_busuk)
    .map((bahan) => normalisasiNama(bahan.nama, alias));
  // Set: "telor" dan "telur" di daftar yang sama dihitung satu bahan
  return [...new Set(hampirBusuk)].filter((nama) => dipakai.includes(nama));
}

function miripMingguIni(
  resep: ResepAI,
  riwayat: RiwayatRingkas[],
  alias: AturanBahan["alias"],
  sekarang: Date,
): boolean {
  const sama = (a: string, b: string) => kunciNama(a, alias) === kunciNama(b, alias);
  return riwayat.some(
    (masak) =>
      Date.parse(masak.tanggal) >= sekarang.getTime() - TUJUH_HARI_MS &&
      (sama(masak.nama_menu, resep.nama_menu) ||
        (masak.jenis_masakan === resep.jenis_masakan && sama(masak.bahan_utama, resep.bahan_utama))),
  );
}

// Melengkapi resep yang lolos pemeriksa dengan field ResepTampil, lalu mengurutkannya:
// yang tidak mirip menu minggu ini, lalu skor tertinggi, lalu waktu tercepat. Kalau masih seri, urutan masukan tetap.
export function urutkanResep(
  resepLolos: ResepAI[],
  konteks: Pick<KonteksRacik, "bahan" | "pantangan" | "alat_lain" | "pantangan_lain">,
  riwayat: RiwayatRingkas[],
  alias: AturanBahan["alias"],
  sekarang: Date,
): ResepTampil[] {
  return resepLolos
    .map((resep) => {
      const terpakai = hampirBusukTerpakai(resep, konteks.bahan, alias);
      const pengganti = resep.bahan
        .filter((bahan) => bahan.sumber === "pengganti")
        .map((bahan) => ({ nama: bahan.nama, menggantikan: bahan.menggantikan ?? "" }));
      return {
        ...resep,
        skor: 2 * terpakai.length - pengganti.length + hitungPreferensi(resep, riwayat, alias),
        mirip_minggu_ini: miripMingguIni(resep, riwayat, alias, sekarang),
        hampir_busuk_terpakai: terpakai,
        pengganti,
        alat_lain_dipakai: alatLainDiLangkah(resep.langkah, konteks.alat_lain ?? []),
        pantangan_dicek: konteks.pantangan,
        pantangan_lain_dicek: konteks.pantangan_lain ?? [],
      };
    })
    .sort(
      (a, b) =>
        Number(a.mirip_minggu_ini) - Number(b.mirip_minggu_ini) || b.skor - a.skor || a.waktu_menit - b.waktu_menit,
    );
}
