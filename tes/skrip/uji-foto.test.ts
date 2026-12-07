import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { PemanggilModel } from "../../lib/inti/ai";
import { kenaliBahan } from "../../lib/inti/kenali-bahan";
import { bersihkanTeks, normalisasiNama } from "../../lib/inti/normalisasi";
import {
  formatCsv,
  hitungRingkasanUji,
  jalankanUjiFoto,
  parseCsv,
  pastikanDiLuarRepo,
} from "../../skrip/uji-foto";

const alias = { telor: "telur", cabe: "cabai", "bawang bombay": "bawang bombai" };

describe("skrip/uji-foto.ts (PRD B10.1)", () => {
  it("menolak jalur foto atau CSV yang berada di dalam folder repo", () => {
    const rootRepo = path.resolve("C:/Racikos");
    expect(() => pastikanDiLuarRepo(path.join(rootRepo, "foto-uji"), rootRepo)).toThrow(/di luar repo/);
    expect(() => pastikanDiLuarRepo(path.join(rootRepo, "hasil.csv"), rootRepo)).toThrow(/di luar repo/);

    const diLuar = path.join(os.tmpdir(), "uji-racikos-luar.csv");
    expect(pastikanDiLuarRepo(diLuar, rootRepo)).toBe(path.resolve(diLuar));
  });

  it("membaca folder foto di luar repo, memanggil kenaliBahan dengan AI palsu, dan menulis CSV", async () => {
    const dirSementara = await mkdtemp(path.join(os.tmpdir(), "racikos-uji-foto-"));
    const dirFoto = path.join(dirSementara, "foto");
    const fileCsv = path.join(dirSementara, "hasil.csv");

    try {
      const { mkdir } = await import("node:fs/promises");
      await mkdir(dirFoto);
      await writeFile(path.join(dirFoto, "01-dapur.jpg"), Buffer.from("jpeg-palsu"));
      await writeFile(path.join(dirFoto, "02-kulkas.png"), Buffer.from("png-palsu"));
      await writeFile(path.join(dirFoto, "catatan.txt"), "diabaikan");

      const panggilModel = vi
        .fn()
        .mockResolvedValueOnce(
          JSON.stringify({
            bahan: [
              { nama: "Telor", yakin: true, tampak_hampir_busuk: false },
              { nama: "Bayam", yakin: false, tampak_hampir_busuk: true },
            ],
          }),
        )
        .mockResolvedValueOnce(
          JSON.stringify({
            bahan: [{ nama: "Cabe rawit", yakin: true, tampak_hampir_busuk: false }],
          }),
        );

      const baris = await jalankanUjiFoto({
        folderFoto: dirFoto,
        fileCsv,
        rootRepo: path.resolve("C:/Racikos"),
        alias,
        modelUtama: "model-uji",
        panggilModel,
        jalankanKenaliBahan: kenaliBahan,
      });

      expect(baris).toHaveLength(2);
      expect(panggilModel).toHaveBeenCalledTimes(2);

      const teksCsv = await readFile(fileCsv, "utf8");
      const terbaca = parseCsv(teksCsv);
      expect(terbaca).toEqual([
        {
          nama_foto: "01-dapur.jpg",
          bahan_dikenali: "telur; bayam",
          yakin: "true; false",
          tampak_hampir_busuk: "false; true",
          model: "model-uji",
          jawaban_benar: "",
          hampir_busuk_benar: "",
        },
        {
          nama_foto: "02-kulkas.png",
          bahan_dikenali: "cabai rawit",
          yakin: "true",
          tampak_hampir_busuk: "false",
          model: "model-uji",
          jawaban_benar: "",
          hampir_busuk_benar: "",
        },
      ]);
    } finally {
      await rm(dirSementara, { recursive: true, force: true });
    }
  });

  it("melanjutkan CSV yang sudah ada setelah kuota habis, tanpa menghapus jawaban kelompok", async () => {
    const dirSementara = await mkdtemp(path.join(os.tmpdir(), "racikos-uji-foto-"));
    const fileCsv = path.join(dirSementara, "hasil.csv");
    const jalankan = (panggilModel: PemanggilModel) =>
      jalankanUjiFoto({
        folderFoto: dirSementara,
        fileCsv,
        rootRepo: path.resolve("C:/Racikos"),
        alias,
        modelUtama: "model-uji",
        panggilModel,
        jalankanKenaliBahan: kenaliBahan,
      });
    const jawabanTahu = JSON.stringify({ bahan: [{ nama: "tahu", yakin: true, tampak_hampir_busuk: false }] });

    try {
      await writeFile(path.join(dirSementara, "01.jpg"), "jpeg-palsu");
      await writeFile(path.join(dirSementara, "02.jpg"), "jpeg-palsu");
      const kuotaHabis = vi
        .fn()
        .mockResolvedValueOnce(jawabanTahu)
        .mockRejectedValueOnce(Object.assign(new Error("kuota"), { status: 429 }));
      await expect(jalankan(kuotaHabis)).rejects.toMatchObject({ kode: "KUOTA_HABIS" });

      const [pertama] = parseCsv(await readFile(fileCsv, "utf8"));
      await writeFile(fileCsv, formatCsv([{ ...pertama, jawaban_benar: "tahu; tempe" }]));
      const pulih = vi.fn().mockResolvedValue(jawabanTahu);
      await jalankan(pulih);

      expect(pulih).toHaveBeenCalledTimes(1);
      const akhir = parseCsv(await readFile(fileCsv, "utf8"));
      expect(akhir.map((b) => [b.nama_foto, b.jawaban_benar])).toEqual([["01.jpg", "tahu; tempe"], ["02.jpg", ""]]);
    } finally {
      await rm(dirSementara, { recursive: true, force: true });
    }
  });

  it("menolak CSV yang dipisah titik koma", () => {
    expect(() => parseCsv("nama_foto;bahan_dikenali;yakin\n01.jpg;tahu;true")).toThrow(/dipisah koma/);
  });

  it("menghitung bahan benar, salah, terlewat, dan saran hampir busuk tepat dari CSV yang diisi kelompok", () => {
    const csvTerisi = formatCsv([
      {
        nama_foto: "01.jpg",
        bahan_dikenali: "telur; bayam; tahu",
        yakin: "true; true; false",
        tampak_hampir_busuk: "false; true; true",
        model: "model-uji",
        jawaban_benar: "Telor; bayam; bawang putih",
        hampir_busuk_benar: "bayam",
      },
      {
        nama_foto: "02.jpg",
        bahan_dikenali: "nasi",
        yakin: "true",
        tampak_hampir_busuk: "false",
        model: "model-uji",
        jawaban_benar: "",
        hampir_busuk_benar: "",
      },
    ]);

    const baris = parseCsv(csvTerisi);
    const ringkasan = hitungRingkasanUji(baris, (n) => normalisasiNama(bersihkanTeks(n, 40), alias));

    expect(ringkasan).toEqual({
      jumlah_foto_dinilai: 1,
      bahan_benar: 2, // telur, bayam
      bahan_salah: 1, // tahu
      bahan_terlewat: 1, // bawang putih
      saran_busuk_tepat: 1, // bayam
      saran_busuk_total_ai: 2, // bayam, tahu
      saran_busuk_total_benar: 1, // bayam
    });
  });
});
