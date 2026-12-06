// Pengenalan bahan dari foto (PRD B3.3): satu panggilan AI untuk semua foto,
// lalu bersihkan nama (B8), normalisasi alias (B4), buang nama kosong, dan gabungkan duplikat.
import { z } from "zod";
import type { BahanDikenali, JawabanKenali, PermintaanKenali } from "../kontrak";
import { panggilAI, type PemanggilModel } from "./ai";
import { INSTRUKSI_KENALI_BAHAN } from "./instruksi";
import { bersihkanTeks, normalisasiNama, type AturanBahan } from "./normalisasi";

const MAKS_BAHAN_DIKENALI = 40;
const MAKS_HURUF_NAMA_BAHAN = 40;

// Skema untuk AI memakai teks biasa (PRD B3.3) supaya teks kemasan kotor tetap bisa dibersihkan oleh bersihkanTeks.
export const SkemaKenaliAI = z.object({
  bahan: z.array(
    z.object({
      nama: z.string(),
      yakin: z.boolean(),
      tampak_hampir_busuk: z.boolean(),
    }),
  ),
});

export type BahanMentahAI = z.infer<typeof SkemaKenaliAI>["bahan"][number];

// Membersihkan, menormalisasi, membuang yang kosong, dan menggabungkan bahan yang sama.
export function rapikanDaftarBahan(
  daftarMentah: readonly BahanMentahAI[],
  alias: AturanBahan["alias"],
): BahanDikenali[] {
  const hasil = new Map<string, BahanDikenali>();

  for (const item of daftarMentah) {
    // Bersihkan dulu supaya tanda baca menempel (mis. "Telor!") tidak menghalangi penggantian alias kata utuh.
    const bersihAwal = bersihkanTeks(item.nama, 80);
    if (!bersihAwal) continue;

    // Normalisasi ke huruf kecil + alias, lalu potong ke batas 40 huruf NamaBahan.
    const nama = bersihkanTeks(normalisasiNama(bersihAwal, alias), MAKS_HURUF_NAMA_BAHAN);
    if (!nama) continue;

    const sudahAda = hasil.get(nama);
    if (sudahAda) {
      // Kalau salah satu salinan ragu, gabungannya ragu; kalau salah satu tampak hampir busuk, gabungannya true.
      sudahAda.yakin = sudahAda.yakin && item.yakin;
      sudahAda.tampak_hampir_busuk = sudahAda.tampak_hampir_busuk || item.tampak_hampir_busuk;
    } else if (hasil.size < MAKS_BAHAN_DIKENALI) {
      hasil.set(nama, {
        nama,
        yakin: item.yakin,
        tampak_hampir_busuk: item.tampak_hampir_busuk,
      });
    }
  }

  return [...hasil.values()];
}

export type OpsiKenaliBahan = {
  foto: PermintaanKenali["foto"];
  alias: AturanBahan["alias"];
  modelUtama: string;
  modelCadangan?: string;
  panggilModel: PemanggilModel;
  batasWaktuMs?: number;
};

// Fungsi murni pengenalan bahan untuk dipakai route /api/kenali-bahan dan skrip/uji-foto.ts.
export async function kenaliBahan(opsi: OpsiKenaliBahan): Promise<JawabanKenali> {
  const hasilAI = await panggilAI({
    modelUtama: opsi.modelUtama,
    modelCadangan: opsi.modelCadangan,
    instruksi: INSTRUKSI_KENALI_BAHAN,
    isi: opsi.foto,
    skema: SkemaKenaliAI,
    panggilModel: opsi.panggilModel,
    batasWaktuMs: opsi.batasWaktuMs,
  });

  const bahan = rapikanDaftarBahan(hasilAI.data.bahan, opsi.alias);
  return {
    bahan,
    model_dipakai: hasilAI.model_dipakai,
  };
}
