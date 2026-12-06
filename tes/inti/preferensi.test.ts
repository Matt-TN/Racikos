import { describe, expect, it } from "vitest";
import type { JenisMasakan, RiwayatRingkas } from "../../lib/kontrak";
import { hitungPreferensi } from "../../lib/inti/preferensi";

const masak = (rating: number | null, bahan_utama = "tahu", jenis_masakan: JenisMasakan = "tumis"): RiwayatRingkas => ({
  nama_menu: "Menu lama",
  bahan_utama,
  jenis_masakan,
  rating,
  tanggal: "2026-12-01T12:00:00Z",
});
const tumisBayam = { bahan_utama: "bayam", jenis_masakan: "tumis" as const };
const hitung = (riwayat: RiwayatRingkas[]) => hitungPreferensi(tumisBayam, riwayat, { bayem: "bayam" });

describe("preferensi (PRD B9 tes 7)", () => {
  it("naik untuk resep tumis setelah rating 5 untuk tumis", () => {
    expect(hitung([])).toBe(0);
    expect(hitung([masak(5)])).toBe(2);
  });

  it.each([[5, 2], [4, 1], [3, 0], [2, -1], [1, -2], [null, 0]])("rating %j menggeser %j", (rating, geser) => {
    expect(hitung([masak(rating)])).toBe(geser);
  });

  it("menjumlahkan bobot bahan utama dan jenis masakan, masing-masing dibatasi -5 sampai +5", () => {
    expect(hitung([masak(5, "Bayem", "sup"), masak(4, "tahu", "tumis")])).toBe(3);
    expect(hitung(Array(4).fill(masak(5)))).toBe(5);
    expect(hitung(Array(4).fill(masak(5, "bayam")))).toBe(10);
    expect(hitung(Array(4).fill(masak(1)))).toBe(-5);
  });
});
