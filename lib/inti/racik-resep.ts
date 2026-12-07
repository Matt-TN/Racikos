// Pembuat resep (PRD B3.4 langkah 3 sampai 7): minta ke AI, periksa dengan aturan pasti, minta ulang yang kurang, urutkan.
import { z } from "zod";
import { Alat, ResepAI, RiwayatRingkas, type JawabanRacik } from "../kontrak";
import { GalatAI, panggilAI, type HasilAI, type PemanggilModel } from "./ai";
import { buatInstruksiRacik } from "./instruksi";
import { bersihkanTeks, type AturanBahan } from "./normalisasi";
import { periksaResep, type KonteksRacik } from "./pemeriksa";
import { TUJUH_HARI_MS, urutkanResep } from "./pengurut";

const JUMLAH_RESEP = 3;
const MAKS_PERCOBAAN = 3;

// Kolom tabel riwayat (A10) yang dibaca API. Pengguna bisa menulis isinya sendiri, jadi teksnya dibersihkan (B8).
export type BarisRiwayat = {
  nama_menu: string;
  bahan_utama: string;
  jenis_masakan: string;
  rating: number | null;
  dimasak_pada: string;
};

export function ringkasRiwayat(baris: BarisRiwayat[]): RiwayatRingkas[] {
  return baris.flatMap((masak) => {
    const hasil = RiwayatRingkas.safeParse({
      nama_menu: bersihkanTeks(masak.nama_menu, 80),
      bahan_utama: bersihkanTeks(masak.bahan_utama, 40),
      jenis_masakan: masak.jenis_masakan,
      rating: masak.rating,
      tanggal: masak.dimasak_pada,
    });
    return hasil.success ? [hasil.data] : [];
  });
}

function buatSkema(jumlah: number, alat: Alat[]) {
  // Gemini hanya ditawari alat di profil. Zod tetap menerima alat lain, supaya satu resep yang melanggar
  // ditolak dan dicatat pemeriksa, bukan membuat seluruh jawaban dianggap rusak.
  const resep = ResepAI.extend({ alat: z.array(Alat.meta({ enum: alat })) });
  return z.object({ resep: z.array(resep).min(1).max(jumlah) });
}

export type OpsiRacikResep = {
  konteks: KonteksRacik;
  riwayat: RiwayatRingkas[];
  aturan: AturanBahan;
  modelUtama: string;
  modelCadangan?: string;
  panggilModel: PemanggilModel;
  signal: AbortSignal; // batas 80 detik untuk seluruh permintaan
  sekarang: Date;
};

export async function racikResep(opsi: OpsiRacikResep): Promise<JawabanRacik> {
  const { konteks, riwayat, aturan, signal, sekarang } = opsi;
  const menuMingguIni = riwayat
    .filter((masak) => Date.parse(masak.tanggal) >= sekarang.getTime() - TUJUH_HARI_MS)
    .map((masak) => masak.nama_menu);
  const lolos: ResepAI[] = [];
  const ditolak = new Map<string, number>(); // alasan → jumlah resep dengan alasan itu
  const model = new Set<string>();
  let percobaan = 0;

  while (lolos.length < JUMLAH_RESEP && percobaan < MAKS_PERCOBAAN && !signal.aborted) {
    percobaan++;
    const jumlah = JUMLAH_RESEP - lolos.length;
    let hasil: HasilAI<{ resep: ResepAI[] }>;
    try {
      hasil = await panggilAI({
        modelUtama: opsi.modelUtama,
        modelCadangan: opsi.modelCadangan,
        instruksi: buatInstruksiRacik(jumlah, konteks),
        isi: {
          bahan: konteks.bahan,
          bahan_dasar: konteks.bahan_dasar,
          menu_dihindari: [...menuMingguIni, ...lolos.map((resep) => bersihkanTeks(resep.nama_menu))],
          pelanggaran_sebelumnya: [...ditolak.keys()].map((alasan) => bersihkanTeks(alasan)),
        },
        skema: buatSkema(jumlah, konteks.alat),
        panggilModel: opsi.panggilModel,
        signal,
      });
    } catch (galat) {
      // Belum ada jawaban sama sekali: galat. Kalau yang gagal permintaan ulang, resep yang sudah lolos tetap dikirim.
      if (percobaan === 1) throw galat;
      break;
    }

    model.add(hasil.model_dipakai);
    for (const resep of hasil.data.resep) {
      const alasan = new Set(periksaResep(resep, konteks, aturan));
      if (alasan.size === 0) lolos.push(resep);
      for (const teks of alasan) ditolak.set(teks, (ditolak.get(teks) ?? 0) + 1);
    }
  }

  // Batas waktu bisa habis sebelum permintaan AI pertama, misalnya karena Supabase lambat
  if (percobaan === 0) throw new GalatAI("AI_GAGAL");

  return {
    resep: urutkanResep(lolos, konteks, riwayat, aturan.alias, sekarang),
    ditolak: [...ditolak].map(([alasan, jumlah]) => ({ alasan, jumlah })),
    percobaan,
    model_dipakai: [...model].join(", "),
  };
}
