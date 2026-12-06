import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  BATAS_WAKTU_AI_MS,
  GalatAI,
  panggilAI,
  type MasukanPanggilModel,
} from "../../lib/inti/ai";

const SkemaContoh = z.object({
  hasil: z.string().min(1),
});

function galatHttp(status: number, pesan = `HTTP ${status}`): Error & { status: number } {
  const err = new Error(pesan) as Error & { status: number };
  err.status = status;
  return err;
}

describe("panggilAI (PRD B3.2 & B9 tes 9)", () => {
  it("batas tunggu bawaan adalah 45 detik", () => {
    expect(BATAS_WAKTU_AI_MS).toBe(45_000);
  });

  it("mengembalikan data tervalidasi, model_dipakai, dan mengirim skema JSON dari Zod", async () => {
    const panggilModel = vi.fn(async (masukan: MasukanPanggilModel) => {
      expect(masukan.model).toBe("model-utama-tes");
      expect(masukan.instruksi).toBe("uji");
      expect(masukan.isi).toEqual({ contoh: 1 });
      expect(masukan.skemaJson).toMatchObject({
        type: "object",
        properties: { hasil: { type: "string" } },
      });
      return JSON.stringify({ hasil: "ok" });
    });

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: { contoh: 1 },
      skema: SkemaContoh,
      panggilModel,
    });

    expect(res).toEqual({ data: { hasil: "ok" }, model_dipakai: "model-utama-tes" });
    expect(panggilModel).toHaveBeenCalledTimes(1);
  });

  it("mencoba ulang sekali dengan model yang sama kalau jawaban bukan JSON sah", async () => {
    const panggilModel = vi
      .fn()
      .mockResolvedValueOnce("{json terpotong")
      .mockResolvedValueOnce(JSON.stringify({ hasil: "berhasil" }));

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
    });

    expect(res).toEqual({ data: { hasil: "berhasil" }, model_dipakai: "model-utama-tes" });
    expect(panggilModel).toHaveBeenCalledTimes(2);
    expect(panggilModel.mock.calls[0][0].model).toBe("model-utama-tes");
    expect(panggilModel.mock.calls[1][0].model).toBe("model-utama-tes");
  });

  it("mencoba ulang sekali dengan model yang sama kalau jawaban gagal validasi Zod", async () => {
    const panggilModel = vi
      .fn()
      .mockResolvedValueOnce(JSON.stringify({ hasil: "" }))
      .mockResolvedValueOnce(JSON.stringify({ hasil: "sah" }));

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
    });

    expect(res).toEqual({ data: { hasil: "sah" }, model_dipakai: "model-utama-tes" });
    expect(panggilModel).toHaveBeenCalledTimes(2);
  });

  it("melempar AI_GAGAL kalau jawaban tetap rusak setelah dicoba ulang sekali", async () => {
    const panggilModel = vi
      .fn()
      .mockResolvedValueOnce("bukan json")
      .mockResolvedValueOnce(JSON.stringify({ salah_field: 123 }));

    await expect(
      panggilAI({
        modelUtama: "model-utama-tes",
        modelCadangan: "model-cadangan-tes",
        instruksi: "uji",
        isi: null,
        skema: SkemaContoh,
        panggilModel,
      }),
    ).rejects.toMatchObject({ name: "GalatAI", kode: "AI_GAGAL" });

    // Tidak pindah ke cadangan karena kegagalannya bukan 429, 5xx, atau timeout.
    expect(panggilModel).toHaveBeenCalledTimes(2);
  });

  it("pindah ke model cadangan ketika model utama memberi 429", async () => {
    const panggilModel = vi
      .fn()
      .mockRejectedValueOnce(galatHttp(429, "Quota exceeded"))
      .mockResolvedValueOnce(JSON.stringify({ hasil: "dari cadangan" }));

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
    });

    expect(res).toEqual({ data: { hasil: "dari cadangan" }, model_dipakai: "model-cadangan-tes" });
    expect(panggilModel).toHaveBeenCalledTimes(2);
    expect(panggilModel.mock.calls[0][0].model).toBe("model-utama-tes");
    expect(panggilModel.mock.calls[1][0].model).toBe("model-cadangan-tes");
  });

  it("pindah ke model cadangan ketika model utama memberi 5xx", async () => {
    const panggilModel = vi
      .fn()
      .mockRejectedValueOnce(galatHttp(503, "Service unavailable"))
      .mockResolvedValueOnce(JSON.stringify({ hasil: "pulih" }));

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
    });

    expect(res).toEqual({ data: { hasil: "pulih" }, model_dipakai: "model-cadangan-tes" });
    expect(panggilModel).toHaveBeenCalledTimes(2);
  });

  it("membatalkan signal dan pindah ke model cadangan ketika model utama melewati batas waktu", async () => {
    let signalUtamaDibatalkan = false;

    const panggilModel = vi.fn(async (masukan: MasukanPanggilModel) => {
      if (masukan.model === "model-utama-tes") {
        return await new Promise<string>((_, reject) => {
          masukan.signal.addEventListener("abort", () => {
            signalUtamaDibatalkan = true;
            const err = new Error("Aborted");
            err.name = "AbortError";
            reject(err);
          });
        });
      }
      return JSON.stringify({ hasil: "cadangan cepat" });
    });

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
      batasWaktuMs: 30,
    });

    expect(signalUtamaDibatalkan).toBe(true);
    expect(res).toEqual({ data: { hasil: "cadangan cepat" }, model_dipakai: "model-cadangan-tes" });
    expect(panggilModel).toHaveBeenCalledTimes(2);
  });

  it("pindah ke model cadangan ketika koneksi ke model utama putus", async () => {
    const panggilModel = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValueOnce(JSON.stringify({ hasil: "dari cadangan" }));

    const res = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
    });

    expect(res.model_dipakai).toBe("model-cadangan-tes");
  });

  it("menghitung batas waktu per model, termasuk coba ulangnya", async () => {
    vi.useFakeTimers();
    try {
      // Tiap jawaban rusak datang setelah 30 detik, jadi coba ulangnya melewati 45 detik
      const panggilModel = vi.fn(
        () => new Promise<string>((resolve) => setTimeout(() => resolve("bukan json"), 30_000)),
      );
      const mulai = Date.now();
      const selesai = panggilAI({
        modelUtama: "model-utama-tes",
        modelCadangan: "model-cadangan-tes",
        instruksi: "uji",
        isi: null,
        skema: SkemaContoh,
        panggilModel,
      }).catch((err: unknown) => ({ err, lama: Date.now() - mulai }));

      await vi.runAllTimersAsync();
      expect(await selesai).toMatchObject({ err: { kode: "AI_GAGAL" }, lama: 90_000 });
      expect(panggilModel).toHaveBeenCalledTimes(4);
    } finally {
      vi.useRealTimers();
    }
  });

  it("tidak memanggil model lagi kalau jawaban rusak datang setelah batas waktu", async () => {
    vi.useFakeTimers();
    try {
      const panggilModel = vi.fn(
        () => new Promise<string>((resolve) => setTimeout(() => resolve("bukan json"), 60_000)),
      );
      const selesai = panggilAI({
        modelUtama: "model-utama-tes",
        instruksi: "uji",
        isi: null,
        skema: SkemaContoh,
        panggilModel,
      }).catch((err: unknown) => err);

      await vi.runAllTimersAsync();
      expect(await selesai).toMatchObject({ kode: "AI_GAGAL" });
      expect(panggilModel).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("melempar KUOTA_HABIS ketika model utama dan cadangan sama-sama memberi 429", async () => {
    const panggilModel = vi
      .fn()
      .mockRejectedValueOnce(galatHttp(429))
      .mockRejectedValueOnce(galatHttp(429));

    const janji = panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: null,
      skema: SkemaContoh,
      panggilModel,
    });

    await expect(janji).rejects.toBeInstanceOf(GalatAI);
    await expect(janji).rejects.toMatchObject({ kode: "KUOTA_HABIS" });
  });

  it("melempar AI_GAGAL ketika model utama 429 dan cadangan gagal 503", async () => {
    const panggilModel = vi
      .fn()
      .mockRejectedValueOnce(galatHttp(429))
      .mockRejectedValueOnce(galatHttp(503));

    await expect(
      panggilAI({
        modelUtama: "model-utama-tes",
        modelCadangan: "model-cadangan-tes",
        instruksi: "uji",
        isi: null,
        skema: SkemaContoh,
        panggilModel,
      }),
    ).rejects.toMatchObject({ kode: "AI_GAGAL" });
  });

  it("langsung melempar AI_GAGAL tanpa cadangan untuk galat 4xx selain 429", async () => {
    const panggilModel = vi.fn().mockRejectedValueOnce(galatHttp(400, "Bad request"));

    await expect(
      panggilAI({
        modelUtama: "model-utama-tes",
        modelCadangan: "model-cadangan-tes",
        instruksi: "uji",
        isi: null,
        skema: SkemaContoh,
        panggilModel,
      }),
    ).rejects.toMatchObject({ kode: "AI_GAGAL" });

    expect(panggilModel).toHaveBeenCalledTimes(1);
  });
});
