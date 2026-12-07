// Endpoint pengenalan bahan dari foto (PRD B3.3, B8).
// Cek sesi dulu -> validasi masukan & batas 4 MB -> panggil kenaliBahan. Tidak menyimpan atau mencatat foto/bahan.
import aturanBahan from "../../../data/aturan-bahan.json";
import { bacaKonfigGemini, buatPemanggilGemini } from "../../../lib/gemini";
import { GalatAI } from "../../../lib/inti/ai";
import { kenaliBahan } from "../../../lib/inti/kenali-bahan";
import { PermintaanKenali, type Galat } from "../../../lib/kontrak";
import { ambilIdPengguna } from "../../../lib/supabase/server";

// Menutup skenario terburuk 90 detik (45 detik model utama + 45 detik model cadangan) ditambah jeda kecil.
export const maxDuration = 120;

const BATAS_TOTAL_BASE64_BYTE = 4 * 1024 * 1024;
const BATAS_BODY_MENTAH_BYTE = 5 * 1024 * 1024;

type KodeGalat = Galat["galat"]["kode"];

function balasGalat(kode: KodeGalat, pesan: string, status: number): Response {
  const isi: Galat = { galat: { kode, pesan } };
  return Response.json(isi, { status });
}

function catatLogAman(data: { status: number; ms: number; kode?: KodeGalat; model?: string }) {
  // Hanya mencatat kode galat, lama proses, dan model (PRD B8). Tidak pernah mencatat foto, bahan, email, atau profil.
  console.info(JSON.stringify({ rute: "/api/kenali-bahan", ...data }));
}

export async function POST(req: Request): Promise<Response> {
  const mulai = Date.now();

  // 1. Cek sesi masuk ke Supabase sebelum memproses apa pun (PRD B8).
  let idPengguna: string | null;
  try {
    idPengguna = await ambilIdPengguna();
  } catch {
    catatLogAman({ status: 500, kode: "GALAT_SERVER", ms: Date.now() - mulai });
    return balasGalat("GALAT_SERVER", "Terjadi gangguan saat memeriksa sesi. Coba lagi sebentar lagi.", 500);
  }

  if (!idPengguna) {
    catatLogAman({ status: 401, kode: "BELUM_MASUK", ms: Date.now() - mulai });
    return balasGalat("BELUM_MASUK", "Masuk dulu untuk mengenali bahan.", 401);
  }

  // 2. Tolak permintaan yang terlalu besar lebih awal sebelum membaca seluruh JSON (PRD B8).
  const panjangHeader = Number(req.headers.get("content-length"));
  if (Number.isFinite(panjangHeader) && panjangHeader > BATAS_BODY_MENTAH_BYTE) {
    catatLogAman({ status: 413, kode: "FOTO_TERLALU_BESAR", ms: Date.now() - mulai });
    return balasGalat("FOTO_TERLALU_BESAR", "Total ukuran foto melebihi 4 MB. Kurangi jumlah atau ukuran foto.", 413);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    catatLogAman({ status: 400, kode: "INPUT_TIDAK_VALID", ms: Date.now() - mulai });
    return balasGalat("INPUT_TIDAK_VALID", "Format permintaan tidak valid.", 400);
  }

  const hasilValidasi = PermintaanKenali.safeParse(body);
  if (!hasilValidasi.success) {
    catatLogAman({ status: 400, kode: "INPUT_TIDAK_VALID", ms: Date.now() - mulai });
    return balasGalat("INPUT_TIDAK_VALID", "Kirim 1 sampai 5 foto berformat JPEG atau PNG.", 400);
  }

  const totalBase64 = hasilValidasi.data.foto.reduce(
    (jumlah, item) => jumlah + Buffer.byteLength(item.data_base64, "utf8"),
    0,
  );
  if (totalBase64 > BATAS_TOTAL_BASE64_BYTE) {
    catatLogAman({ status: 413, kode: "FOTO_TERLALU_BESAR", ms: Date.now() - mulai });
    return balasGalat("FOTO_TERLALU_BESAR", "Total ukuran foto melebihi 4 MB. Kurangi jumlah atau ukuran foto.", 413);
  }

  // 3. Panggil logika murni kenaliBahan lewat adapter Gemini.
  try {
    const konfig = bacaKonfigGemini();
    const panggilModel = buatPemanggilGemini({ apiKey: konfig.apiKey });
    const jawaban = await kenaliBahan({
      foto: hasilValidasi.data.foto,
      alias: aturanBahan.alias,
      modelUtama: konfig.modelUtama,
      modelCadangan: konfig.modelCadangan,
      panggilModel,
    });
    catatLogAman({ status: 200, ms: Date.now() - mulai, model: jawaban.model_dipakai });
    return Response.json(jawaban, { status: 200 });
  } catch (err) {
    if (err instanceof GalatAI) {
      const status = err.kode === "KUOTA_HABIS" ? 429 : 502;
      catatLogAman({ status, kode: err.kode, ms: Date.now() - mulai });
      return balasGalat(err.kode, err.message, status);
    }
    catatLogAman({ status: 500, kode: "GALAT_SERVER", ms: Date.now() - mulai });
    return balasGalat("GALAT_SERVER", "Terjadi gangguan di server. Coba lagi sebentar lagi.", 500);
  }
}
