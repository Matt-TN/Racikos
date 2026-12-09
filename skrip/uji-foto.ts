// Skrip uji 20 foto bahan (PRD B10.1): membaca folder foto di luar repo, memanggil kenaliBahan langsung
// (tanpa HTTP dan tanpa login), menulis CSV, lalu menghitung metrik akurasi setelah kolom jawaban diisi kelompok.
// Dijalankan langsung oleh Node 26 tanpa paket tambahan: `npm run uji-foto -- <folder-foto> <file-csv>`
// atau untuk menghitung hasil CSV yang sudah diisi: `npm run uji-foto -- --nilai <file-csv>`.
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { PemanggilModel } from "../lib/inti/ai";
import type { AturanBahan } from "../lib/inti/normalisasi";
import type { JawabanKenali } from "../lib/kontrak";

const EKSTENSI_MIME: Record<string, "image/jpeg" | "image/png"> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

export const HEADER_CSV = [
  "nama_foto",
  "bahan_dikenali",
  "yakin",
  "kondisi",
  "model",
  "jawaban_benar",
  "kurang_segar_benar",
  "busuk_benar",
] as const;

export type BarisUjiFoto = {
  nama_foto: string;
  bahan_dikenali: string;
  yakin: string;
  kondisi: string;
  model: string;
  jawaban_benar: string;
  kurang_segar_benar: string;
  busuk_benar: string;
};

export type RingkasanNilaiUji = {
  jumlah_foto_dinilai: number;
  bahan_benar: number;
  bahan_salah: number;
  bahan_terlewat: number;
  kurang_segar_tepat: number;
  kurang_segar_total_ai: number;
  kurang_segar_total_benar: number;
  busuk_tepat: number;
  busuk_total_ai: number;
  busuk_total_benar: number;
};

// Memastikan foto uji dan file CSV tidak pernah ditaruh di dalam folder repo publik (PRD B10.1, D2).
export function pastikanDiLuarRepo(jalur: string, rootRepo: string): string {
  const absolut = path.resolve(jalur);
  const akar = path.resolve(rootRepo);
  const relatif = path.relative(akar, absolut);
  const diDalam = relatif === "" || (!relatif.startsWith("..") && !path.isAbsolute(relatif));
  if (diDalam) {
    throw new Error(`Jalur harus berada di luar repo (${akar}): ${absolut}`);
  }
  return absolut;
}

function escapeSelCsv(nilai: string): string {
  if (/[",\r\n]/.test(nilai)) {
    return `"${nilai.replaceAll('"', '""')}"`;
  }
  return nilai;
}

export function formatCsv(baris: readonly BarisUjiFoto[]): string {
  const daftar = [
    HEADER_CSV.join(","),
    ...baris.map((b) => HEADER_CSV.map((kolom) => escapeSelCsv(b[kolom])).join(",")),
  ];
  return daftar.join("\n") + "\n";
}

// Parser CSV RFC-4180 sederhana (mendukung nilai berkutip dan koma di dalam kutip).
export function parseCsv(teks: string): BarisUjiFoto[] {
  const isi = teks.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").trim();
  if (!isi) return [];

  const semuaBaris: string[][] = [];
  let baris: string[] = [];
  let sel = "";
  let dalamKutip = false;

  for (let i = 0; i < isi.length; i++) {
    const ch = isi[i];
    if (dalamKutip) {
      if (ch === '"') {
        if (isi[i + 1] === '"') {
          sel += '"';
          i++;
        } else {
          dalamKutip = false;
        }
      } else {
        sel += ch;
      }
    } else if (ch === '"') {
      dalamKutip = true;
    } else if (ch === ",") {
      baris.push(sel);
      sel = "";
    } else if (ch === "\n") {
      baris.push(sel);
      semuaBaris.push(baris);
      baris = [];
      sel = "";
    } else {
      sel += ch;
    }
  }
  baris.push(sel);
  semuaBaris.push(baris);

  const header = semuaBaris[0].map((h) => h.trim());
  // Excel berbahasa Indonesia menyimpan CSV dengan titik koma. Tanpa cek ini semua jawaban terbaca kosong.
  if (header.join() !== HEADER_CSV.join()) {
    throw new Error(`Baris pertama CSV harus ${HEADER_CSV.join()} dan dipisah koma. Isi jawabannya di Google Sheets.`);
  }

  return semuaBaris.slice(1).map((kolom) => {
    const ambil = (nama: string) => {
      const idx = header.indexOf(nama);
      return idx >= 0 ? (kolom[idx] ?? "").trim() : "";
    };
    return {
      nama_foto: ambil("nama_foto"),
      bahan_dikenali: ambil("bahan_dikenali"),
      yakin: ambil("yakin"),
      kondisi: ambil("kondisi"),
      model: ambil("model"),
      jawaban_benar: ambil("jawaban_benar"),
      kurang_segar_benar: ambil("kurang_segar_benar"),
      busuk_benar: ambil("busuk_benar"),
    };
  });
}

function pecahDaftar(teks: string): string[] {
  if (!teks.trim()) return [];
  return teks
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

// Menghitung bahan benar, salah, terlewat, serta ketepatan kondisi kurang_segar dan busuk dari CSV yang diisi kelompok.
export function hitungRingkasanUji(
  baris: readonly BarisUjiFoto[],
  normalisasi: (nama: string) => string,
): RingkasanNilaiUji {
  let jumlahFotoDinilai = 0;
  let bahanBenar = 0;
  let bahanSalah = 0;
  let bahanTerlewat = 0;
  let kurangSegarTepat = 0;
  let kurangSegarTotalAi = 0;
  let kurangSegarTotalBenar = 0;
  let busukTepat = 0;
  let busukTotalAi = 0;
  let busukTotalBenar = 0;

  for (const b of baris) {
    const kunciBenar = new Set(pecahDaftar(b.jawaban_benar).map(normalisasi).filter(Boolean));
    const kurangSegarBenar = new Set(pecahDaftar(b.kurang_segar_benar).map(normalisasi).filter(Boolean));
    const busukBenar = new Set(pecahDaftar(b.busuk_benar).map(normalisasi).filter(Boolean));
    // Baris tanpa kolom jawaban benar dianggap belum diisi kelompok.
    if (kunciBenar.size === 0 && kurangSegarBenar.size === 0 && busukBenar.size === 0) continue;

    jumlahFotoDinilai++;
    const daftarDikenali = pecahDaftar(b.bahan_dikenali).map(normalisasi);
    const daftarKondisiAi = pecahDaftar(b.kondisi).map((v) => v.toLowerCase());

    const himpunanDikenali = new Set(daftarDikenali.filter(Boolean));
    for (const nama of himpunanDikenali) {
      if (kunciBenar.has(nama)) bahanBenar++;
      else bahanSalah++;
    }
    for (const nama of kunciBenar) {
      if (!himpunanDikenali.has(nama)) bahanTerlewat++;
    }

    const himpunanKurangSegarAi = new Set<string>();
    const himpunanBusukAi = new Set<string>();
    for (let i = 0; i < daftarDikenali.length; i++) {
      const nama = daftarDikenali[i];
      if (!nama) continue;
      if (daftarKondisiAi[i] === "kurang_segar") himpunanKurangSegarAi.add(nama);
      else if (daftarKondisiAi[i] === "busuk") himpunanBusukAi.add(nama);
    }

    kurangSegarTotalAi += himpunanKurangSegarAi.size;
    kurangSegarTotalBenar += kurangSegarBenar.size;
    for (const nama of himpunanKurangSegarAi) {
      if (kurangSegarBenar.has(nama)) kurangSegarTepat++;
    }

    busukTotalAi += himpunanBusukAi.size;
    busukTotalBenar += busukBenar.size;
    for (const nama of himpunanBusukAi) {
      if (busukBenar.has(nama)) busukTepat++;
    }
  }

  return {
    jumlah_foto_dinilai: jumlahFotoDinilai,
    bahan_benar: bahanBenar,
    bahan_salah: bahanSalah,
    bahan_terlewat: bahanTerlewat,
    kurang_segar_tepat: kurangSegarTepat,
    kurang_segar_total_ai: kurangSegarTotalAi,
    kurang_segar_total_benar: kurangSegarTotalBenar,
    busuk_tepat: busukTepat,
    busuk_total_ai: busukTotalAi,
    busuk_total_benar: busukTotalBenar,
  };
}

export type OpsiJalankanUjiFoto = {
  folderFoto: string;
  fileCsv: string;
  rootRepo: string;
  alias: AturanBahan["alias"];
  bahanHewani?: AturanBahan["bahan_hewani"];
  modelUtama: string;
  modelCadangan?: string;
  panggilModel: PemanggilModel;
  jalankanKenaliBahan: (opsi: {
    foto: { data_base64: string; mime: "image/jpeg" | "image/png" }[];
    alias: AturanBahan["alias"];
    bahanHewani?: AturanBahan["bahan_hewani"];
    modelUtama: string;
    modelCadangan?: string;
    panggilModel: PemanggilModel;
  }) => Promise<JawabanKenali>;
};

// Membaca semua foto JPEG/PNG di folderFoto (di luar repo), memanggil kenaliBahan satu per satu, dan menulis CSV
// setelah setiap foto. CSV yang sudah ada dilanjutkan: jawaban kelompok tetap ada, dan foto yang sudah dikenali
// tidak memakai kuota lagi. Untuk mengulang dari awal, pakai nama CSV baru.
export async function jalankanUjiFoto(opsi: OpsiJalankanUjiFoto): Promise<BarisUjiFoto[]> {
  const dirFoto = pastikanDiLuarRepo(opsi.folderFoto, opsi.rootRepo);
  const pathCsv = pastikanDiLuarRepo(opsi.fileCsv, opsi.rootRepo);

  const isiFolder = await readdir(dirFoto);
  const daftarFoto = isiFolder
    .filter((nama) => Boolean(EKSTENSI_MIME[path.extname(nama).toLowerCase()]))
    .sort((a, b) => a.localeCompare(b));

  if (daftarFoto.length === 0) {
    throw new Error("Tidak ada file JPEG atau PNG di folder foto uji.");
  }

  const baris = existsSync(pathCsv) ? parseCsv(await readFile(pathCsv, "utf8")) : [];
  for (const namaFoto of daftarFoto) {
    if (baris.some((b) => b.nama_foto === namaFoto)) continue;
    const ext = path.extname(namaFoto).toLowerCase();
    const mime = EKSTENSI_MIME[ext];
    const isiBerkas = await readFile(path.join(dirFoto, namaFoto));
    const jawaban = await opsi.jalankanKenaliBahan({
      foto: [{ data_base64: isiBerkas.toString("base64"), mime }],
      alias: opsi.alias,
      bahanHewani: opsi.bahanHewani,
      modelUtama: opsi.modelUtama,
      modelCadangan: opsi.modelCadangan,
      panggilModel: opsi.panggilModel,
    });

    baris.push({
      nama_foto: namaFoto,
      bahan_dikenali: jawaban.bahan.map((b) => b.nama).join("; "),
      yakin: jawaban.bahan.map((b) => String(b.yakin)).join("; "),
      kondisi: jawaban.bahan.map((b) => b.kondisi).join("; "),
      model: jawaban.model_dipakai,
      jawaban_benar: "",
      kurang_segar_benar: "",
      busuk_benar: "",
    });
    await writeFile(pathCsv, formatCsv(baris), "utf8");
  }

  return baris;
}

// Menyambungkan impor relatif tanpa ekstensi di lib/inti/*.ts agar Node 26 menjalankan TS tanpa paket tambahan.
function pasangHookImporTs() {
  registerHooks({
    resolve(specifier, context, nextResolve) {
      if (
        (specifier.startsWith("./") || specifier.startsWith("../")) &&
        context.parentURL &&
        !path.extname(specifier)
      ) {
        const dasar = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
        if (existsSync(`${dasar}.ts`)) {
          return nextResolve(pathToFileURL(`${dasar}.ts`).href, context);
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

async function jalankanCli() {
  const args = process.argv.slice(2);
  const rootRepo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    console.log("Pemakaian:");
    console.log("  npm run uji-foto -- <folder-foto-di-luar-repo> <file-csv-di-luar-repo>");
    console.log("  npm run uji-foto -- --nilai <file-csv-yang-sudah-diisi>");
    return;
  }

  pasangHookImporTs();
  const aturanMentah = JSON.parse(await readFile(path.join(rootRepo, "data", "aturan-bahan.json"), "utf8")) as AturanBahan;
  const { bersihkanTeks, normalisasiNama } = await import("../lib/inti/normalisasi");

  if (args[0] === "--nilai") {
    const jalurCsv = args[1];
    if (!jalurCsv) {
      throw new Error("Sertakan path file CSV setelah --nilai.");
    }
    const pathCsv = pastikanDiLuarRepo(jalurCsv, rootRepo);
    const teks = await readFile(pathCsv, "utf8");
    const baris = parseCsv(teks);
    const ringkasan = hitungRingkasanUji(baris, (n) => normalisasiNama(bersihkanTeks(n, 40), aturanMentah.alias));
    console.log(`Foto dinilai            : ${ringkasan.jumlah_foto_dinilai}`);
    console.log(`Bahan benar             : ${ringkasan.bahan_benar}`);
    console.log(`Bahan salah             : ${ringkasan.bahan_salah}`);
    console.log(`Bahan terlewat          : ${ringkasan.bahan_terlewat}`);
    console.log(
      `Kurang segar tepat      : ${ringkasan.kurang_segar_tepat} dari ${ringkasan.kurang_segar_total_ai} saran AI (total benar: ${ringkasan.kurang_segar_total_benar})`,
    );
    console.log(
      `Busuk tepat             : ${ringkasan.busuk_tepat} dari ${ringkasan.busuk_total_ai} saran AI (total benar: ${ringkasan.busuk_total_benar})`,
    );
    return;
  }

  const [folderFoto, fileCsv] = args;
  if (!folderFoto || !fileCsv) {
    throw new Error("Sertakan <folder-foto> dan <file-csv> (keduanya di luar repo).");
  }

  const { kenaliBahan } = await import("../lib/inti/kenali-bahan");
  const { bacaKonfigGemini, buatPemanggilGemini } = await import("../lib/gemini");
  const konfig = bacaKonfigGemini();
  const panggilModel = buatPemanggilGemini({ apiKey: konfig.apiKey });

  const hasil = await jalankanUjiFoto({
    folderFoto,
    fileCsv,
    rootRepo,
    alias: aturanMentah.alias,
    bahanHewani: aturanMentah.bahan_hewani,
    modelUtama: konfig.modelUtama,
    modelCadangan: konfig.modelCadangan,
    panggilModel,
    jalankanKenaliBahan: kenaliBahan,
  });

  console.log(`Selesai. CSV di luar repo berisi ${hasil.length} foto.`);
}

const dijalankanLangsung =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (dijalankanLangsung) {
  try {
    await jalankanCli();
  } catch (err) {
    console.error(err instanceof Error ? err.message : "Gagal menjalankan skrip uji foto.");
    process.exitCode = 1;
  }
}
