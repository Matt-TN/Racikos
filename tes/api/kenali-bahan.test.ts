import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Galat, JawabanKenali } from "../../lib/kontrak";

const mockAmbilIdPengguna = vi.fn<() => Promise<string | null>>();
const mockBacaKonfigGemini = vi.fn();
const mockBuatPemanggilGemini = vi.fn();

vi.mock("../../lib/supabase/server", () => ({
  ambilIdPengguna: () => mockAmbilIdPengguna(),
}));

vi.mock("../../lib/gemini", () => ({
  bacaKonfigGemini: () => mockBacaKonfigGemini(),
  buatPemanggilGemini: (opsi: unknown) => mockBuatPemanggilGemini(opsi),
}));

import { maxDuration, POST } from "../../app/api/kenali-bahan/route";

function buatRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("http://localhost/api/kenali-bahan", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/kenali-bahan (PRD B3.3, B8)", () => {
  const spyInfo = vi.spyOn(console, "info").mockImplementation(() => {});

  beforeEach(() => {
    vi.clearAllMocks();
    mockAmbilIdPengguna.mockResolvedValue("user-123");
    mockBacaKonfigGemini.mockReturnValue({
      apiKey: "kunci-palsu",
      modelUtama: "model-utama-tes",
      modelCadangan: "model-cadangan-tes",
    });
  });

  afterEach(() => {
    spyInfo.mockClear();
  });

  it("mengatur maxDuration minimal 90 detik untuk menutup batas terburuk gerbang AI", () => {
    expect(maxDuration).toBeGreaterThanOrEqual(90);
  });

  it("mengembalikan 401 BELUM_MASUK kalau sesi tidak sah tanpa memanggil AI", async () => {
    mockAmbilIdPengguna.mockResolvedValue(null);

    const res = await POST(buatRequest({ foto: [{ data_base64: "AAAA", mime: "image/jpeg" }] }));
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(Galat.parse(json).galat.kode).toBe("BELUM_MASUK");
    expect(mockBuatPemanggilGemini).not.toHaveBeenCalled();
  });

  it("mengembalikan 400 INPUT_TIDAK_VALID untuk JSON rusak atau skema salah", async () => {
    const resRusak = await POST(buatRequest("{bukan-json"));
    expect(resRusak.status).toBe(400);
    expect(Galat.parse(await resRusak.json()).galat.kode).toBe("INPUT_TIDAK_VALID");

    const resKosong = await POST(buatRequest({ foto: [] }));
    expect(resKosong.status).toBe(400);
    expect(Galat.parse(await resKosong.json()).galat.kode).toBe("INPUT_TIDAK_VALID");
  });

  it("mengembalikan 413 FOTO_TERLALU_BESAR kalau total data_base64 melebihi 4 MB", async () => {
    const fotoBesar = "A".repeat(4 * 1024 * 1024 + 1);
    const res = await POST(buatRequest({ foto: [{ data_base64: fotoBesar, mime: "image/jpeg" }] }));
    const json = await res.json();

    expect(res.status).toBe(413);
    expect(Galat.parse(json).galat.kode).toBe("FOTO_TERLALU_BESAR");
    expect(mockBuatPemanggilGemini).not.toHaveBeenCalled();
  });

  it("mengenali, membersihkan, dan menormalisasi bahan serta tidak mencatat foto atau bahan ke log", async () => {
    const base64Rahasia = "DATAFOTORAHASIA12345";
    mockBuatPemanggilGemini.mockReturnValue(
      vi.fn().mockResolvedValueOnce(
        JSON.stringify({
          bahan: [
            { nama: "Telor!", yakin: true, tampak_hampir_busuk: false },
            { nama: "Bayam layu", yakin: true, tampak_hampir_busuk: true },
          ],
        }),
      ),
    );

    const res = await POST(
      buatRequest({ foto: [{ data_base64: base64Rahasia, mime: "image/jpeg" }] }),
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    const sah = JawabanKenali.parse(json);
    expect(sah).toEqual({
      bahan: [
        { nama: "telur", yakin: true, tampak_hampir_busuk: false },
        { nama: "bayam layu", yakin: true, tampak_hampir_busuk: true },
      ],
      model_dipakai: "model-utama-tes",
    });

    const semuaLog = spyInfo.mock.calls.flat().join(" ");
    expect(semuaLog).not.toContain(base64Rahasia);
    expect(semuaLog).not.toContain("bayam");
    expect(semuaLog).not.toContain("telur");
    expect(semuaLog).not.toContain("user-123");
  });

  it("mengembalikan 429 KUOTA_HABIS saat model utama dan cadangan sama-sama 429", async () => {
    const err429 = Object.assign(new Error("Quota"), { status: 429 });
    mockBuatPemanggilGemini.mockReturnValue(
      vi.fn().mockRejectedValueOnce(err429).mockRejectedValueOnce(err429),
    );

    const res = await POST(buatRequest({ foto: [{ data_base64: "AAAA", mime: "image/jpeg" }] }));
    const json = await res.json();

    expect(res.status).toBe(429);
    expect(Galat.parse(json).galat.kode).toBe("KUOTA_HABIS");
  });

  it("mengembalikan 502 AI_GAGAL saat jawaban AI tetap rusak", async () => {
    mockBuatPemanggilGemini.mockReturnValue(
      vi.fn().mockResolvedValueOnce("rusak").mockResolvedValueOnce("tetap rusak"),
    );

    const res = await POST(buatRequest({ foto: [{ data_base64: "AAAA", mime: "image/jpeg" }] }));
    const json = await res.json();

    expect(res.status).toBe(502);
    expect(Galat.parse(json).galat.kode).toBe("AI_GAGAL");
  });
});
