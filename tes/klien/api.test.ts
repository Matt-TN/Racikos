import { afterEach, describe, expect, it, vi } from "vitest";
import contohKenali from "../../contoh/kenali-bahan.json";
import contohRacik from "../../contoh/racik-resep.json";
import {
  BATAS_TUNGGU_API_MS,
  GalatApi,
  panggilKenaliBahan,
  panggilRacikResep,
} from "../../lib/klien/api";

const permintaanKenaliSah = {
  foto: [{ data_base64: "dGVzdA==", mime: "image/jpeg" as const }],
};

const permintaanRacikSah = {
  bahan: [{ nama: "telur", hampir_busuk: false }],
  bahan_dasar: ["garam", "minyak goreng"],
};

function buatResponseJson(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  delete process.env.NEXT_PUBLIC_MODE_CONTOH;
});

describe("lib/klien/api", () => {
  it("menetapkan batas tunggu 90 detik", () => {
    expect(BATAS_TUNGGU_API_MS).toBe(90_000);
  });

  it("memakai contoh/kenali-bahan.json saat modeContoh aktif tanpa memanggil fetch", async () => {
    const fetchPalsu = vi.fn<typeof fetch>();
    const hasil = await panggilKenaliBahan(permintaanKenaliSah, {
      modeContoh: true,
      fetchFn: fetchPalsu,
    });

    expect(fetchPalsu).not.toHaveBeenCalled();
    expect(hasil.bahan.length).toBeGreaterThan(0);
    expect(hasil.bahan[0].nama).toBe(contohKenali.bahan[0].nama);
  });

  it("memakai contoh/racik-resep.json saat NEXT_PUBLIC_MODE_CONTOH=1 tanpa memanggil fetch", async () => {
    process.env.NEXT_PUBLIC_MODE_CONTOH = "1";
    const fetchPalsu = vi.fn<typeof fetch>();

    const hasil = await panggilRacikResep(permintaanRacikSah, {
      fetchFn: fetchPalsu,
    });

    expect(fetchPalsu).not.toHaveBeenCalled();
    expect(hasil.resep).toHaveLength(contohRacik.resep.length);
    expect(hasil.resep[0].nama_menu).toBe(contohRacik.resep[0].nama_menu);
  });

  it("mengirim POST ke /api/kenali-bahan dan memvalidasi jawaban sah", async () => {
    const fetchPalsu = vi.fn<typeof fetch>().mockResolvedValue(buatResponseJson(contohKenali, 200));

    const hasil = await panggilKenaliBahan(permintaanKenaliSah, {
      modeContoh: false,
      fetchFn: fetchPalsu,
    });

    expect(fetchPalsu).toHaveBeenCalledTimes(1);
    const [url, init] = fetchPalsu.mock.calls[0];
    expect(url).toBe("/api/kenali-bahan");
    expect(init?.method).toBe("POST");
    expect(init?.credentials).toBe("same-origin");
    expect(hasil.bahan).toEqual(contohKenali.bahan);
  });

  it("mengirim POST ke /api/racik-resep dan memvalidasi jawaban sah", async () => {
    const fetchPalsu = vi.fn<typeof fetch>().mockResolvedValue(buatResponseJson(contohRacik, 200));

    const hasil = await panggilRacikResep(permintaanRacikSah, {
      modeContoh: false,
      fetchFn: fetchPalsu,
    });

    expect(fetchPalsu).toHaveBeenCalledTimes(1);
    const [url, init] = fetchPalsu.mock.calls[0];
    expect(url).toBe("/api/racik-resep");
    expect(init?.method).toBe("POST");
    expect(hasil.resep).toHaveLength(3);
  });

  it("meneruskan kode dan pesan galat terstruktur dari server", async () => {
    const fetchPalsu = vi.fn<typeof fetch>().mockResolvedValue(
      buatResponseJson(
        { galat: { kode: "BELUM_MASUK", pesan: "Kamu belum masuk. Silakan masuk dulu." } },
        401,
      ),
    );

    await expect(
      panggilRacikResep(permintaanRacikSah, { modeContoh: false, fetchFn: fetchPalsu }),
    ).rejects.toMatchObject({
      name: "GalatApi",
      kode: "BELUM_MASUK",
      status: 401,
      message: "Kamu belum masuk. Silakan masuk dulu.",
    });
  });

  it("memetakan respons error non-JSON ke pesan bahasa Indonesia yang jelas", async () => {
    const fetchPalsu = vi.fn<typeof fetch>().mockResolvedValue(
      new Response("<html>502 Bad Gateway</html>", { status: 502 }),
    );

    let tertangkap: unknown;
    try {
      await panggilKenaliBahan(permintaanKenaliSah, { modeContoh: false, fetchFn: fetchPalsu });
    } catch (err) {
      tertangkap = err;
    }

    expect(tertangkap).toBeInstanceOf(GalatApi);
    const galat = tertangkap as GalatApi;
    expect(galat.kode).toBe("AI_GAGAL");
    expect(galat.status).toBe(502);
    expect(galat.message).not.toContain("—");
  });

  it("melempar JAWABAN_RUSAK bila jawaban 200 tidak sesuai skema kontrak", async () => {
    const fetchPalsu = vi.fn<typeof fetch>().mockResolvedValue(
      buatResponseJson({ bahan: [{ nama_salah: 123 }] }, 200),
    );

    await expect(
      panggilKenaliBahan(permintaanKenaliSah, { modeContoh: false, fetchFn: fetchPalsu }),
    ).rejects.toMatchObject({
      kode: "JAWABAN_RUSAK",
      status: 200,
    });
  });

  it("melempar TIDAK_ADA_INTERNET bila fetch gagal jaringan", async () => {
    const fetchPalsu = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(
      panggilRacikResep(permintaanRacikSah, { modeContoh: false, fetchFn: fetchPalsu }),
    ).rejects.toMatchObject({
      kode: "TIDAK_ADA_INTERNET",
    });
  });

  it("berhenti menunggu saat batas waktu habis dan membatalkan signal", async () => {
    let dibatalkan = false;
    const fetchPalsu: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          dibatalkan = true;
          const err = new Error("Aborted");
          err.name = "AbortError";
          reject(err);
        });
      });

    await expect(
      panggilKenaliBahan(permintaanKenaliSah, {
        modeContoh: false,
        fetchFn: fetchPalsu,
        batasTungguMs: 25,
      }),
    ).rejects.toMatchObject({
      kode: "WAKTU_HABIS",
    });
    expect(dibatalkan).toBe(true);
  });

  it("batas waktu juga berlaku saat isi jawaban macet", async () => {
    const fetchPalsu = vi.fn<typeof fetch>(async (_url, init) => {
      const isi = new ReadableStream({
        start: (aliran) => init?.signal?.addEventListener("abort", () => aliran.error(new DOMException("", "AbortError"))),
      });
      return new Response(isi, { status: 200 });
    });

    await expect(
      panggilRacikResep(permintaanRacikSah, { modeContoh: false, fetchFn: fetchPalsu, batasTungguMs: 25 }),
    ).rejects.toMatchObject({ kode: "WAKTU_HABIS" });
  });

  it("menolak masukan kosong sebelum memanggil fetch", async () => {
    const fetchPalsu = vi.fn<typeof fetch>();

    await expect(
      panggilKenaliBahan({ foto: [] }, { modeContoh: false, fetchFn: fetchPalsu }),
    ).rejects.toMatchObject({
      kode: "INPUT_TIDAK_VALID",
    });

    await expect(
      panggilRacikResep(
        { bahan: [], bahan_dasar: [] },
        { modeContoh: false, fetchFn: fetchPalsu },
      ),
    ).rejects.toMatchObject({
      kode: "INPUT_TIDAK_VALID",
    });

    expect(fetchPalsu).not.toHaveBeenCalled();
  });
});
