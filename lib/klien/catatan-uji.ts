// Penulisan catatan uji per sesi ke tabel sesi_racik di Supabase (PRD A10, C5).
// Hanya mencatat jumlah dan waktu (tanpa foto, nama bahan, atau teks bebas).
// Kegagalan menulis tidak pernah melempar galat atau menghambat alur pengguna.
import type { JawabanRacik } from "../kontrak";
import { buatKlienBrowser } from "../supabase/browser";

export type DataSesiRacik = {
  id: string;
  mulai_pada?: string;
  jalur?: "foto" | "ketik";
  jumlah_foto?: number;
  bahan_dikenali?: number;
  bahan_dihapus?: number;
  bahan_ditambah?: number;
  tanda_busuk_diubah?: number;
  daftar_tampil_pada?: string;
  cari_menu_pada?: string;
  resep_tampil_pada?: string;
  resep_tampil?: number;
  ditolak?: JawabanRacik["ditolak"];
  percobaan?: number;
  ms_kenali?: number;
  ms_racik?: number;
  model_dipakai?: string;
  dipilih_pada?: string;
  selesai_masak_pada?: string;
};

// Subset kecil klien Supabase agar mudah dites dengan klien palsu tanpa internet.
export type KlienCatatanUji = {
  from: (tabel: string) => {
    upsert: (
      nilai: Record<string, unknown>,
      opsi?: { onConflict?: string },
    ) => PromiseLike<{ error: unknown }>;
  };
};

const KOLOM_SAH: ReadonlyArray<keyof DataSesiRacik> = [
  "id",
  "mulai_pada",
  "jalur",
  "jumlah_foto",
  "bahan_dikenali",
  "bahan_dihapus",
  "bahan_ditambah",
  "tanda_busuk_diubah",
  "daftar_tampil_pada",
  "cari_menu_pada",
  "resep_tampil_pada",
  "resep_tampil",
  "ditolak",
  "percobaan",
  "ms_kenali",
  "ms_racik",
  "model_dipakai",
  "dipilih_pada",
  "selesai_masak_pada",
];

// Menyaring payload ke kolom resmi sesi_racik supaya foto atau nama bahan tidak pernah ikut terkirim.
function saringKolomSesi(data: DataSesiRacik): Record<string, unknown> {
  const hasil: Record<string, unknown> = {};
  for (const kolom of KOLOM_SAH) {
    const nilai = data[kolom];
    if (nilai !== undefined) {
      hasil[kolom] = nilai;
    }
  }
  return hasil;
}

// Upsert satu baris sesi_racik sedikit demi sedikit di setiap langkah (C5).
// Selalu aman dipanggil: mengembalikan false jika gagal dan tidak pernah melempar galat.
export async function simpanCatatanSesi(
  data: DataSesiRacik,
  klien?: KlienCatatanUji,
): Promise<boolean> {
  if (!data.id?.trim()) return false;

  try {
    const supabase = klien ?? (buatKlienBrowser() as unknown as KlienCatatanUji);
    const payload = saringKolomSesi(data);
    const { error } = await supabase.from("sesi_racik").upsert(payload, { onConflict: "id" });
    return !error;
  } catch {
    return false;
  }
}

export function catatMulaiSesi(id: string, klien?: KlienCatatanUji, waktu = new Date().toISOString()) {
  return simpanCatatanSesi({ id, mulai_pada: waktu }, klien);
}

export function catatJalurFoto(id: string, jumlahFoto: number, klien?: KlienCatatanUji) {
  return simpanCatatanSesi({ id, jalur: "foto", jumlah_foto: jumlahFoto }, klien);
}

export function catatJalurKetik(id: string, klien?: KlienCatatanUji, waktu = new Date().toISOString()) {
  return simpanCatatanSesi({ id, jalur: "ketik", jumlah_foto: 0, daftar_tampil_pada: waktu }, klien);
}

export function catatDaftarTampil(
  id: string,
  info: { bahanDikenali: number; msKenali: number },
  klien?: KlienCatatanUji,
  waktu = new Date().toISOString(),
) {
  return simpanCatatanSesi(
    {
      id,
      bahan_dikenali: info.bahanDikenali,
      ms_kenali: Math.max(0, Math.round(info.msKenali)),
      daftar_tampil_pada: waktu,
    },
    klien,
  );
}

export function catatCariMenu(
  id: string,
  info: { bahanDihapus: number; bahanDitambah: number; tandaBusukDiubah: number },
  klien?: KlienCatatanUji,
  waktu = new Date().toISOString(),
) {
  return simpanCatatanSesi(
    {
      id,
      bahan_dihapus: info.bahanDihapus,
      bahan_ditambah: info.bahanDitambah,
      tanda_busuk_diubah: info.tandaBusukDiubah,
      cari_menu_pada: waktu,
    },
    klien,
  );
}

// "bahan tidak tersedia: kecap inggris" menjadi "bahan tidak tersedia", karena nama bahan tidak boleh dicatat (C5).
// Nama alat tetap dicatat.
function tanpaNamaBahan(ditolak: JawabanRacik["ditolak"]): JawabanRacik["ditolak"] {
  return ditolak.map(({ alasan, jumlah }) => ({
    alasan: alasan.startsWith("alat:") ? alasan : alasan.split(":")[0],
    jumlah,
  }));
}

export function catatResepTampil(
  id: string,
  info: { jawaban: JawabanRacik; msRacik: number },
  klien?: KlienCatatanUji,
  waktu = new Date().toISOString(),
) {
  return simpanCatatanSesi(
    {
      id,
      resep_tampil_pada: waktu,
      resep_tampil: info.jawaban.resep.length,
      ditolak: tanpaNamaBahan(info.jawaban.ditolak),
      percobaan: info.jawaban.percobaan,
      ms_racik: Math.max(0, Math.round(info.msRacik)),
      model_dipakai: info.jawaban.model_dipakai,
    },
    klien,
  );
}

export function catatResepDipilih(id: string, klien?: KlienCatatanUji, waktu = new Date().toISOString()) {
  return simpanCatatanSesi({ id, dipilih_pada: waktu }, klien);
}

export function catatSelesaiMasak(id: string, klien?: KlienCatatanUji, waktu = new Date().toISOString()) {
  return simpanCatatanSesi({ id, selesai_masak_pada: waktu }, klien);
}
