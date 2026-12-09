import { z } from "zod";

// Daftar tetap [usulan], lihat A9
export const ALAT = ["rice_cooker", "kompor", "teflon", "panci", "air_fryer", "microwave"] as const;
// Nilai "lainnya" hanya untuk alat di resep, bukan di profil (PRD A8).
export const ALAT_RESEP = [...ALAT, "lainnya"] as const;
export const PANTANGAN = ["telur", "ikan", "seafood", "kacang_tanah", "kacang_lain",
  "kedelai", "susu", "gandum", "babi", "alkohol"] as const;
export const JENIS_MASAKAN = ["tumis", "goreng", "rebus", "kukus", "panggang",
  "sup", "nasi", "mi", "lainnya"] as const;

export const SELERA = ["indonesia", "jepang", "korea", "chinese", "italia", "barat"] as const;
export const KONDISI_BAHAN = ["segar", "kurang_segar", "busuk"] as const;

export const Alat = z.enum(ALAT);
export const AlatResep = z.enum(ALAT_RESEP);
export const Pantangan = z.enum(PANTANGAN);
export const JenisMasakan = z.enum(JENIS_MASAKAN);
export const Selera = z.enum(SELERA);
export const KondisiBahan = z.enum(KONDISI_BAHAN);

// Teks yang diketik pengguna: huruf, angka, spasi, dan tanda ' ( ) , . / - saja (B8)
export const POLA_TEKS_AMAN = /^[\p{L}\p{N} '(),.\/-]+$/u;
export const NamaBahan = z.string().trim().min(1).max(40).regex(POLA_TEKS_AMAN);

// Profil di tabel profil (A10); dibaca API dan divalidasi dengan skema ini.
// alat_lain dan pantangan_lain default [] agar profil lama tetap terbaca.
export const Profil = z
  .object({
    alat: z.array(Alat),
    alat_lain: z.array(NamaBahan).max(3).default([]),
    pantangan: z.array(Pantangan),
    pantangan_lain: z.array(NamaBahan).max(3).default([]),
    bahan_dasar: z.array(NamaBahan).max(12),
  })
  .refine((p) => p.alat.length + p.alat_lain.length >= 1, {
    message: "Pilih minimal satu alat masak.",
    path: ["alat"],
  });

// GET /api/status → { ok: true, versi: string }

// POST /api/kenali-bahan
export const PermintaanKenali = z.object({
  foto: z.array(z.object({
    data_base64: z.string().min(1),           // JPEG yang sudah diperkecil (C3.4)
    mime: z.enum(["image/jpeg", "image/png"]),
  })).min(1).max(5),
});
export const BahanDikenali = z.object({
  nama: NamaBahan,                            // bahasa Indonesia, huruf kecil, contoh "bayam"
  yakin: z.boolean(),                         // false → tampil "Benar?" di Layar 2
  kondisi: KondisiBahan,                      // "segar" | "kurang_segar" | "busuk"
});
export const JawabanKenali = z.object({
  bahan: z.array(BahanDikenali).max(40),
  model_dipakai: z.string(),
});

// POST /api/racik-resep
export const BahanFinal = z.object({
  nama: NamaBahan,
  hampir_busuk: z.boolean(),
});
export const PermintaanRacik = z.object({
  bahan: z.array(BahanFinal).min(1).max(40),
  bahan_dasar: z.array(NamaBahan).max(12),    // yang tercentang di Layar 2
  selera: Selera.optional(),                  // pilihan masakan di Layar 2; kosong = bebas
});

// Dibuat API dari tabel riwayat (30 terbaru), untuk rotasi dan preferensi; tidak dikirim halaman
export const RiwayatRingkas = z.object({
  nama_menu: z.string(),                      // sudah dibersihkan (B8)
  bahan_utama: z.string(),
  jenis_masakan: JenisMasakan,
  rating: z.number().int().min(1).max(5).nullable(),
  tanggal: z.string(),                        // ISO 8601
});

export const BahanResep = z.object({
  nama: z.string(),                           // untuk sumber "ada" dan "dasar": persis nama dari daftar
  takaran: z.string(),                        // contoh "2 butir", "1 sdm"
  sumber: z.enum(["ada", "dasar", "pengganti"]),
  menggantikan: z.string().nullable(),        // wajib diisi kalau sumber = "pengganti"
});
// Bentuk satu resep yang diminta dari AI penulis resep
export const ResepAI = z.object({
  nama_menu: z.string().min(1).max(80),       // batas sama dengan tabel riwayat (A10)
  waktu_menit: z.number().int().min(1).max(120),
  porsi: z.number().int(),                    // harus 1
  alat: z.array(AlatResep),                   // di skema untuk AI dibatasi ke alat di profil (+ "lainnya" bila alat_lain terisi)
  bahan: z.array(BahanResep).min(1),
  langkah: z.array(z.string()).min(1).max(10),
  bahan_utama: z.string().min(1).max(40),     // contoh "telur", "ayam", "bayam"; batas sama dengan tabel riwayat
  jenis_masakan: JenisMasakan,
});
// Bentuk resep yang dikirim API ke halaman
export const ResepTampil = ResepAI.extend({
  skor: z.number(),
  mirip_minggu_ini: z.boolean(),
  hampir_busuk_terpakai: z.array(z.string()),
  pengganti: z.array(z.object({ nama: z.string(), menggantikan: z.string() })),
  alat_lain_dipakai: z.array(z.string()).default([]),
  pantangan_dicek: z.array(Pantangan),
  pantangan_lain_dicek: z.array(z.string()).default([]),
});
export const JawabanRacik = z.object({
  resep: z.array(ResepTampil).max(3),         // sudah urut; bisa kurang dari 3
  ditolak: z.array(z.object({ alasan: z.string(), jumlah: z.number().int() })),
  percobaan: z.number().int().min(1).max(3),
  model_dipakai: z.string(),
});

// Bentuk galat untuk semua endpoint
export const Galat = z.object({
  galat: z.object({
    kode: z.enum(["INPUT_TIDAK_VALID", "BELUM_MASUK", "FOTO_TERLALU_BESAR",
      "KUOTA_HABIS", "AI_GAGAL", "GALAT_SERVER"]),
    pesan: z.string(),                        // bahasa Indonesia, aman ditampilkan ke pengguna
  }),
});

export type Alat = z.infer<typeof Alat>;
export type AlatResep = z.infer<typeof AlatResep>;
export type Pantangan = z.infer<typeof Pantangan>;
export type JenisMasakan = z.infer<typeof JenisMasakan>;
export type Selera = z.infer<typeof Selera>;
export type KondisiBahan = z.infer<typeof KondisiBahan>;
export type NamaBahan = z.infer<typeof NamaBahan>;
export type Profil = z.infer<typeof Profil>;
export type ProfilMasukan = z.input<typeof Profil>;
export type PermintaanKenali = z.infer<typeof PermintaanKenali>;
export type BahanDikenali = z.infer<typeof BahanDikenali>;
export type JawabanKenali = z.infer<typeof JawabanKenali>;
export type BahanFinal = z.infer<typeof BahanFinal>;
export type PermintaanRacik = z.infer<typeof PermintaanRacik>;
export type RiwayatRingkas = z.infer<typeof RiwayatRingkas>;
export type BahanResep = z.infer<typeof BahanResep>;
export type ResepAI = z.infer<typeof ResepAI>;
export type ResepTampil = z.infer<typeof ResepTampil>;
export type JawabanRacik = z.infer<typeof JawabanRacik>;
export type Galat = z.infer<typeof Galat>;
