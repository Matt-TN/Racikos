// Preferensi dari riwayat dan rating (T&L, B5). Dihitung ulang setiap kali, tidak disimpan.
import type { ResepAI, RiwayatRingkas } from "@/lib/kontrak";
import { kunciNama, type AturanBahan } from "./normalisasi";

// Rating 5, 4, 3, 2, 1 menggeser bobot +2, +1, 0, -1, -2; tanpa rating 0. Totalnya dibatasi -5 sampai +5.
function bobot(riwayat: RiwayatRingkas[]): number {
  const total = riwayat.reduce((jumlah, masak) => jumlah + (masak.rating ?? 3) - 3, 0);
  return Math.max(-5, Math.min(5, total));
}

export function hitungPreferensi(
  resep: Pick<ResepAI, "bahan_utama" | "jenis_masakan">,
  riwayat: RiwayatRingkas[],
  alias: AturanBahan["alias"],
): number {
  const bahanUtama = kunciNama(resep.bahan_utama, alias);
  return (
    bobot(riwayat.filter((masak) => kunciNama(masak.bahan_utama, alias) === bahanUtama)) +
    bobot(riwayat.filter((masak) => masak.jenis_masakan === resep.jenis_masakan))
  );
}
