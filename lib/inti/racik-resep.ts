// Pembuat resep (PRD B3.4 langkah 3 sampai 7): minta ke AI, periksa dengan aturan pasti, minta ulang yang kurang, urutkan.
import { z } from "zod";
import { AlatResep, ResepAI, RiwayatRingkas, type Alat, type JawabanRacik } from "../kontrak";
import { GalatAI, panggilAI, type HasilAI, type PemanggilModel } from "./ai";
import { buatInstruksiRacik } from "./instruksi";
import type { PenilaiMenu } from "./nilai-menu";
import { bersihkanTeks, normalisasiNama, type AturanBahan } from "./normalisasi";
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

const PenilaianBahan = z.object({ nama: z.string(), lazim_dimasak: z.boolean() });

function buatSkema(jumlah: number, alat: Alat[], punyaAlatLain: boolean) {
  // AI hanya ditawari alat di profil (+ "lainnya" bila alat_lain tidak kosong). Zod tetap menerima nilai AlatResep lain,
  // supaya satu resep yang melanggar ditolak dan dicatat pemeriksa, bukan membuat seluruh jawaban dianggap rusak.
  const alatDitawarkan: AlatResep[] = punyaAlatLain ? [...alat, "lainnya"] : [...alat];
  const resep = ResepAI.extend({ alat: z.array(AlatResep.meta({ enum: alatDitawarkan })) });
  return z.object({ penilaian_bahan: z.array(PenilaianBahan), resep: z.array(resep).max(jumlah) });
}

// Menu wajar memakai minimal satu bahan yang dinilai AI lazim dimasak, dan tidak memakai bahan pengguna yang lain.
// Ini mencegah menu seperti cone es krim dengan sambal.
function menuWajar(resep: ResepAI, bahanLayak: string[], konteks: KonteksRacik, alias: AturanBahan["alias"]): boolean {
  const rapikan = (nama: string) => normalisasiNama(nama, alias);
  const milik = new Set(konteks.bahan.map((bahan) => rapikan(bahan.nama)));
  const layak = new Set(bahanLayak.map(rapikan));
  const dipakai = resep.bahan.map((bahan) => rapikan(bahan.nama)).filter((nama) => milik.has(nama));
  return dipakai.length > 0 && dipakai.every((nama) => layak.has(nama));
}

export type OpsiRacikResep = {
  konteks: KonteksRacik;
  riwayat: RiwayatRingkas[];
  aturan: AturanBahan;
  modelUtama: string;
  modelCadangan?: string;
  panggilModel: PemanggilModel;
  nilaiMenu?: PenilaiMenu;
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
  const menuAneh: string[] = []; // dibuang penilai, jangan ditawarkan lagi
  const model = new Set<string>();
  let modelUtama = opsi.modelUtama;
  let percobaan = 0;

  const alatLain = (konteks.alat_lain ?? []).map((a) => bersihkanTeks(a, 40));
  const pantanganLain = (konteks.pantangan_lain ?? []).map((p) => bersihkanTeks(p, 40));

  while (lolos.length < JUMLAH_RESEP && percobaan < MAKS_PERCOBAAN) {
    percobaan++;
    const jumlah = JUMLAH_RESEP - lolos.length;
    let hasil: HasilAI<z.infer<ReturnType<typeof buatSkema>>>;
    try {
      hasil = await panggilAI({
        modelUtama,
        modelCadangan: opsi.modelCadangan,
        instruksi: buatInstruksiRacik(jumlah, konteks),
        isi: {
          bahan: konteks.bahan,
          bahan_dasar: konteks.bahan_dasar,
          alat_lain: alatLain,
          pantangan_lain: pantanganLain,
          menu_dihindari: [...menuMingguIni, ...[...lolos.map((resep) => resep.nama_menu), ...menuAneh].map((nama) => bersihkanTeks(nama))],
          pelanggaran_sebelumnya: [...ditolak.keys()].map((alasan) => bersihkanTeks(alasan)),
        },
        skema: buatSkema(jumlah, konteks.alat, alatLain.length > 0),
        panggilModel: opsi.panggilModel,
        signal,
      });
    } catch (galat) {
      // Kuota habis, AI gagal, atau batas waktu tercapai: kirim resep yang sudah lolos, atau galatnya kalau belum ada
      if (lolos.length === 0) throw galat;
      break;
    }

    model.add(hasil.model_dipakai);
    modelUtama = hasil.model_dipakai; // jangan menunggu 45 detik lagi kalau model utama macet
    const bahanLayak = hasil.data.penilaian_bahan.filter((b) => b.lazim_dimasak).map((b) => b.nama);
    const lolosSebelumnya = lolos.length;
    // Menu yang tidak wajar dibuang diam-diam, bukan dicatat sebagai pelanggaran
    const wajar = hasil.data.resep.filter((resep) => menuWajar(resep, bahanLayak, konteks, aturan.alias));
    const lolosAturan: ResepAI[] = [];
    for (const resep of wajar) {
      const alasan = new Set(periksaResep(resep, konteks, aturan));
      if (alasan.size === 0) lolosAturan.push(resep);
      for (const teks of alasan) ditolak.set(teks, (ditolak.get(teks) ?? 0) + 1);
    }
    let enak: ResepAI[];
    try {
      enak = opsi.nilaiMenu ? await opsi.nilaiMenu(lolosAturan, signal, konteks) : lolosAturan;
    } catch (galat) {
      // Saat pantangan_lain terisi dan penilai gagal: kalau belum ada resep lolos, balas AI_GAGAL.
      if (lolos.length === 0) throw galat instanceof GalatAI ? galat : new GalatAI("AI_GAGAL");
      break;
    }
    lolos.push(...enak);
    menuAneh.push(...lolosAturan.filter((resep) => !enak.includes(resep)).map((resep) => resep.nama_menu));
    // Tidak ada bahan yang layak, atau menu wajarnya tetap kurang setelah diminta sekali lagi: jangan paksa AI
    const semuaLolos = lolos.length - lolosSebelumnya === wajar.length;
    if (semuaLolos && (bahanLayak.length === 0 || percobaan > 1)) break;
  }

  return {
    resep: urutkanResep(lolos, konteks, riwayat, aturan.alias, sekarang),
    ditolak: [...ditolak].map(([alasan, jumlah]) => ({ alasan, jumlah })),
    percobaan,
    model_dipakai: [...model].join(", "),
  };
}
