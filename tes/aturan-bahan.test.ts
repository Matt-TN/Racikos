import { describe, expect, it } from "vitest";
import aturan from "../data/aturan-bahan.json";
import { normalisasiNama } from "../lib/inti/normalisasi";
import { periksaResep } from "../lib/inti/pemeriksa";
import { PANTANGAN, type Pantangan } from "../lib/kontrak";

// Memakai kamus sungguhan, supaya suntingan yang merusak file itu ketahuan
const periksaBahan = (nama: string, pantangan: Pantangan) =>
  periksaResep(
    {
      nama_menu: "Menu uji",
      waktu_menit: 10,
      porsi: 1,
      alat: [],
      bahan: [{ nama, takaran: "1 buah", sumber: "ada", menggantikan: null }],
      langkah: ["Masak sampai matang."],
      bahan_utama: nama,
      jenis_masakan: "lainnya",
    },
    { alat: ["kompor"], pantangan: [pantangan], bahan: [{ nama, hampir_busuk: false }], bahan_dasar: [] },
    aturan,
  );

describe("data/aturan-bahan.json (PRD B6)", () => {
  it.each(PANTANGAN)("punya kata kunci untuk %s", (pantangan) => {
    expect(aturan.kamus_alergen.find((entri) => entri.kelompok === pantangan)?.kata_kunci.length).toBeGreaterThan(0);
  });

  it('"telur ayam" dan "telor ayam" dibaca sebagai telur, "ayam" tetap ayam', () => {
    expect(["Telur ayam", "telor ayam", "ayam"].map((nama) => normalisasiNama(nama, aturan.alias))).toEqual([
      "telur",
      "telur",
      "ayam",
    ]);
  });

  // Keputusan Matthew yang masih dicek kelompok. Kalau kelompok memutuskan lain, ubah tes ini juga.
  it("sosis tidak ditolak untuk babi, tetapi sosis babi ditolak", () => {
    expect(periksaBahan("sosis", "babi")).toEqual([]);
    expect(periksaBahan("sosis babi", "babi")).toEqual(["pantangan Babi: babi"]);
  });

  it.each(["telur", "kedelai", "susu", "gandum"] as const)("sosis tetap ditolak untuk %s", (pantangan) => {
    expect(periksaBahan("sosis", pantangan)).toHaveLength(1);
  });
});
