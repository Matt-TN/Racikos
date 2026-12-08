// Endpoint pembuat resep (PRD B3.4, B8). Membaca profil dan riwayat dengan sesi pengguna, jadi RLS tetap berlaku.
// Tidak menulis ke database; riwayat dan catatan uji ditulis halaman.
import aturanBahan from "../../../data/aturan-bahan.json";
import { buatBalasan } from "../../../lib/balasan-api";
import { bacaKonfigGemini, buatPemanggilGemini } from "../../../lib/gemini";
import { bacaKonfigGroq, buatPemanggilGroq } from "../../../lib/groq";
import { GalatAI } from "../../../lib/inti/ai";
import { buatPenilaiMenu } from "../../../lib/inti/nilai-menu";
import { racikResep, ringkasRiwayat } from "../../../lib/inti/racik-resep";
import { PermintaanRacik, Profil } from "../../../lib/kontrak";
import { ambilIdPengguna, buatKlienServer } from "../../../lib/supabase/server";

// Halaman menunggu 90 detik (C3.6), jadi jawaban harus selesai sebelum itu.
const BATAS_PERMINTAAN_MS = 80_000;
export const maxDuration = 90;

export async function POST(req: Request): Promise<Response> {
  const signal = AbortSignal.timeout(BATAS_PERMINTAAN_MS);
  const balas = buatBalasan("/api/racik-resep");

  try {
    const idPengguna = await ambilIdPengguna();
    if (!idPengguna) return balas.gagal("BELUM_MASUK", "Masuk dulu untuk meracik resep.");

    const permintaan = PermintaanRacik.safeParse(await req.json().catch(() => null));
    if (!permintaan.success) {
      return balas.gagal("INPUT_TIDAK_VALID", "Daftar bahan tidak valid. Periksa nama bahannya, lalu coba lagi.");
    }

    const supabase = await buatKlienServer();
    const [barisProfil, barisRiwayat] = await Promise.all([
      supabase
        .from("profil")
        .select("alat, alat_lain, pantangan, pantangan_lain, bahan_dasar")
        .eq("user_id", idPengguna)
        .abortSignal(signal)
        .maybeSingle(),
      supabase
        .from("riwayat")
        .select("nama_menu, bahan_utama, jenis_masakan, rating, dimasak_pada")
        .eq("user_id", idPengguna)
        .order("dimasak_pada", { ascending: false })
        .limit(30)
        .abortSignal(signal),
    ]);
    if (barisProfil.error || barisRiwayat.error) throw new Error("Supabase tidak bisa dibaca");

    const profil = Profil.safeParse(barisProfil.data);
    if (!profil.success) return balas.gagal("INPUT_TIDAK_VALID", "Isi profil dulu.");

    const { apiKey, ...model } = bacaKonfigGroq();
    const gemini = bacaKonfigGemini();
    return balas.berhasil(
      await racikResep({
        // Bahan dasar dari permintaan (yang tercentang di Layar 2); alat dan pantangan selalu dari profil di database
        konteks: {
          ...permintaan.data,
          alat: profil.data.alat,
          alat_lain: profil.data.alat_lain,
          pantangan: profil.data.pantangan,
          pantangan_lain: profil.data.pantangan_lain,
        },
        riwayat: ringkasRiwayat(barisRiwayat.data),
        aturan: aturanBahan,
        ...model,
        panggilModel: buatPemanggilGroq({ apiKey }),
        nilaiMenu: buatPenilaiMenu({
          model: gemini.modelUtama,
          panggilModel: buatPemanggilGemini({ apiKey: gemini.apiKey }),
        }),
        signal,
        sekarang: new Date(),
      }),
    );
  } catch (galat) {
    if (galat instanceof GalatAI) return balas.gagal(galat.kode, galat.message);
    return balas.gagal("GALAT_SERVER", "Terjadi gangguan di server. Coba lagi sebentar lagi.");
  }
}
