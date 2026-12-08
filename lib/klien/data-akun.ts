// Baca dan simpan profil serta riwayat masak di Supabase dari browser (PRD A10, C3.3, C3.8, C3.9).
// Semua permintaan memakai klien browser dengan sesi pengguna, jadi RLS tetap berlaku.
import { z } from "zod";
import { JenisMasakan, Profil, type ProfilMasukan } from "../kontrak";
import { buatKlienBrowser } from "../supabase/browser";

// Daftar bahan dasar bawaan yang tercentang di profil awal (PRD A9).
export const BAHAN_DASAR_BAWAAN = [
  "garam",
  "gula",
  "minyak goreng",
  "kecap manis",
  "bawang merah",
  "bawang putih",
] as const;

export const SkemaMasukanRiwayat = z.object({
  id: z.string().uuid(),
  sesi_id: z.string().uuid().nullable().optional(),
  nama_menu: z.string().trim().min(1).max(80),
  bahan_utama: z.string().trim().min(1).max(40),
  jenis_masakan: JenisMasakan,
  hampir_busuk_terpakai: z.array(z.string()),
  rating: z.number().int().min(1).max(5).nullable(),
});

export type MasukanRiwayat = z.infer<typeof SkemaMasukanRiwayat>;

export const SkemaBarisRiwayat = z.object({
  id: z.string(),
  sesi_id: z.string().nullable(),
  dimasak_pada: z.string(),
  nama_menu: z.string(),
  bahan_utama: z.string(),
  jenis_masakan: JenisMasakan,
  hampir_busuk_terpakai: z.array(z.string()),
  rating: z.number().int().min(1).max(5).nullable(),
});

export type BarisRiwayat = z.infer<typeof SkemaBarisRiwayat>;

export type HasilTambahRiwayat = {
  status: "tersimpan" | "sudah_tersimpan";
};

type GalatSupabase = { code?: string; message?: string; status?: number } | null;

// Subset kecil klien Supabase supaya bisa diganti klien palsu di tes offline.
export type KlienDataAkun = {
  from: (tabel: string) => {
    select: (kolom: string) => {
      maybeSingle: () => PromiseLike<{ data: unknown; error: GalatSupabase }>;
      order: (
        kolom: string,
        opsi?: { ascending?: boolean },
      ) => {
        limit: (jumlah: number) => PromiseLike<{ data: unknown[] | null; error: GalatSupabase }>;
      };
    };
    upsert: (
      nilai: Record<string, unknown>,
      opsi?: { onConflict?: string },
    ) => PromiseLike<{ error: GalatSupabase }>;
    insert: (nilai: Record<string, unknown>) => PromiseLike<{ error: GalatSupabase }>;
  };
};

function ambilKlien(klien?: KlienDataAkun): KlienDataAkun {
  return klien ?? (buatKlienBrowser() as unknown as KlienDataAkun);
}

// Membaca profil pengguna yang sedang masuk. Mengembalikan null kalau profil belum diisi.
export async function bacaProfil(klien?: KlienDataAkun): Promise<Profil | null> {
  const supabase = ambilKlien(klien);
  const { data, error } = await supabase
    .from("profil")
    .select("alat, alat_lain, pantangan, pantangan_lain, bahan_dasar")
    .maybeSingle();

  if (error) {
    throw new Error("Gagal membaca profil. Cek koneksimu lalu coba lagi.");
  }
  if (!data) return null;

  const valid = Profil.safeParse(data);
  return valid.success ? valid.data : null;
}

// Menyimpan atau memperbarui profil pengguna (satu baris per user_id lewat default auth.uid()).
export async function simpanProfil(profil: ProfilMasukan, klien?: KlienDataAkun): Promise<Profil> {
  const valid = Profil.safeParse(profil);
  if (!valid.success) {
    throw new Error("Data profil belum lengkap. Pilih minimal satu alat masak.");
  }

  const supabase = ambilKlien(klien);
  const { error } = await supabase.from("profil").upsert(
    {
      alat: valid.data.alat,
      alat_lain: valid.data.alat_lain,
      pantangan: valid.data.pantangan,
      pantangan_lain: valid.data.pantangan_lain,
      bahan_dasar: valid.data.bahan_dasar,
      diubah_pada: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) {
    throw new Error("Gagal menyimpan profil. Cek koneksimu lalu coba lagi.");
  }
  return valid.data;
}

// Membaca riwayat masak pengguna, terbaru di atas (PRD C3.9).
export async function bacaRiwayat(klien?: KlienDataAkun, batas = 50): Promise<BarisRiwayat[]> {
  const supabase = ambilKlien(klien);
  const { data, error } = await supabase
    .from("riwayat")
    .select("id, sesi_id, dimasak_pada, nama_menu, bahan_utama, jenis_masakan, hampir_busuk_terpakai, rating")
    .order("dimasak_pada", { ascending: false })
    .limit(batas);

  if (error) {
    throw new Error("Gagal membaca riwayat masak. Cek koneksimu lalu coba lagi.");
  }

  const daftar: BarisRiwayat[] = [];
  for (const baris of data ?? []) {
    const valid = SkemaBarisRiwayat.safeParse(baris);
    if (valid.success) daftar.push(valid.data);
  }
  return daftar;
}

// Menambah satu baris riwayat masak (PRD C3.8).
// Kalau id sudah ada di database (kode Postgres 23505), dianggap sudah tersimpan agar ketukan ganda aman.
export async function tambahRiwayat(
  masukan: MasukanRiwayat,
  klien?: KlienDataAkun,
): Promise<HasilTambahRiwayat> {
  const valid = SkemaMasukanRiwayat.safeParse(masukan);
  if (!valid.success) {
    throw new Error("Data riwayat masak tidak valid.");
  }

  const supabase = ambilKlien(klien);
  const { error } = await supabase.from("riwayat").insert({
    id: valid.data.id,
    sesi_id: valid.data.sesi_id ?? null,
    nama_menu: valid.data.nama_menu,
    bahan_utama: valid.data.bahan_utama,
    jenis_masakan: valid.data.jenis_masakan,
    hampir_busuk_terpakai: valid.data.hampir_busuk_terpakai,
    rating: valid.data.rating,
  });

  if (error) {
    if (error.code === "23505") {
      return { status: "sudah_tersimpan" };
    }
    throw new Error("Gagal menyimpan riwayat masak. Coba lagi sebentar lagi.");
  }

  return { status: "tersimpan" };
}

export type KlienHapusData = {
  auth: {
    getUser: () => PromiseLike<{ data: { user: { id: string } | null }; error: GalatSupabase }>;
  };
  from: (tabel: string) => {
    delete: () => {
      eq: (kolom: string, nilai: string) => PromiseLike<{ error: GalatSupabase }>;
    };
  };
};

// Menghapus semua baris milik pengguna di riwayat, sesi_racik, dan profil (PRD C3.10).
// Akun autentikasi sendiri tetap ada dan hanya dihapus tim atas permintaan (PRD A5).
export async function hapusDataSaya(klien?: KlienHapusData): Promise<void> {
  const supabase = klien ?? (buatKlienBrowser() as unknown as KlienHapusData);
  const { data, error: galatUser } = await supabase.auth.getUser();
  if (galatUser || !data.user) {
    throw new Error("Sesi masukmu sudah habis. Masuk lagi untuk menghapus data.");
  }

  const userId = data.user.id;
  for (const tabel of ["riwayat", "sesi_racik", "profil"] as const) {
    const { error } = await supabase.from(tabel).delete().eq("user_id", userId);
    if (error) {
      throw new Error("Gagal menghapus data. Cek koneksimu lalu coba lagi.");
    }
  }
}
