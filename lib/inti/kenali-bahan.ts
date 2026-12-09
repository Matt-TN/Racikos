// Pengenalan bahan dari foto (PRD B3.3): satu panggilan AI untuk semua foto,
// lalu bersihkan nama (B8), normalisasi alias (B4), buang nama kosong, dan gabungkan duplikat.
import { z } from "zod";
import { KondisiBahan, type BahanDikenali, type JawabanKenali, type PermintaanKenali } from "../kontrak";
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
      kondisi: KondisiBahan,
    }),
  ),
});

export type BahanMentahAI = z.infer<typeof SkemaKenaliAI>["bahan"][number];

const TINGKAT_KONDISI: Record<KondisiBahan, number> = {
  segar: 0,
  kurang_segar: 1,
  busuk: 2,
};

function kondisiTerburuk(a: KondisiBahan, b: KondisiBahan): KondisiBahan {
  return TINGKAT_KONDISI[a] >= TINGKAT_KONDISI[b] ? a : b;
}

// Pencocokan kata utuh agar "bayam" tidak dianggap mengandung "ayam".
function adalahBahanHewani(nama: string, bahanHewani: readonly string[]): boolean {
  if (bahanHewani.length === 0) return false;
  const teks = ` ${nama.toLowerCase().replace(/[^\p{L}]+/gu, " ").trim()} `;
  return bahanHewani.some((kata) => {
    const kunci = kata.toLowerCase().replace(/[^\p{L}]+/gu, " ").trim();
    return Boolean(kunci) && teks.includes(` ${kunci} `);
  });
}

// Membersihkan, menormalisasi, membuang yang kosong, menerapkan aturan keamanan bahan hewani,
// dan menggabungkan bahan yang sama.
export function rapikanDaftarBahan(
  daftarMentah: readonly BahanMentahAI[],
  alias: AturanBahan["alias"],
  bahanHewani: readonly string[] = [],
): BahanDikenali[] {
  const hasil = new Map<string, BahanDikenali>();

  for (const item of daftarMentah) {
    // Bersihkan dulu supaya tanda baca menempel (mis. "Telor!") tidak menghalangi penggantian alias kata utuh.
    const bersihAwal = bersihkanTeks(item.nama, 80);
    if (!bersihAwal) continue;

    // Normalisasi ke huruf kecil + alias, lalu potong ke batas 40 huruf NamaBahan.
    const nama = bersihkanTeks(normalisasiNama(bersihAwal, alias), MAKS_HURUF_NAMA_BAHAN);
    if (!nama) continue;

    // Aturan pasti keamanan pangan: bahan hewani yang dinilai kurang_segar oleh AI langsung diubah ke busuk.
    const kondisi: KondisiBahan =
      item.kondisi === "kurang_segar" && adalahBahanHewani(nama, bahanHewani)
        ? "busuk"
        : item.kondisi;

    const sudahAda = hasil.get(nama);
    if (sudahAda) {
      // Kalau salah satu salinan ragu, gabungannya ragu; untuk kondisi, ambil yang paling buruk.
      sudahAda.yakin = sudahAda.yakin && item.yakin;
      sudahAda.kondisi = kondisiTerburuk(sudahAda.kondisi, kondisi);
    } else if (hasil.size < MAKS_BAHAN_DIKENALI) {
      hasil.set(nama, {
        nama,
        yakin: item.yakin,
        kondisi,
      });
    }
  }

  return [...hasil.values()];
}

export type OpsiKenaliBahan = {
  foto: PermintaanKenali["foto"];
  alias: AturanBahan["alias"];
  bahanHewani?: AturanBahan["bahan_hewani"];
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

  const bahan = rapikanDaftarBahan(hasilAI.data.bahan, opsi.alias, opsi.bahanHewani);
  return {
    bahan,
    model_dipakai: hasilAI.model_dipakai,
  };
}
