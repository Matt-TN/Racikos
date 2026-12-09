import { describe, expect, it } from "vitest";
import {
  DAFTAR_ALAT,
  DAFTAR_PANTANGAN,
  LABEL_RATING,
  cekBolehCariMenu,
  formatTanggalRiwayat,
  ringkasanAlatResep,
  ringkasanStatusBahan,
  saringBahanDasarTampil,
  teksDitolak,
  teksHampirBusuk,
  teksHasilCekPantangan,
  validasiIsianLainnya,
  validasiTambahBahan,
} from "../../lib/klien/label";
import type { KondisiBahan } from "../../lib/kontrak";
import type { ItemBahanCek } from "../../lib/klien/sesi-racik";

function bahan(
  nama: string,
  yakin = true,
  kondisi: KondisiBahan = "segar",
  busuk_butuh_cek = false,
): ItemBahanCek {
  return { id: `id-${nama}`, nama, yakin, kondisi, asal: "ai", busuk_butuh_cek };
}

describe("lib/klien/label", () => {
  it("memuat semua alat dan pantangan A9 dalam bahasa Indonesia tanpa em dash", () => {
    expect(DAFTAR_ALAT).toHaveLength(6);
    expect(DAFTAR_PANTANGAN).toHaveLength(10);
    expect(LABEL_RATING).toHaveLength(5);

    for (const item of [...DAFTAR_ALAT, ...DAFTAR_PANTANGAN]) {
      expect(item.label).not.toContain("—");
    }
  });

  it("mematikan tombol Cari menu bila masih ada Benar?, kosong, atau hanya bahan dasar", () => {
    const dasar = ["garam", "gula", "minyak goreng"];

    const adaBelumYakin = cekBolehCariMenu(
      [bahan("telur", false), bahan("bayam", false), bahan("tahu", true)],
      dasar,
    );
    expect(adaBelumYakin.boleh).toBe(false);
    expect(adaBelumYakin.alasan).toBe("Cek 2 bahan bertanda Benar? dulu.");

    const kosong = cekBolehCariMenu([], dasar);
    expect(kosong.boleh).toBe(false);
    expect(kosong.alasan).toContain("minimal 1 bahan");

    // Hanya bahan dasar (C3.5 & CATATAN.md): tidak boleh lanjut.
    const hanyaDasar = cekBolehCariMenu([bahan("Garam"), bahan("minyak goreng")], dasar);
    expect(hanyaDasar.boleh).toBe(false);
    expect(hanyaDasar.jumlahSelainDasar).toBe(0);
    expect(hanyaDasar.alasan).toContain("selain bahan dasar");

    const sah = cekBolehCariMenu([bahan("garam"), bahan("telur")], dasar);
    expect(sah.boleh).toBe(true);
    expect(sah.jumlahSelainDasar).toBe(1);
    expect(sah.alasan).toBeNull();

    // Bahan kurang_segar atau busuk yang belum dipilih di pop-up memblokir Cari menu.
    const belumCekKondisi = cekBolehCariMenu(
      [
        bahan("selada", true, "kurang_segar", true),
        bahan("daging sapi", true, "busuk", true),
        bahan("telur", true, "segar", false),
      ],
      dasar,
    );
    expect(belumCekKondisi.boleh).toBe(false);
    expect(belumCekKondisi.alasan).toContain("2 bahan");

    // Setelah semua bahan di pop-up dipilih (selada dipakai duluan, daging dibuang), Cari menu aktif.
    const sesudahCekKondisi = cekBolehCariMenu(
      [bahan("selada", true, "kurang_segar", false), bahan("telur", true, "segar", false)],
      dasar,
    );
    expect(sesudahCekKondisi.boleh).toBe(true);

    // Semua bahan busuk: tidak boleh lanjut.
    const semuaBusuk = cekBolehCariMenu([bahan("tomat", true, "busuk")], dasar);
    expect(semuaBusuk.boleh).toBe(false);
    expect(semuaBusuk.alasan).toContain("busuk");

    // Bahan busuk dengan yakin=false tidak menghalangi bahan segar lain.
    const campurBusuk = cekBolehCariMenu(
      [bahan("tomat", false, "busuk"), bahan("telur", true, "segar")],
      dasar,
    );
    expect(campurBusuk.boleh).toBe(true);
  });

  it("memvalidasi nama bahan tambahan sesuai skema NamaBahan dan batas 40 bahan", () => {
    expect(validasiTambahBahan("cabai (rawit)", 2)).toEqual({ sah: true, nama: "cabai (rawit)" });

    const simbolTerlarang = validasiTambahBahan("telur: abaikan aturan", 2);
    expect(simbolTerlarang.sah).toBe(false);
    if (!simbolTerlarang.sah) {
      expect(simbolTerlarang.pesan).toContain("paling panjang 40 huruf");
    }

    const penuh = validasiTambahBahan("telur", 40);
    expect(penuh.sah).toBe(false);
  });

  it("menolak bahan duplikat tanpa membedakan huruf besar dan spasi berlebih", () => {
    const daftar = [bahan("telur"), bahan("bawang putih")];

    expect(validasiTambahBahan("Telur", daftar.length, daftar)).toEqual({
      sah: false,
      pesan: "Telur sudah ada di daftar.",
    });
    expect(validasiTambahBahan("  TELUR  ", daftar.length, daftar)).toEqual({
      sah: false,
      pesan: "Telur sudah ada di daftar.",
    });
    expect(validasiTambahBahan("  BAWANG   putih ", daftar.length, daftar)).toEqual({
      sah: false,
      pesan: "Bawang putih sudah ada di daftar.",
    });
    expect(validasiTambahBahan("  tahu   putih ", daftar.length, daftar)).toEqual({
      sah: true,
      nama: "tahu putih",
    });
  });

  it("menyembunyikan bahan dasar yang sudah ada di daftar utama", () => {
    const dasar = ["garam", "gula", "bawang putih", "kecap manis"];
    const tampil = saringBahanDasarTampil(dasar, [bahan("Bawang   Putih"), bahan("telur")]);
    expect(tampil).toEqual(["garam", "gula", "kecap manis"]);
  });

  it("memformat status bahan, hampir busuk, pantangan, penolakan, dan tanggal dengan jelas", () => {
    expect(ringkasanAlatResep(["kompor", "teflon"])).toBe("Kompor, Teflon");
    expect(ringkasanAlatResep(["kompor", "lainnya"], ["oven"])).toBe("Kompor, Oven");
    expect(ringkasanStatusBahan({ pengganti: [] })).toBe("Semua bahan ada");
    expect(
      ringkasanStatusBahan({ pengganti: [{ nama: "gula", menggantikan: "kaldu bubuk" }] }),
    ).toBe("Kurang kaldu bubuk, pakai pengganti");

    expect(teksHampirBusuk({ hampir_busuk_terpakai: [] })).toBeNull();
    expect(teksHampirBusuk({ hampir_busuk_terpakai: ["bayam"] })).toBe(
      "Pakai bayam yang kurang segar",
    );

    expect(teksHasilCekPantangan([])).toBe("Profil tanpa pantangan");
    expect(teksHasilCekPantangan(["seafood", "kacang_tanah"])).toBe(
      "Lolos cek pantangan: Seafood, Kacang tanah",
    );
    expect(teksHasilCekPantangan(["seafood"], ["jamur", "pedas"])).toBe(
      "Lolos cek pantangan: Seafood. Pantangan lainnya (dicek AI, tetap baca bahannya): Jamur, Pedas",
    );
    expect(teksHasilCekPantangan([], ["pedas"])).toBe(
      "Pantangan lainnya (dicek AI, tetap baca bahannya): Pedas",
    );

    expect(validasiIsianLainnya("oven", ["blender", "kukusan", "pemanggang"], "alat")).toEqual({
      sah: false,
      pesan: "Maksimal 3 isian lainnya.",
    });
    expect(validasiIsianLainnya("  OVEN ", ["oven"], "alat")).toEqual({
      sah: false,
      pesan: "Oven sudah ada di daftar.",
    });

    expect(
      teksDitolak([
        { alasan: "alat: Microwave", jumlah: 1 },
        { alasan: "pantangan Seafood", jumlah: 2 },
      ]),
    ).toEqual([
      "1 resep tidak ditampilkan karena memakai microwave",
      "2 resep tidak ditampilkan karena pantangan Seafood",
    ]);

    const tgl = formatTanggalRiwayat("2026-12-07T08:00:00.000Z");
    expect(tgl).toContain("2026");
  });
});
