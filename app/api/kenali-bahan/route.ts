// Endpoint pengenalan bahan dari foto (PRD B3.3, B8).
// Cek sesi dulu -> validasi masukan & batas 4 MB -> panggil kenaliBahan. Tidak menyimpan atau mencatat foto/bahan.
import aturanBahan from "../../../data/aturan-bahan.json";
import { buatBalasan } from "../../../lib/balasan-api";
import { bacaKonfigGemini, buatPemanggilGemini } from "../../../lib/gemini";
import { GalatAI } from "../../../lib/inti/ai";
import { kenaliBahan } from "../../../lib/inti/kenali-bahan";
import { PermintaanKenali } from "../../../lib/kontrak";
import { ambilIdPengguna } from "../../../lib/supabase/server";

// Menutup skenario terburuk 90 detik (45 detik model utama + 45 detik model cadangan) ditambah jeda kecil.
export const maxDuration = 120;

const BATAS_TOTAL_BASE64_BYTE = 4 * 1024 * 1024;
const BATAS_BODY_MENTAH_BYTE = 5 * 1024 * 1024;
const PESAN_TERLALU_BESAR = "Total ukuran foto melebihi 4 MB. Kurangi jumlah atau ukuran foto.";

export async function POST(req: Request): Promise<Response> {
  const balas = buatBalasan("/api/kenali-bahan");

  try {
    // 1. Cek sesi masuk sebelum memproses apa pun (PRD B8).
    if (!(await ambilIdPengguna())) return balas.gagal("BELUM_MASUK", "Masuk dulu untuk mengenali bahan.");

    // 2. Tolak permintaan yang terlalu besar lebih awal sebelum membaca seluruh JSON (PRD B8).
    if (Number(req.headers.get("content-length")) > BATAS_BODY_MENTAH_BYTE) {
      return balas.gagal("FOTO_TERLALU_BESAR", PESAN_TERLALU_BESAR);
    }
    const permintaan = PermintaanKenali.safeParse(await req.json().catch(() => null));
    if (!permintaan.success) {
      return balas.gagal("INPUT_TIDAK_VALID", "Kirim 1 sampai 5 foto berformat JPEG atau PNG.");
    }
    const { foto } = permintaan.data;
    if (foto.reduce((jumlah, item) => jumlah + Buffer.byteLength(item.data_base64), 0) > BATAS_TOTAL_BASE64_BYTE) {
      return balas.gagal("FOTO_TERLALU_BESAR", PESAN_TERLALU_BESAR);
    }

    // 3. Panggil logika murni kenaliBahan lewat adapter Gemini.
    const { apiKey, ...model } = bacaKonfigGemini();
    return balas.berhasil(
      await kenaliBahan({
        foto,
        alias: aturanBahan.alias,
        bahanHewani: aturanBahan.bahan_hewani,
        ...model,
        panggilModel: buatPemanggilGemini({ apiKey }),
      }),
    );
  } catch (galat) {
    if (galat instanceof GalatAI) return balas.gagal(galat.kode, galat.message);
    return balas.gagal("GALAT_SERVER", "Terjadi gangguan di server. Coba lagi sebentar lagi.");
  }
}
