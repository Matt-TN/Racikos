// Panggilan API dari browser ke /api/kenali-bahan dan /api/racik-resep (PRD A8, C2, C3.6).
// Memvalidasi jawaban dengan skema lib/kontrak.ts, berhenti menunggu setelah 90 detik,
// dan memakai JSON di contoh/ saat NEXT_PUBLIC_MODE_CONTOH=1.
import type { z } from "zod";
import contohKenali from "../../contoh/kenali-bahan.json";
import contohRacik from "../../contoh/racik-resep.json";
import {
  Galat,
  JawabanKenali,
  JawabanRacik,
  PermintaanKenali,
  PermintaanRacik,
} from "../kontrak";

export const BATAS_TUNGGU_API_MS = 90_000;

export type KodeGalatApi =
  | Galat["galat"]["kode"]
  | "WAKTU_HABIS"
  | "TIDAK_ADA_INTERNET"
  | "JAWABAN_RUSAK";

const PESAN_BAWAAN: Record<KodeGalatApi, string> = {
  INPUT_TIDAK_VALID: "Data yang dikirim tidak valid. Cek lagi isianmu.",
  BELUM_MASUK: "Sesi masukmu sudah habis. Masuk lagi untuk melanjutkan.",
  FOTO_TERLALU_BESAR: "Total ukuran foto melebihi 4 MB. Kurangi jumlah atau ukuran foto.",
  KUOTA_HABIS: "Kuota AI gratis sedang penuh. Coba lagi beberapa menit lagi.",
  AI_GAGAL: "AI gagal memproses permintaan. Coba lagi sebentar lagi.",
  GALAT_SERVER: "Racikos sedang bermasalah. Coba lagi sebentar lagi.",
  WAKTU_HABIS: "Permintaan terlalu lama (lebih dari 90 detik). Coba lagi sebentar lagi.",
  TIDAK_ADA_INTERNET: "Tidak bisa terhubung ke server. Cek koneksi internetmu, lalu coba lagi.",
  JAWABAN_RUSAK: "Jawaban server tidak sesuai format. Coba lagi sebentar lagi.",
};

export class GalatApi extends Error {
  readonly kode: KodeGalatApi;
  readonly status?: number;

  constructor(kode: KodeGalatApi, pesan = PESAN_BAWAAN[kode], status?: number) {
    super(pesan);
    this.name = "GalatApi";
    this.kode = kode;
    this.status = status;
  }
}

export type OpsiPanggilApi = {
  fetchFn?: typeof fetch;
  batasTungguMs?: number;
  modeContoh?: boolean;
  signal?: AbortSignal;
};

function apakahModeContoh(opsi?: OpsiPanggilApi): boolean {
  if (opsi?.modeContoh !== undefined) return opsi.modeContoh;
  // Akses langsung agar Next.js bisa menyisipkan variabel publik ini di bundle browser.
  return process.env.NEXT_PUBLIC_MODE_CONTOH === "1";
}

function petakanStatusKeKode(status: number): KodeGalatApi {
  if (status === 400) return "INPUT_TIDAK_VALID";
  if (status === 401) return "BELUM_MASUK";
  if (status === 413) return "FOTO_TERLALU_BESAR";
  if (status === 429) return "KUOTA_HABIS";
  if (status === 502) return "AI_GAGAL";
  return "GALAT_SERVER";
}

async function kirimJson<T>(
  jalur: string,
  body: unknown,
  skemaJawaban: z.ZodType<T>,
  opsi?: OpsiPanggilApi,
): Promise<T> {
  const fetchFn = opsi?.fetchFn ?? fetch;
  const batasTungguMs = opsi?.batasTungguMs ?? BATAS_TUNGGU_API_MS;

  const controller = new AbortController();
  let waktuHabis = false;

  const teruskanBatal = () => controller.abort();
  if (opsi?.signal) {
    if (opsi.signal.aborted) {
      controller.abort();
    } else {
      opsi.signal.addEventListener("abort", teruskanBatal, { once: true });
    }
  }

  const timer = setTimeout(() => {
    waktuHabis = true;
    controller.abort();
  }, batasTungguMs);

  let respons: Response;
  let dataMentah: unknown;
  try {
    respons = await fetchFn(jalur, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    // Isi jawaban ikut dibatasi 90 detik. Jawaban yang bukan JSON ditangani di bawah.
    dataMentah = await respons.json().catch((err: unknown) => {
      if (err instanceof SyntaxError) return undefined;
      throw err;
    });
  } catch (err) {
    if (waktuHabis) {
      throw new GalatApi("WAKTU_HABIS");
    }
    if (opsi?.signal?.aborted || (err instanceof Error && err.name === "AbortError")) {
      throw new GalatApi("WAKTU_HABIS", "Permintaan dibatalkan. Coba lagi kalau masih perlu.");
    }
    throw new GalatApi("TIDAK_ADA_INTERNET");
  } finally {
    clearTimeout(timer);
    opsi?.signal?.removeEventListener("abort", teruskanBatal);
  }

  if (!respons.ok) {
    const galatServer = Galat.safeParse(dataMentah);
    if (galatServer.success) {
      throw new GalatApi(galatServer.data.galat.kode, galatServer.data.galat.pesan, respons.status);
    }
    const kode = petakanStatusKeKode(respons.status);
    throw new GalatApi(kode, PESAN_BAWAAN[kode], respons.status);
  }

  const hasil = skemaJawaban.safeParse(dataMentah);
  if (!hasil.success) {
    throw new GalatApi("JAWABAN_RUSAK", PESAN_BAWAAN.JAWABAN_RUSAK, respons.status);
  }

  return hasil.data;
}

export async function panggilKenaliBahan(
  permintaan: PermintaanKenali,
  opsi?: OpsiPanggilApi,
): Promise<JawabanKenali> {
  const valid = PermintaanKenali.safeParse(permintaan);
  if (!valid.success) {
    throw new GalatApi("INPUT_TIDAK_VALID", "Pilih 1 sampai 5 foto bahan dulu.");
  }

  if (apakahModeContoh(opsi)) {
    return JawabanKenali.parse(contohKenali);
  }

  return kirimJson("/api/kenali-bahan", valid.data, JawabanKenali, opsi);
}

export async function panggilRacikResep(
  permintaan: PermintaanRacik,
  opsi?: OpsiPanggilApi,
): Promise<JawabanRacik> {
  const valid = PermintaanRacik.safeParse(permintaan);
  if (!valid.success) {
    throw new GalatApi("INPUT_TIDAK_VALID", "Daftar bahan harus berisi 1 sampai 40 bahan.");
  }

  if (apakahModeContoh(opsi)) {
    return JawabanRacik.parse(contohRacik);
  }

  return kirimJson("/api/racik-resep", valid.data, JawabanRacik, opsi);
}
