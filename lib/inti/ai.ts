// Gerbang AI murni (PRD B3.2): validasi Zod, coba ulang sekali kalau jawaban rusak,
// batas tunggu 45 detik per model, lalu pindah ke model cadangan kalau 429, 5xx, atau tidak menjawab.
// Tanpa impor @google/genai supaya bisa dites offline dengan AI palsu.
import { z } from "zod";

export const BATAS_WAKTU_AI_MS = 45_000;

export type KodeGalatAI = "KUOTA_HABIS" | "AI_GAGAL";

const PESAN_GALAT: Record<KodeGalatAI, string> = {
  KUOTA_HABIS: "Kuota AI gratis sedang penuh. Coba lagi beberapa menit lagi.",
  AI_GAGAL: "AI gagal memproses permintaan. Coba lagi sebentar lagi.",
};

export class GalatAI extends Error {
  readonly kode: KodeGalatAI;

  constructor(kode: KodeGalatAI, pesan = PESAN_GALAT[kode]) {
    super(pesan);
    this.name = "GalatAI";
    this.kode = kode;
  }
}

export type MasukanPanggilModel = {
  model: string;
  instruksi: string;
  isi: unknown;
  skemaJson: Record<string, unknown>;
  signal: AbortSignal;
};

// Fungsi pemanggil model disuntikkan dari luar (adapter Gemini di tahap berikutnya, atau palsu di tes).
export type PemanggilModel = (masukan: MasukanPanggilModel) => Promise<string>;

export type OpsiPanggilAI<T> = {
  modelUtama: string;
  modelCadangan?: string;
  instruksi: string;
  isi: unknown;
  skema: z.ZodType<T>;
  panggilModel: PemanggilModel;
  batasWaktuMs?: number;
  // Batas seluruh permintaan (B3.4). Kalau dibatalkan, semua panggilan berhenti dan model cadangan tidak dicoba.
  signal?: AbortSignal;
};

export type HasilAI<T> = {
  data: T;
  model_dipakai: string;
};

type JenisGagalModel = "kuota" | "sementara" | "rusak" | "lainnya";

class GagalModelInternal extends Error {
  readonly jenis: JenisGagalModel;

  constructor(jenis: JenisGagalModel, pesan: string) {
    super(pesan);
    this.jenis = jenis;
  }
}

function bacaStatusHttp(err: unknown): number | undefined {
  if (!err || typeof err !== "object") return undefined;
  const obj = err as { status?: unknown; statusCode?: unknown };
  if (typeof obj.status === "number") return obj.status;
  if (typeof obj.statusCode === "number") return obj.statusCode;
  return undefined;
}

function klasifikasiGalat(err: unknown): JenisGagalModel {
  if (err instanceof GagalModelInternal) return err.jenis;
  const status = bacaStatusHttp(err);
  if (status === 429) return "kuota";
  // Tanpa status HTTP berarti server tidak pernah menjawab: koneksi putus atau panggilan dibatalkan
  if (status === undefined || (status >= 500 && status < 600)) return "sementara";
  return "lainnya";
}

// Menjalankan kerja satu model, termasuk coba ulangnya, dengan satu batas waktu.
async function denganBatasWaktu<T>(
  kerja: (signal: AbortSignal) => Promise<T>,
  batasWaktuMs: number,
  signalLuar?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  let hentikan = () => {};

  const janjiBerhenti = new Promise<never>((_, reject) => {
    hentikan = () => {
      controller.abort();
      reject(new GagalModelInternal("sementara", "Batas waktu panggilan AI terlampaui."));
    };
  });
  const timer = setTimeout(hentikan, batasWaktuMs);
  signalLuar?.addEventListener("abort", hentikan);
  if (signalLuar?.aborted) hentikan();

  try {
    return await Promise.race([kerja(controller.signal), janjiBerhenti]);
  } finally {
    clearTimeout(timer);
    signalLuar?.removeEventListener("abort", hentikan);
  }
}

// Memanggil satu model: kalau jawaban bukan JSON sah atau gagal Zod, coba ulang sekali di model yang sama.
async function panggilSatuModel<T>(
  model: string,
  instruksi: string,
  isi: unknown,
  skema: z.ZodType<T>,
  skemaJson: Record<string, unknown>,
  panggilModel: PemanggilModel,
  signal: AbortSignal,
): Promise<T> {
  for (let percobaan = 0; percobaan < 2; percobaan++) {
    // Jawaban rusak yang datang setelah batas waktu tidak boleh memicu panggilan baru
    signal.throwIfAborted();
    const mentah = await panggilModel({ model, instruksi, isi, skemaJson, signal });

    let objek: unknown;
    try {
      objek = JSON.parse(mentah);
    } catch {
      if (percobaan === 0) continue;
      throw new GagalModelInternal("rusak", "Jawaban AI bukan JSON yang sah.");
    }

    const hasil = skema.safeParse(objek);
    if (hasil.success) {
      return hasil.data;
    }

    if (percobaan === 0) continue;
    throw new GagalModelInternal("rusak", "Jawaban AI tidak sesuai skema.");
  }

  throw new GagalModelInternal("rusak", "Jawaban AI tetap rusak setelah dicoba ulang.");
}

// Gerbang utama AI (PRD B3.2):
// - Skema JSON dibuat dari skema Zod memakai z.toJSONSchema.
// - Jawaban rusak dicoba ulang sekali pada model yang sama.
// - 429, 5xx, koneksi putus, atau lewat 45 detik beralih ke model cadangan sekali, jadi paling lama 90 detik.
// - Kalau semua model gagal karena 429 -> KUOTA_HABIS; selain itu -> AI_GAGAL.
export async function panggilAI<T>(opsi: OpsiPanggilAI<T>): Promise<HasilAI<T>> {
  const modelUtama = opsi.modelUtama.trim();
  if (!modelUtama) {
    throw new GalatAI("AI_GAGAL");
  }

  const modelCadangan = opsi.modelCadangan?.trim();
  const batasWaktuMs = opsi.batasWaktuMs ?? BATAS_WAKTU_AI_MS;
  const skemaJson = z.toJSONSchema(opsi.skema) as Record<string, unknown>;

  let jenisGagalUtama: JenisGagalModel;
  try {
    const data = await denganBatasWaktu(
      (signal) =>
        panggilSatuModel(modelUtama, opsi.instruksi, opsi.isi, opsi.skema, skemaJson, opsi.panggilModel, signal),
      batasWaktuMs,
      opsi.signal,
    );
    return { data, model_dipakai: modelUtama };
  } catch (err) {
    jenisGagalUtama = klasifikasiGalat(err);
    const bolehCadangan = jenisGagalUtama === "kuota" || jenisGagalUtama === "sementara";
    if (!bolehCadangan || !modelCadangan || modelCadangan === modelUtama) {
      throw new GalatAI(jenisGagalUtama === "kuota" ? "KUOTA_HABIS" : "AI_GAGAL");
    }
  }

  // Pindah ke model cadangan sekali ketika model utama terkena 429, 5xx, atau tidak menjawab.
  try {
    const data = await denganBatasWaktu(
      (signal) =>
        panggilSatuModel(modelCadangan, opsi.instruksi, opsi.isi, opsi.skema, skemaJson, opsi.panggilModel, signal),
      batasWaktuMs,
      opsi.signal,
    );
    return { data, model_dipakai: modelCadangan };
  } catch (err) {
    const jenisGagalCadangan = klasifikasiGalat(err);
    if (jenisGagalUtama === "kuota" && jenisGagalCadangan === "kuota") {
      throw new GalatAI("KUOTA_HABIS");
    }
    throw new GalatAI("AI_GAGAL");
  }
}
