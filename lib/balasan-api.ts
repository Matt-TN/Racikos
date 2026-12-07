// Jawaban dan log untuk API route. Status HTTP mengikuti tabel kode galat di PRD A8.
import type { Galat } from "./kontrak";

type KodeGalat = Galat["galat"]["kode"];

const STATUS_GALAT: Record<KodeGalat, number> = {
  INPUT_TIDAK_VALID: 400,
  BELUM_MASUK: 401,
  FOTO_TERLALU_BESAR: 413,
  KUOTA_HABIS: 429,
  AI_GAGAL: 502,
  GALAT_SERVER: 500,
};

// Log hanya berisi kode galat, lama proses, jumlah percobaan, dan model (B8). Jangan menambah isi permintaan atau jawaban.
export function buatBalasan(rute: string) {
  const mulai = Date.now();
  const catat = (data: { status: number; kode?: KodeGalat; model?: string; percobaan?: number }) =>
    console.info(JSON.stringify({ rute, ms: Date.now() - mulai, ...data }));

  return {
    berhasil(isi: { model_dipakai: string; percobaan?: number }): Response {
      catat({ status: 200, model: isi.model_dipakai, percobaan: isi.percobaan });
      return Response.json(isi);
    },
    gagal(kode: KodeGalat, pesan: string): Response {
      const status = STATUS_GALAT[kode];
      catat({ status, kode });
      return Response.json({ galat: { kode, pesan } } satisfies Galat, { status });
    },
  };
}
