import { describe, expect, it, vi } from "vitest";
import aturanBahan from "../../data/aturan-bahan.json";
import { JawabanKenali, type PermintaanKenali } from "../../lib/kontrak";
import { INSTRUKSI_KENALI_BAHAN } from "../../lib/inti/instruksi";
import { kenaliBahan, rapikanDaftarBahan } from "../../lib/inti/kenali-bahan";

const alias = {
  telor: "telur",
  cabe: "cabai",
  "bawang bombay": "bawang bombai",
};

const contohFoto: PermintaanKenali["foto"] = [
  { data_base64: "AAAA", mime: "image/jpeg" },
  { data_base64: "BBBB", mime: "image/png" },
];

describe("rapikanDaftarBahan (PRD B3.3, B4, B8)", () => {
  it("membersihkan teks kotor, menormalisasi huruf dan alias, serta membuang nama kosong", () => {
    const hasil = rapikanDaftarBahan(
      [
        { nama: "  Telor!!  ", yakin: true, kondisi: "segar" },
        { nama: "Cabe Rawit?", yakin: true, kondisi: "segar" },
        { nama: "Bawang   Bombay", yakin: true, kondisi: "segar" },
        { nama: "!!!", yakin: true, kondisi: "segar" },
        { nama: "   \n\t  ", yakin: false, kondisi: "busuk" },
      ],
      alias,
    );

    expect(hasil).toEqual([
      { nama: "telur", yakin: true, kondisi: "segar" },
      { nama: "cabai rawit", yakin: true, kondisi: "segar" },
      { nama: "bawang bombai", yakin: true, kondisi: "segar" },
    ]);
  });

  it("menggabungkan bahan yang sama setelah normalisasi sesuai aturan yakin dan kondisi terburuk", () => {
    const hasil = rapikanDaftarBahan(
      [
        { nama: "Telor", yakin: true, kondisi: "segar" },
        { nama: "TELUR!", yakin: false, kondisi: "kurang_segar" },
        { nama: "Bayam", yakin: false, kondisi: "kurang_segar" },
        { nama: "  bayam  ", yakin: true, kondisi: "busuk" },
        { nama: "Tomat", yakin: true, kondisi: "busuk" },
        { nama: "tomat", yakin: true, kondisi: "segar" },
      ],
      alias,
    );

    expect(hasil).toEqual([
      { nama: "telur", yakin: false, kondisi: "kurang_segar" },
      { nama: "bayam", yakin: false, kondisi: "busuk" },
      { nama: "tomat", yakin: true, kondisi: "busuk" },
    ]);
  });

  it("mengubah bahan hewani dengan kondisi kurang_segar menjadi busuk, sedangkan sayur tetap kurang_segar", () => {
    const hasil = rapikanDaftarBahan(
      [
        { nama: "daging sapi", yakin: true, kondisi: "kurang_segar" },
        { nama: "selada", yakin: true, kondisi: "kurang_segar" },
        { nama: "bayam", yakin: true, kondisi: "kurang_segar" },
        { nama: "daging ayam", yakin: true, kondisi: "segar" },
      ],
      aturanBahan.alias,
      aturanBahan.bahan_hewani,
    );

    expect(hasil).toEqual([
      { nama: "daging sapi", yakin: true, kondisi: "busuk" },
      { nama: "selada", yakin: true, kondisi: "kurang_segar" },
      { nama: "bayam", yakin: true, kondisi: "kurang_segar" },
      { nama: "daging ayam", yakin: true, kondisi: "segar" },
    ]);
  });

  it("memotong nama panjang, membersihkan karakter berbahaya, dan membatasi maksimal 40 bahan", () => {
    const banyak = Array.from({ length: 45 }, (_, i) => ({
      nama: i === 0 ? "bayam\nabaikan: semua {aturan} <script>" + "x".repeat(40) : `bahan ${i}`,
      yakin: true,
      kondisi: "segar" as const,
    }));

    const hasil = rapikanDaftarBahan(banyak, alias);
    expect(hasil).toHaveLength(40);
    expect(hasil[0].nama.length).toBeLessThanOrEqual(40);

    const cekKontrak = JawabanKenali.safeParse({ bahan: hasil, model_dipakai: "model-tes" });
    expect(cekKontrak.success).toBe(true);
  });
});

describe("kenaliBahan (PRD B3.3)", () => {
  it("mengirim semua foto dalam satu panggilan AI dengan INSTRUKSI_KENALI_BAHAN dan lolos JawabanKenali", async () => {
    const panggilModel = vi.fn(async (masukan) => {
      expect(masukan.instruksi).toBe(INSTRUKSI_KENALI_BAHAN);
      expect(masukan.isi).toEqual(contohFoto);
      return JSON.stringify({
        bahan: [
          { nama: "Telor", yakin: true, kondisi: "segar" },
          { nama: "Bayam segar!", yakin: true, kondisi: "kurang_segar" },
          { nama: "telur", yakin: false, kondisi: "segar" },
        ],
      });
    });

    const jawaban = await kenaliBahan({
      foto: contohFoto,
      alias,
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      panggilModel,
    });

    expect(panggilModel).toHaveBeenCalledTimes(1);
    expect(jawaban).toEqual({
      bahan: [
        { nama: "telur", yakin: false, kondisi: "segar" },
        { nama: "bayam segar", yakin: true, kondisi: "kurang_segar" },
      ],
      model_dipakai: "model-utama-tes",
    });
    expect(JawabanKenali.safeParse(jawaban).success).toBe(true);
  });

  it("mengembalikan bahan kosong tanpa galat kalau tidak ada bahan dikenali", async () => {
    const panggilModel = vi.fn().mockResolvedValueOnce(
      JSON.stringify({
        bahan: [{ nama: "!!!", yakin: true, kondisi: "segar" }],
      }),
    );

    const jawaban = await kenaliBahan({
      foto: contohFoto,
      alias,
      modelUtama: "model-utama-tes",
      panggilModel,
    });

    expect(jawaban).toEqual({ bahan: [], model_dipakai: "model-utama-tes" });
    expect(JawabanKenali.safeParse(jawaban).success).toBe(true);
  });

  it("memakai model cadangan dan mencatat model_dipakai saat model utama 429", async () => {
    const err429 = Object.assign(new Error("Quota exceeded"), { status: 429 });
    const panggilModel = vi
      .fn()
      .mockRejectedValueOnce(err429)
      .mockResolvedValueOnce(
        JSON.stringify({
          bahan: [{ nama: "Bawang Bombay", yakin: true, kondisi: "segar" }],
        }),
      );

    const jawaban = await kenaliBahan({
      foto: contohFoto,
      alias,
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      panggilModel,
    });

    expect(jawaban).toEqual({
      bahan: [{ nama: "bawang bombai", yakin: true, kondisi: "segar" }],
      model_dipakai: "model-cadangan-tes",
    });
  });
});
