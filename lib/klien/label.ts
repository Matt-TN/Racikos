// Label tetap (PRD A9) dan fungsi pembantu murni untuk layar kerja (C3.3 sampai C3.10).
// Dipisah dari markup supaya tampilan bisa diganti saat DESIGN.md jadi tanpa mengubah aturan.
import {
  ALAT,
  NamaBahan,
  PANTANGAN,
  type Alat,
  type AlatResep,
  type JawabanRacik,
  type Pantangan,
  type ResepTampil,
  type Selera,
} from "../kontrak";
import { butuhCekKondisi, type ItemBahanCek } from "./sesi-racik";

export const MAKS_BAHAN_CEK = 40;
export const MAKS_ISIAN_LAINNYA = 3;

export const LABEL_ALAT: Record<Alat, string> = {
  rice_cooker: "Rice cooker",
  kompor: "Kompor (listrik, gas, atau portable)",
  teflon: "Teflon atau wajan",
  panci: "Panci",
  air_fryer: "Air fryer",
  microwave: "Microwave",
};

export const LABEL_ALAT_PENDEK: Record<Alat, string> = {
  rice_cooker: "Rice cooker",
  kompor: "Kompor",
  teflon: "Teflon",
  panci: "Panci",
  air_fryer: "Air fryer",
  microwave: "Microwave",
};

export const LABEL_PANTANGAN: Record<Pantangan, string> = {
  telur: "Telur",
  ikan: "Ikan",
  seafood: "Seafood (udang, kepiting, kerang, cumi)",
  kacang_tanah: "Kacang tanah",
  kacang_lain: "Kacang lain (mete, almond, kenari)",
  kedelai: "Kedelai",
  susu: "Susu",
  gandum: "Gandum (gluten)",
  babi: "Babi",
  alkohol: "Alkohol masak",
};

export const LABEL_PANTANGAN_PENDEK: Record<Pantangan, string> = {
  telur: "Telur",
  ikan: "Ikan",
  seafood: "Seafood",
  kacang_tanah: "Kacang tanah",
  kacang_lain: "Kacang lain",
  kedelai: "Kedelai",
  susu: "Susu",
  gandum: "Gandum",
  babi: "Babi",
  alkohol: "Alkohol masak",
};

export const DAFTAR_ALAT: ReadonlyArray<{ kode: Alat; label: string }> = ALAT.map((kode) => ({
  kode,
  label: LABEL_ALAT[kode],
}));

export const DAFTAR_PANTANGAN: ReadonlyArray<{ kode: Pantangan; label: string }> = PANTANGAN.map(
  (kode) => ({
    kode,
    label: LABEL_PANTANGAN[kode],
  }),
);

export const LABEL_SELERA: Record<Selera, string> = {
  indonesia: "Indonesia",
  jepang: "Jepang",
  korea: "Korea",
  chinese: "Chinese",
  italia: "Italia",
  barat: "Barat",
};

export const LABEL_RATING: ReadonlyArray<{ nilai: number; teks: string }> = [
  { nilai: 1, teks: "1 (Kurang cocok)" },
  { nilai: 2, teks: "2 (Biasa saja)" },
  { nilai: 3, teks: "3 (Lumayan)" },
  { nilai: 4, teks: "4 (Enak)" },
  { nilai: 5, teks: "5 (Enak sekali)" },
];

export function rapikanNamaBahan(teks: string): string {
  return teks.trim().toLowerCase().replace(/\s+/g, " ");
}

export function kapitalAwal(teks: string): string {
  const bersih = teks.trim();
  if (!bersih) return "";
  return bersih.charAt(0).toUpperCase() + bersih.slice(1);
}

// Menyembunyikan bahan dasar yang sudah muncul di daftar utama supaya tidak ganda (C3.5).
export function saringBahanDasarTampil(
  daftarBahanDasar: readonly string[],
  bahanCek: ReadonlyArray<Pick<ItemBahanCek, "nama">>,
): string[] {
  const sudahDiDaftar = new Set(bahanCek.map((item) => rapikanNamaBahan(item.nama)));
  return daftarBahanDasar.filter((nama) => !sudahDiDaftar.has(rapikanNamaBahan(nama)));
}

export type StatusCariMenu = {
  boleh: boolean;
  belumYakin: number;
  jumlahSelainDasar: number;
  alasan: string | null;
};

// Aturan aktifnya tombol "Cari menu" di Layar 2 (PRD C3.5):
// bahan "busuk" tidak ikut dipilih ke resep; semua tanda "Benar?" pada bahan aktif sudah dijawab,
// dan ada minimal satu bahan aktif selain bahan dasar (maksimal 40).
export function cekBolehCariMenu(
  bahanCek: readonly ItemBahanCek[],
  bahanDasarReferensi: readonly string[],
): StatusCariMenu {
  const bahanAktif = bahanCek.filter((item) => item.kondisi !== "busuk");
  const belumCekKondisi = bahanCek.filter(butuhCekKondisi).length;
  const belumYakin = bahanAktif.filter((item) => !item.yakin).length;
  const setDasar = new Set(bahanDasarReferensi.map(rapikanNamaBahan));
  const jumlahSelainDasar = bahanAktif.filter((item) => !setDasar.has(rapikanNamaBahan(item.nama))).length;

  if (belumCekKondisi > 0) {
    return {
      boleh: false,
      belumYakin,
      jumlahSelainDasar,
      alasan: `Pilih tindakan untuk ${belumCekKondisi} bahan yang perlu dicek kondisinya dulu.`,
    };
  }

  if (belumYakin > 0) {
    return {
      boleh: false,
      belumYakin,
      jumlahSelainDasar,
      alasan: `Cek ${belumYakin} bahan bertanda Benar? dulu.`,
    };
  }

  if (bahanAktif.length === 0) {
    return {
      boleh: false,
      belumYakin,
      jumlahSelainDasar,
      alasan:
        bahanCek.length > 0
          ? "Semua bahan ditandai busuk. Tambahkan bahan lain yang masih segar dulu."
          : "Tambahkan minimal 1 bahan dulu.",
    };
  }

  if (bahanAktif.length > MAKS_BAHAN_CEK) {
    return {
      boleh: false,
      belumYakin,
      jumlahSelainDasar,
      alasan: `Maksimal ${MAKS_BAHAN_CEK} bahan. Hapus sebagian dulu.`,
    };
  }

  if (jumlahSelainDasar === 0) {
    return {
      boleh: false,
      belumYakin,
      jumlahSelainDasar,
      alasan: "Tambahkan minimal 1 bahan selain bahan dasar dulu.",
    };
  }

  return {
    boleh: true,
    belumYakin,
    jumlahSelainDasar,
    alasan: null,
  };
}

export type HasilValidasiTambahBahan =
  | { sah: true; nama: string }
  | { sah: false; pesan: string };

// Validasi input tambah bahan di Layar 2 memakai skema NamaBahan dari kontrak (PRD B8, C3.5).
// Menolak bahan yang sudah ada di daftar tanpa membedakan huruf besar dan spasi berlebih.
export function validasiTambahBahan(
  namaMentah: string,
  jumlahSaatIni: number,
  bahanSaatIni: ReadonlyArray<Pick<ItemBahanCek, "nama"> | string> = [],
): HasilValidasiTambahBahan {
  if (!namaMentah.trim()) {
    return { sah: false, pesan: "Ketik nama bahan dulu." };
  }
  const cek = NamaBahan.safeParse(namaMentah);
  if (!cek.success) {
    return {
      sah: false,
      pesan: "Nama bahan hanya boleh huruf, angka, dan spasi, paling panjang 40 huruf.",
    };
  }
  const namaRapih = cek.data.replace(/\s+/g, " ");
  const kunciBaru = rapikanNamaBahan(namaRapih);
  const sudahAda = bahanSaatIni.some((item) => {
    const namaItem = typeof item === "string" ? item : item.nama;
    return rapikanNamaBahan(namaItem) === kunciBaru;
  });
  if (sudahAda) {
    return { sah: false, pesan: `${kapitalAwal(kunciBaru)} sudah ada di daftar.` };
  }
  if (jumlahSaatIni >= MAKS_BAHAN_CEK) {
    return { sah: false, pesan: `Daftar bahan maksimal ${MAKS_BAHAN_CEK} bahan.` };
  }
  return { sah: true, nama: namaRapih };
}

// Validasi isian "Lainnya" untuk alat masak atau pantangan di Profil (maksimal 3, skema NamaBahan).
export function validasiIsianLainnya(
  namaMentah: string,
  daftarSaatIni: readonly string[],
  jenis: "alat" | "pantangan",
): HasilValidasiTambahBahan {
  if (!namaMentah.trim()) {
    return {
      sah: false,
      pesan: jenis === "alat" ? "Ketik nama alat dulu." : "Ketik pantangan dulu.",
    };
  }
  const cek = NamaBahan.safeParse(namaMentah);
  if (!cek.success) {
    return {
      sah: false,
      pesan: "Hanya boleh huruf, angka, dan spasi, paling panjang 40 huruf.",
    };
  }
  const namaRapih = cek.data.replace(/\s+/g, " ");
  const kunciBaru = rapikanNamaBahan(namaRapih);
  if (daftarSaatIni.some((item) => rapikanNamaBahan(item) === kunciBaru)) {
    return { sah: false, pesan: `${kapitalAwal(kunciBaru)} sudah ada di daftar.` };
  }
  if (daftarSaatIni.length >= MAKS_ISIAN_LAINNYA) {
    return { sah: false, pesan: `Maksimal ${MAKS_ISIAN_LAINNYA} isian lainnya.` };
  }
  return { sah: true, nama: namaRapih };
}

export function ringkasanAlatResep(
  daftarAlat: readonly AlatResep[],
  alatLainDipakai: readonly string[] = [],
): string {
  const hasil: string[] = [];
  for (const kode of daftarAlat) {
    if (kode === "lainnya") {
      if (alatLainDipakai.length > 0) {
        hasil.push(...alatLainDipakai.map(kapitalAwal));
      } else {
        hasil.push("Lainnya");
      }
    } else {
      hasil.push(LABEL_ALAT_PENDEK[kode]);
    }
  }
  const unik = Array.from(new Set(hasil));
  if (unik.length === 0) return "Tanpa alat khusus";
  return unik.join(", ");
}

// Status bahan di kartu Layar 3 (PRD C3.7).
export function ringkasanStatusBahan(resep: Pick<ResepTampil, "pengganti">): string {
  if (resep.pengganti.length === 0) return "Semua bahan ada";
  const kurang = resep.pengganti.map((p) => p.menggantikan).join(", ");
  return `Kurang ${kurang}, pakai pengganti`;
}

// Label bahan kurang segar terpakai di Layar 3 dan 4 (PRD C3.7).
export function teksHampirBusuk(resep: Pick<ResepTampil, "hampir_busuk_terpakai">): string | null {
  if (resep.hampir_busuk_terpakai.length === 0) return null;
  return `Pakai ${resep.hampir_busuk_terpakai.join(", ")} yang kurang segar`;
}

// Hasil cek pantangan di Layar 4 (PRD C3.8).
// Pantangan lainnya ditampilkan bersama peringatan bahwa pengecekannya memakai AI, bukan jaminan pasti aman.
export function teksHasilCekPantangan(
  pantanganDicek: readonly Pantangan[],
  pantanganLainDicek: readonly string[] = [],
): string {
  const adaBawaan = pantanganDicek.length > 0;
  const adaLain = pantanganLainDicek.length > 0;
  if (!adaBawaan && !adaLain) return "Profil tanpa pantangan";

  const bagian: string[] = [];
  if (adaBawaan) {
    const label = pantanganDicek.map((kode) => LABEL_PANTANGAN_PENDEK[kode]).join(", ");
    bagian.push(`Lolos cek pantangan: ${label}`);
  }
  if (adaLain) {
    const labelLain = pantanganLainDicek.map(kapitalAwal).join(", ");
    bagian.push(`Pantangan lainnya (dicek AI, tetap baca bahannya): ${labelLain}`);
  }
  return bagian.join(". ");
}

// Mengubah catatan penolakan pemeriksa (B4) menjadi kalimat singkat di Layar 3 (PRD C3.7).
export function teksDitolak(ditolak: JawabanRacik["ditolak"]): string[] {
  return ditolak.map(({ alasan, jumlah }) => {
    const bersih = alasan.trim();
    if (bersih.toLowerCase().startsWith("alat:")) {
      const namaAlat = bersih.slice(5).trim().toLowerCase();
      return `${jumlah} resep tidak ditampilkan karena memakai ${namaAlat}`;
    }
    return `${jumlah} resep tidak ditampilkan karena ${bersih}`;
  });
}

export function formatTanggalRiwayat(iso: string): string {
  const tanggal = new Date(iso);
  if (Number.isNaN(tanggal.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(tanggal);
}
