import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { bacaKonfigGemini, buatPemanggilGemini, ubahIsiKeKonten, type KlienGeminiMinimal } from "../lib/gemini";
import { panggilAI } from "../lib/inti/ai";

describe("bacaKonfigGemini (PRD B2)", () => {
  it("membaca kunci dan nama model dari variabel lingkungan", () => {
    const konfig = bacaKonfigGemini({
      GEMINI_API_KEY: "kunci-palsu-tes",
      GEMINI_MODEL_UTAMA: "model-utama-palsu",
      GEMINI_MODEL_CADANGAN: "model-cadangan-palsu",
    });

    expect(konfig).toEqual({
      apiKey: "kunci-palsu-tes",
      modelUtama: "model-utama-palsu",
      modelCadangan: "model-cadangan-palsu",
    });
  });

  it("melempar galat kalau GEMINI_API_KEY atau GEMINI_MODEL_UTAMA kosong", () => {
    expect(() => bacaKonfigGemini({ GEMINI_MODEL_UTAMA: "m1" })).toThrow(/GEMINI_API_KEY/);
    expect(() => bacaKonfigGemini({ GEMINI_API_KEY: "k1" })).toThrow(/GEMINI_MODEL_UTAMA/);
  });
});

describe("ubahIsiKeKonten", () => {
  it("mengubah daftar foto menjadi bagian teks dan inlineData", () => {
    const konten = ubahIsiKeKonten([
      { data_base64: "AAAA", mime: "image/jpeg" },
      { data_base64: "BBBB", mime: "image/png" },
    ]);

    expect(konten).toEqual([
      { text: "Kenali semua bahan makanan yang terlihat pada foto berikut." },
      { inlineData: { data: "AAAA", mimeType: "image/jpeg" } },
      { inlineData: { data: "BBBB", mimeType: "image/png" } },
    ]);
  });

  it("meneruskan string apa adanya dan mengubah objek menjadi JSON", () => {
    expect(ubahIsiKeKonten("halo")).toBe("halo");
    expect(ubahIsiKeKonten({ a: 1 })).toBe('{"a":1}');
  });
});

describe("buatPemanggilGemini (PRD B3.2)", () => {
  it("meneruskan model, instruksi, skema JSON ($schema utuh), foto, dan AbortSignal ke SDK", async () => {
    const generateContent = vi.fn(async () => ({ text: JSON.stringify({ hasil: "oke" }) }));
    const klienPalsu: KlienGeminiMinimal = { models: { generateContent } };

    const panggilModel = buatPemanggilGemini({ klien: klienPalsu });
    const controller = new AbortController();
    const skemaJson = z.toJSONSchema(z.object({ hasil: z.string() })) as Record<string, unknown>;

    const teks = await panggilModel({
      model: "model-utama-tes",
      instruksi: "instruksi uji",
      isi: [{ data_base64: "AAAA", mime: "image/jpeg" }],
      skemaJson,
      signal: controller.signal,
    });

    expect(teks).toBe('{"hasil":"oke"}');
    expect(generateContent).toHaveBeenCalledTimes(1);
    expect(generateContent).toHaveBeenCalledWith({
      model: "model-utama-tes",
      contents: [
        { text: "Kenali semua bahan makanan yang terlihat pada foto berikut." },
        { inlineData: { data: "AAAA", mimeType: "image/jpeg" } },
      ],
      config: {
        systemInstruction: "instruksi uji",
        responseMimeType: "application/json",
        responseJsonSchema: skemaJson,
        abortSignal: controller.signal,
      },
    });
  });

  it("mempertahankan status HTTP pada galat agar panggilAI pindah ke model cadangan saat 429", async () => {
    const err429 = Object.assign(new Error("Resource exhausted"), { status: 429 });
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce(err429)
      .mockResolvedValueOnce({ text: JSON.stringify({ nama: "bayam" }) });

    const panggilModel = buatPemanggilGemini({ klien: { models: { generateContent } } });

    const hasil = await panggilAI({
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
      instruksi: "uji",
      isi: "data",
      skema: z.object({ nama: z.string() }),
      panggilModel,
    });

    expect(hasil).toEqual({ data: { nama: "bayam" }, model_dipakai: "model-cadangan-tes" });
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it("menormalkan statusCode ke properti status dan membiarkan galat tanpa status sebagai koneksi putus", async () => {
    const errStatusCode = Object.assign(new Error("Bad Request"), { statusCode: 400 });
    const panggilModel400 = buatPemanggilGemini({
      klien: { models: { generateContent: vi.fn().mockRejectedValueOnce(errStatusCode) } },
    });

    await expect(
      panggilModel400({
        model: "m",
        instruksi: "i",
        isi: "x",
        skemaJson: {},
        signal: new AbortController().signal,
      }),
    ).rejects.toMatchObject({ status: 400 });

    const errJaringan = new Error("socket hang up");
    const panggilModelNet = buatPemanggilGemini({
      klien: { models: { generateContent: vi.fn().mockRejectedValueOnce(errJaringan) } },
    });

    await expect(
      panggilModelNet({
        model: "m",
        instruksi: "i",
        isi: "x",
        skemaJson: {},
        signal: new AbortController().signal,
      }),
    ).rejects.toBe(errJaringan);
  });
});
