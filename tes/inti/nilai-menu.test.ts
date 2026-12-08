import { describe, expect, it, vi } from "vitest";
import contoh from "../../contoh/racik-resep.json";
import { GalatAI, type PemanggilModel } from "../../lib/inti/ai";
import { buatPenilaiMenu } from "../../lib/inti/nilai-menu";
import { ResepAI } from "../../lib/kontrak";

const resep = contoh.resep.map((r) => ResepAI.parse(r));
const signal = new AbortController().signal;

const nilai = (
  nomor: number,
  ubah: Partial<{ skor: number; langgar_pantangan: boolean; alat_tidak_ada: boolean }> = {},
) => ({
  nomor,
  alasan: "wajar",
  skor: 5,
  langgar_pantangan: false,
  alat_tidak_ada: false,
  ...ubah,
});

describe("buatPenilaiMenu (PRD B3.4)", () => {
  it("membuang resep yang skornya rendah, melanggar pantangan (mis. pedas), atau alatnya tidak ada dalam satu panggilan", async () => {
    const panggilModel = vi.fn<PemanggilModel>(async () =>
      JSON.stringify({
        penilaian: [
          nilai(1, { skor: 4 }),
          nilai(2, { skor: 5, langgar_pantangan: true }),
          nilai(3, { skor: 5, alat_tidak_ada: true }),
        ],
      }),
    );

    const hasil = await buatPenilaiMenu({ model: "m", panggilModel })(resep, signal, {
      alat: ["teflon", "kompor"],
      alat_lain: ["oven"],
      pantangan: ["seafood"],
      pantangan_lain: ["pedas"],
    });

    expect(panggilModel).toHaveBeenCalledTimes(1);
    expect(panggilModel.mock.calls[0][0].isi).toMatchObject({
      alat: ["Teflon atau wajan", "Kompor"],
      alat_lain: ["oven"],
      pantangan: ["Seafood"],
      pantangan_lain: ["pedas"],
    });
    expect(hasil).toEqual([resep[0]]);
  });

  it("penilai gagal tanpa pantangan_lain: semua resep tetap dipakai", async () => {
    const panggilModel = vi.fn().mockRejectedValue(Object.assign(new Error("sibuk"), { status: 503 }));
    expect(await buatPenilaiMenu({ model: "m", panggilModel })(resep, signal)).toEqual(resep);
  });

  it("penilai gagal dengan pantangan_lain: melempar AI_GAGAL", async () => {
    const panggilModel = vi.fn().mockRejectedValue(Object.assign(new Error("sibuk"), { status: 503 }));
    await expect(
      buatPenilaiMenu({ model: "m", panggilModel })(resep, signal, {
        alat: ["teflon"],
        alat_lain: [],
        pantangan: [],
        pantangan_lain: ["pedas"],
      }),
    ).rejects.toMatchObject({ kode: "AI_GAGAL" } satisfies Partial<GalatAI>);
  });

  it("resep yang tidak dinilai penilai dibuang kalau pantangan_lain terisi, tetap dipakai kalau kosong", async () => {
    const panggilModel = vi.fn(async () =>
      JSON.stringify({
        penilaian: [nilai(1, { skor: 5 })],
      }),
    );

    const denganPantanganLain = await buatPenilaiMenu({ model: "m", panggilModel })(resep, signal, {
      alat: ["teflon"],
      alat_lain: [],
      pantangan: [],
      pantangan_lain: ["pedas"],
    });
    expect(denganPantanganLain).toEqual([resep[0]]);

    const tanpaPantanganLain = await buatPenilaiMenu({ model: "m", panggilModel })(resep, signal, {
      alat: ["teflon"],
      alat_lain: [],
      pantangan: [],
      pantangan_lain: [],
    });
    expect(tanpaPantanganLain).toEqual(resep);
  });
});
