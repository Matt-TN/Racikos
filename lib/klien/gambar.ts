// Pengolahan foto di browser (PRD C3.4, C4): perkecil ke sisi terpanjang 1280 px,
// ubah ke JPEG kualitas 0,7 dan base64, jaga total di bawah 4 MB, lepas memori, dan laporkan foto tak terbaca.
import type { PermintaanKenali } from "../kontrak";

export const MAKS_FOTO = 5;
export const SISI_TERPANJANG_PX = 1280;
export const KUALITAS_JPEG = 0.7;
export const BATAS_TOTAL_BASE64_BYTE = 4 * 1024 * 1024;
export const PESAN_FOTO_TIDAK_TERBACA = "Foto ini tidak bisa dibaca. Coba ambil foto dengan kamera.";

// Langkah cadangan kalau 5 foto di kualitas 0,7 masih melewati 4 MB.
const LANGKAH_KOMPRESI: ReadonlyArray<{ sisi: number; kualitas: number }> = [
  { sisi: SISI_TERPANJANG_PX, kualitas: KUALITAS_JPEG },
  { sisi: SISI_TERPANJANG_PX, kualitas: 0.55 },
  { sisi: 960, kualitas: 0.5 },
  { sisi: 800, kualitas: 0.4 },
];

export type FotoSiap = PermintaanKenali["foto"][number];

export type FotoGagal = {
  nama: string;
  pesan: string;
};

export type HasilSiapkanFoto = {
  foto: FotoSiap[];
  gagal: FotoGagal[];
  totalByte: number;
  melebihiBatas: boolean;
  pesanBatas?: string;
};

export type KonverterFoto = (
  berkas: Blob,
  opsi: { sisiTerpanjang: number; kualitas: number },
) => Promise<string>;

export function hitungUkuranBaru(
  lebar: number,
  tinggi: number,
  sisiTerpanjang = SISI_TERPANJANG_PX,
): { lebar: number; tinggi: number } {
  if (lebar <= 0 || tinggi <= 0) {
    throw new Error("Ukuran foto tidak valid.");
  }
  const maks = Math.max(lebar, tinggi);
  if (maks <= sisiTerpanjang) {
    return { lebar: Math.round(lebar), tinggi: Math.round(tinggi) };
  }
  const skala = sisiTerpanjang / maks;
  return {
    lebar: Math.max(1, Math.round(lebar * skala)),
    tinggi: Math.max(1, Math.round(tinggi * skala)),
  };
}

export function ekstrakBase64DataUrl(dataUrl: string): string {
  const indeks = dataUrl.indexOf("base64,");
  if (indeks === -1) {
    throw new Error("Hasil konversi foto bukan data URL base64.");
  }
  return dataUrl.slice(indeks + "base64,".length);
}

export function hitungTotalBase64Byte(daftarFoto: readonly FotoSiap[]): number {
  return daftarFoto.reduce((total, item) => total + item.data_base64.length, 0);
}

// Melepas semua URL pratinjau foto dari memori browser setelah daftar bahan tampil (PRD C3.4).
export function lepasPratinjauFoto(
  daftarUrl: readonly string[],
  revoke: (url: string) => void = (url) => {
    if (typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(url);
    }
  },
): void {
  for (const url of daftarUrl) {
    if (url) {
      try {
        revoke(url);
      } catch {
        // Mengabaikan URL yang sudah dilepas sebelumnya.
      }
    }
  }
}

function muatGambarLewatElemen(berkas: Blob): Promise<{ gambar: HTMLImageElement; lepas: () => void }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(berkas);
    const img = new Image();
    img.onload = () => resolve({ gambar: img, lepas: () => URL.revokeObjectURL(url) });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(PESAN_FOTO_TIDAK_TERBACA));
    };
    img.src = url;
  });
}

// Menggambar ulang satu foto ke canvas di browser agar orientasi EXIF benar, ukurannya kecil, dan memori dilepas.
export async function perkecilFotoKeBase64(
  berkas: Blob,
  opsi: { sisiTerpanjang: number; kualitas: number } = {
    sisiTerpanjang: SISI_TERPANJANG_PX,
    kualitas: KUALITAS_JPEG,
  },
): Promise<string> {
  if (typeof document === "undefined") {
    throw new Error("Konversi canvas hanya bisa berjalan di browser.");
  }

  let bitmap: ImageBitmap | null = null;
  let lepasElemen: (() => void) | null = null;
  const canvas = document.createElement("canvas");

  try {
    let sumber: CanvasImageSource;
    let lebarAsli: number;
    let tinggiAsli: number;

    if (typeof createImageBitmap === "function") {
      try {
        bitmap = await createImageBitmap(berkas, { imageOrientation: "from-image" });
        sumber = bitmap;
        lebarAsli = bitmap.width;
        tinggiAsli = bitmap.height;
      } catch {
        const hasil = await muatGambarLewatElemen(berkas);
        sumber = hasil.gambar;
        lepasElemen = hasil.lepas;
        lebarAsli = hasil.gambar.naturalWidth;
        tinggiAsli = hasil.gambar.naturalHeight;
      }
    } else {
      const hasil = await muatGambarLewatElemen(berkas);
      sumber = hasil.gambar;
      lepasElemen = hasil.lepas;
      lebarAsli = hasil.gambar.naturalWidth;
      tinggiAsli = hasil.gambar.naturalHeight;
    }

    const { lebar, tinggi } = hitungUkuranBaru(lebarAsli, tinggiAsli, opsi.sisiTerpanjang);
    canvas.width = lebar;
    canvas.height = tinggi;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error(PESAN_FOTO_TIDAK_TERBACA);
    }

    // Isi latar putih supaya foto PNG transparan tidak menghitam saat disimpan sebagai JPEG.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, lebar, tinggi);
    ctx.drawImage(sumber, 0, 0, lebar, tinggi);

    const dataUrl = canvas.toDataURL("image/jpeg", opsi.kualitas);
    const base64 = ekstrakBase64DataUrl(dataUrl);
    if (!base64) {
      throw new Error(PESAN_FOTO_TIDAK_TERBACA);
    }
    return base64;
  } finally {
    bitmap?.close();
    lepasElemen?.();
    // Kosongkan ukuran canvas agar Safari iPhone segera melepas memori piksel.
    canvas.width = 0;
    canvas.height = 0;
  }
}

function namaBerkas(berkas: Blob, indeks: number): string {
  const kandidat = (berkas as { name?: unknown }).name;
  return typeof kandidat === "string" && kandidat.trim() ? kandidat : `foto-${indeks + 1}`;
}

export type OpsiSiapkanFoto = {
  konverter?: KonverterFoto;
  batasTotalByte?: number;
};

// Memproses 1 sampai 5 foto menjadi JPEG base64 siap kirim ke /api/kenali-bahan.
// Foto yang gagal dibaca (misalnya HEIC di sebagian HP Android) dilaporkan di `gagal` dan foto lain tetap diproses.
export async function siapkanFotoUntukApi(
  daftarBerkas: readonly Blob[],
  opsi?: OpsiSiapkanFoto,
): Promise<HasilSiapkanFoto> {
  if (daftarBerkas.length > MAKS_FOTO) {
    throw new Error(`Maksimal ${MAKS_FOTO} foto sekali kirim.`);
  }

  const konverter = opsi?.konverter ?? perkecilFotoKeBase64;
  const batasTotalByte = opsi?.batasTotalByte ?? BATAS_TOTAL_BASE64_BYTE;

  const berkasTerbaca: { berkas: Blob; nama: string }[] = [];
  const gagal: FotoGagal[] = [];
  let foto: FotoSiap[] = [];

  for (let i = 0; i < daftarBerkas.length; i++) {
    const berkas = daftarBerkas[i];
    const nama = namaBerkas(berkas, i);
    try {
      const data_base64 = await konverter(berkas, {
        sisiTerpanjang: SISI_TERPANJANG_PX,
        kualitas: KUALITAS_JPEG,
      });
      if (!data_base64) {
        gagal.push({ nama, pesan: PESAN_FOTO_TIDAK_TERBACA });
        continue;
      }
      berkasTerbaca.push({ berkas, nama });
      foto.push({ data_base64, mime: "image/jpeg" });
    } catch {
      gagal.push({ nama, pesan: PESAN_FOTO_TIDAK_TERBACA });
    }
  }

  let totalByte = hitungTotalBase64Byte(foto);

  // Kalau total masih di atas 4 MB, turunkan kualitas/ukuran bertahap agar tetap muat dikirim.
  for (let langkah = 1; totalByte > batasTotalByte && langkah < LANGKAH_KOMPRESI.length; langkah++) {
    const { sisi, kualitas } = LANGKAH_KOMPRESI[langkah];
    const ulang: FotoSiap[] = [];
    for (const item of berkasTerbaca) {
      const data_base64 = await konverter(item.berkas, { sisiTerpanjang: sisi, kualitas });
      ulang.push({ data_base64, mime: "image/jpeg" });
    }
    foto = ulang;
    totalByte = hitungTotalBase64Byte(foto);
  }

  const melebihiBatas = totalByte > batasTotalByte;
  return {
    foto,
    gagal,
    totalByte,
    melebihiBatas,
    ...(melebihiBatas
      ? { pesanBatas: "Total ukuran foto melebihi 4 MB. Kurangi jumlah foto lalu coba lagi." }
      : {}),
  };
}
