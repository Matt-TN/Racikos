import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TampilanFormulirProfil } from "../../komponen/formulir-profil";
import { TampilanLayarCekBahan } from "../../komponen/layar-cek-bahan";
import { TampilanLayarDetailResep } from "../../komponen/layar-detail-resep";
import { TampilanLayarFoto } from "../../komponen/layar-foto";
import { TampilanLayarPilihan } from "../../komponen/layar-pilihan";
import { TampilanLayarProfil } from "../../komponen/layar-profil";
import { TampilanLayarRiwayat } from "../../komponen/layar-riwayat";
import { NavigasiBawah } from "../../komponen/navigasi-bawah";
import { panggilKenaliBahan, panggilRacikResep } from "../../lib/klien/api";
import { PESAN_FOTO_TIDAK_TERBACA } from "../../lib/klien/gambar";
import { cekBolehCariMenu } from "../../lib/klien/label";
import {
  KUNCI_SESSION_STORAGE,
  ProviderSesiRacik,
  buatTokoSesiRacik,
  type ItemBahanCek,
  type StorageMinimal,
} from "../../lib/klien/sesi-racik";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/racik",
}));

vi.mock("../../komponen/tombol-keluar", () => ({
  TombolKeluar: () => createElement("button", { type: "button" }, "Keluar"),
}));

const noop = () => {};

function buatStoragePalsu(): StorageMinimal & { isi: Map<string, string> } {
  const isi = new Map<string, string>();
  return {
    isi,
    getItem: (k) => isi.get(k) ?? null,
    setItem: (k, v) => {
      isi.set(k, v);
    },
    removeItem: (k) => {
      isi.delete(k);
    },
  };
}

describe("Layar polos C3.3 sampai C3.10 dan keadaan C6.6", () => {
  it("merender navigasi bawah di layar kerja, menyembunyikan tombol tengah di Layar 1, dan menyembunyikan bar di /profil-awal", () => {
    const htmlRacik = renderToStaticMarkup(
      createElement(NavigasiBawah, { pathnameKhusus: "/racik/cek" }),
    );
    expect(htmlRacik).toMatch(/Riwayat.*Racik.*Profil/); // urutan C6.4
    expect(htmlRacik).toContain('aria-current="page"');

    const htmlLayarSatu = renderToStaticMarkup(
      createElement(NavigasiBawah, { pathnameKhusus: "/racik" }),
    );
    expect(htmlLayarSatu).toContain("Riwayat");
    expect(htmlLayarSatu).toContain("Profil");
    expect(htmlLayarSatu).not.toContain(">Racik<");

    const htmlProfilAwal = renderToStaticMarkup(
      createElement(NavigasiBawah, { pathnameKhusus: "/profil-awal" }),
    );
    expect(htmlProfilAwal).toBe("");
  });

  it("mencakup semua keadaan C6.6 untuk Profil (kosong, belum pilih alat, mengubah)", () => {
    const htmlKosong = renderToStaticMarkup(
      createElement(TampilanFormulirProfil, {
        alat: [],
        pantangan: [],
        bahanDasar: ["garam"],
        sedangMenyimpan: false,
        pesanGalat: null,
        pesanSukses: null,
        bolehSimpan: false,
        alasanBelumBoleh: "Pilih minimal satu alat masak dulu.",
        teksTombol: "Simpan dan mulai racik",
        onUbahAlat: noop,
        onUbahPantangan: noop,
        onUbahBahanDasar: noop,
        onKirim: noop,
      }),
    );
    expect(htmlKosong).toContain("Pilih minimal satu alat masak dulu.");
    expect(htmlKosong).toContain("disabled");
    expect(htmlKosong).not.toContain("—");

    const htmlUbah = renderToStaticMarkup(
      createElement(TampilanFormulirProfil, {
        alat: ["rice_cooker", "teflon"],
        alatLain: ["oven"],
        bukaAlatLain: true,
        pantangan: ["seafood"],
        pantanganLain: ["jamur"],
        bukaPantanganLain: true,
        bahanDasar: ["garam", "minyak goreng"],
        sedangMenyimpan: false,
        pesanGalat: null,
        pesanSukses: "Profil tersimpan.",
        bolehSimpan: true,
        alasanBelumBoleh: null,
        teksTombol: "Simpan profil",
        onUbahAlat: noop,
        onUbahPantangan: noop,
        onUbahBahanDasar: noop,
        onKirim: noop,
      }),
    );
    expect(htmlUbah).toContain("Profil tersimpan.");
    expect(htmlUbah).toContain("Seafood (udang, kepiting, kerang, cumi)");
    expect(htmlUbah).toContain("Misalnya oven atau blender");
    expect(htmlUbah).toContain("Tulis singkat, misalnya jamur atau pedas");
    expect(htmlUbah).toContain("Dicek AI dan bisa salah. Kalau alergi, tetap baca bahannya.");
    expect(htmlUbah).toContain("Oven");
    expect(htmlUbah).toContain("Jamur");
  });

  it("mencakup semua keadaan C6.6 untuk Layar 1 Foto dan memisahkan input kamera dan galeri", () => {
    const htmlKosong = renderToStaticMarkup(
      createElement(TampilanLayarFoto, {
        daftarFoto: [],
        sedangMengenali: false,
        fotoGagal: [],
        pesanGalat: null,
        kodeGalat: null,
        peringatanBatas: null,
        adaDaftarBerjalan: false,
        adaHasilResep: false,
        onTambahFoto: noop,
        onHapusFoto: noop,
        onKenaliBahan: noop,
        onKetikBahanSaja: noop,
      }),
    );
    expect(htmlKosong).toContain('capture="environment"');
    expect(htmlKosong).toContain("multiple");
    expect(htmlKosong).toContain("Belum ada foto dipilih");
    expect(htmlKosong).toContain("Ketik bahan saja");

    const htmlGagalDanKuota = renderToStaticMarkup(
      createElement(TampilanLayarFoto, {
        daftarFoto: [{ id: "1", nama: "telur.jpg", urlPratinjau: "blob:1" }],
        sedangMengenali: true,
        fotoGagal: [{ nama: "sayur.heic", pesan: PESAN_FOTO_TIDAK_TERBACA }],
        pesanGalat: "Kuota penuh",
        kodeGalat: "KUOTA_HABIS",
        peringatanBatas: null,
        adaDaftarBerjalan: false,
        adaHasilResep: false,
        onTambahFoto: noop,
        onHapusFoto: noop,
        onKenaliBahan: noop,
        onKetikBahanSaja: noop,
      }),
    );
    expect(htmlGagalDanKuota).toContain(PESAN_FOTO_TIDAK_TERBACA);
    expect(htmlGagalDanKuota).toContain("Sedang mengenali bahan dari foto...");
    expect(htmlGagalDanKuota).toContain("Kuota AI gratis sedang penuh");
    expect(htmlGagalDanKuota).not.toContain("—");
  });

  it("mencakup semua keadaan C6.6 untuk Layar 2 Cek bahan (Benar?, kosong, galat nama, >15 bahan)", () => {
    const delapanBelasBahan: ItemBahanCek[] = Array.from({ length: 18 }, (_, i) => ({
      id: `b-${i}`,
      nama: `bahan ${i + 1}`,
      yakin: i !== 0,
      kondisi: i === 1 ? "kurang_segar" : i === 2 ? "busuk" : "segar",
      asal: "ai",
      busuk_butuh_cek: false,
    }));

    const statusBelumYakin = cekBolehCariMenu(delapanBelasBahan, ["garam"]);
    const html = renderToStaticMarkup(
      createElement(TampilanLayarCekBahan, {
        bahanCek: delapanBelasBahan,
        daftarBahanDasar: ["garam", "gula"],
        bahanDasarDipakai: ["garam"],
        inputNama: "telur: salah",
        tandaBusukBaru: false,
        galatInput: "Nama bahan hanya boleh huruf, angka, dan spasi, paling panjang 40 huruf.",
        statusCari: statusBelumYakin,
        onUbahInputNama: noop,
        onUbahTandaBusukBaru: noop,
        onKirimTambahBahan: noop,
        onKonfirmasiBahan: noop,
        onUbahKondisi: noop,
        onHapusBahan: noop,
        onUbahCentangBahanDasar: noop,
        onMulaiCariMenu: noop,
      }),
    );

    expect(html).toContain("Bahan kamu (18)");
    expect(html).toContain("Ketuk atau tekan lama bahan untuk ubah.");
    expect(html).toContain("Benar?");
    expect(html).toContain("Kurang segar, pakai duluan");
    expect(html).toContain("Busuk: buang, jangan dimakan");
    expect(html).toContain("Cek 1 bahan bertanda Benar? dulu.");
    expect(html).toContain("paling panjang 40 huruf");

    // Pop-up tunggal saat ada bahan kurang_segar dan busuk dari AI (memakai LembarBawah).
    const bahanPerluCek: ItemBahanCek[] = [
      { id: "b-1", nama: "selada", yakin: true, kondisi: "kurang_segar", asal: "ai", busuk_butuh_cek: true },
      { id: "b-2", nama: "daging sapi", yakin: true, kondisi: "busuk", asal: "ai", busuk_butuh_cek: true },
      { id: "b-3", nama: "telur", yakin: true, kondisi: "segar", asal: "ai", busuk_butuh_cek: false },
    ];
    const htmlPopupKondisi = renderToStaticMarkup(
      createElement(TampilanLayarCekBahan, {
        bahanCek: bahanPerluCek,
        daftarBahanDasar: ["garam"],
        bahanDasarDipakai: ["garam"],
        inputNama: "",
        tandaBusukBaru: false,
        galatInput: null,
        statusCari: cekBolehCariMenu(bahanPerluCek, ["garam"]),
        onUbahInputNama: noop,
        onUbahTandaBusukBaru: noop,
        onKirimTambahBahan: noop,
        onKonfirmasiBahan: noop,
        onUbahKondisi: noop,
        onHapusBahan: noop,
        onUbahCentangBahanDasar: noop,
        onMulaiCariMenu: noop,
      }),
    );
    expect(htmlPopupKondisi.match(/role="dialog"/g)?.length).toBe(1);
    expect(htmlPopupKondisi).toContain("Cek kondisi bahan");
    expect(htmlPopupKondisi).toContain("Selada terlihat kurang segar.");
    expect(htmlPopupKondisi).toContain("Pakai duluan");
    expect(htmlPopupKondisi).toContain("Daging sapi terlihat busuk. Jangan dimakan.");
    expect(htmlPopupKondisi).toContain("Buang");
    expect(htmlPopupKondisi).toContain("Masih segar, AI salah");
    expect(htmlPopupKondisi).not.toContain('data-tutup-lembar="true"');
    expect(htmlPopupKondisi).not.toContain("—");

    // Bahan yang sudah ada di daftar utama tidak ikut tampil di Bahan dasar.
    const htmlTanpaGanda = renderToStaticMarkup(
      createElement(TampilanLayarCekBahan, {
        bahanCek: [
          { id: "b-bw", nama: "bawang putih", yakin: true, kondisi: "segar", asal: "ai" },
        ],
        daftarBahanDasar: ["garam", "bawang putih"],
        bahanDasarDipakai: ["garam", "bawang putih"],
        inputNama: "",
        tandaBusukBaru: false,
        galatInput: null,
        statusCari: cekBolehCariMenu(
          [{ id: "b-bw", nama: "bawang putih", yakin: true, kondisi: "segar", asal: "ai" }],
          ["garam"],
        ),
        onUbahInputNama: noop,
        onUbahTandaBusukBaru: noop,
        onKirimTambahBahan: noop,
        onKonfirmasiBahan: noop,
        onUbahKondisi: noop,
        onHapusBahan: noop,
        onUbahCentangBahanDasar: noop,
        onMulaiCariMenu: noop,
      }),
    );
    const bagianBahanDasar = htmlTanpaGanda.split('id="judul-bahan-dasar"')[1] ?? "";
    expect(bagianBahanDasar).toContain("Garam");
    expect(bagianBahanDasar).not.toContain("Bawang putih");

    const htmlKosong = renderToStaticMarkup(
      createElement(TampilanLayarCekBahan, {
        bahanCek: [],
        daftarBahanDasar: ["garam"],
        bahanDasarDipakai: ["garam"],
        inputNama: "",
        tandaBusukBaru: false,
        galatInput: null,
        statusCari: cekBolehCariMenu([], ["garam"]),
        onUbahInputNama: noop,
        onUbahTandaBusukBaru: noop,
        onKirimTambahBahan: noop,
        onKonfirmasiBahan: noop,
        onUbahKondisi: noop,
        onHapusBahan: noop,
        onUbahCentangBahanDasar: noop,
        onMulaiCariMenu: noop,
      }),
    );
    expect(htmlKosong).toContain("Daftar bahan masih kosong");
  });

  it("menjalankan alur lengkap mode contoh (Layar 1 -> 2 -> Proses -> 3 -> 4) tanpa foto di sessionStorage", async () => {
    const storage = buatStoragePalsu();
    const toko = buatTokoSesiRacik(storage);

    // 1. Layar 1: panggil kenali-bahan dalam mode contoh
    const kenali = await panggilKenaliBahan(
      { foto: [{ data_base64: "dGVzdA==", mime: "image/jpeg" }] },
      { modeContoh: true },
    );
    toko.kirim({ tipe: "SET_HASIL_KENALI", bahan: kenali.bahan });
    toko.kirim({ tipe: "ATUR_BAHAN_DASAR", bahanDasar: ["garam", "minyak goreng", "kecap manis"] });

    // 2. Layar 2: konfirmasi semua bahan "Benar?" dan pilih tindakan di pop-up kondisi
    for (const item of toko.ambilSnapshot().bahanCek) {
      if (!item.yakin) {
        toko.kirim({ tipe: "KONFIRMASI_BAHAN", id: item.id });
      }
      if (item.kondisi !== "segar") {
        toko.kirim({ tipe: "UBAH_KONDISI", id: item.id, kondisi: item.kondisi });
      }
    }
    const statusCari = cekBolehCariMenu(
      toko.ambilSnapshot().bahanCek,
      toko.ambilSnapshot().bahanDasarDipakai,
    );
    expect(statusCari.boleh).toBe(true);

    // 3. Proses meracik: render keadaan menunggu, galat, sesi habis
    const htmlMenunggu = renderToStaticMarkup(
      createElement(TampilanLayarPilihan, {
        status: "memproses",
        tahap: "Mengecek alat dan pantangan",
        pesanGalat: null,
        belumYakin: 0,
        hasilRacik: null,
        onCobaLagi: noop,
        onMulaiRacikBaru: noop,
      }),
    );
    expect(htmlMenunggu).toContain("Mengecek alat dan pantangan");
    expect(htmlMenunggu).not.toContain("Meracik resep");

    const htmlGalat = renderToStaticMarkup(
      createElement(TampilanLayarPilihan, {
        status: "galat",
        tahap: "Meracik resep",
        pesanGalat: "AI gagal memproses permintaan.",
        belumYakin: 0,
        hasilRacik: null,
        onCobaLagi: noop,
        onMulaiRacikBaru: noop,
      }),
    );
    expect(htmlGalat).toContain("Coba lagi");

    const htmlSesiHabis = renderToStaticMarkup(
      createElement(TampilanLayarPilihan, {
        status: "sesi_habis",
        tahap: "Meracik resep",
        pesanGalat: "Sesi masukmu sudah habis.",
        belumYakin: 0,
        hasilRacik: null,
        onCobaLagi: noop,
        onMulaiRacikBaru: noop,
      }),
    );
    expect(htmlSesiHabis).toContain("/masuk");

    // 4. Panggil racik-resep dalam mode contoh -> Layar 3 (3 kartu, kurang dari 3, kosong)
    const racik = await panggilRacikResep(
      {
        bahan: toko
          .ambilSnapshot()
          .bahanCek.filter((b) => b.kondisi !== "busuk")
          .map((b) => ({
            nama: b.nama,
            hampir_busuk: b.kondisi === "kurang_segar",
          })),
        bahan_dasar: toko.ambilSnapshot().bahanDasarDipakai,
      },
      { modeContoh: true },
    );
    toko.kirim({ tipe: "SET_HASIL_RACIK", hasil: racik });

    // Pastikan tidak ada data foto di sessionStorage
    const mentahStorage = storage.isi.get(KUNCI_SESSION_STORAGE) ?? "";
    expect(mentahStorage).not.toContain("dGVzdA==");

    const htmlPilihan3 = renderToStaticMarkup(
      createElement(TampilanLayarPilihan, {
        status: "hasil",
        tahap: "Meracik resep",
        pesanGalat: null,
        belumYakin: 0,
        hasilRacik: racik,
        onCobaLagi: noop,
        onMulaiRacikBaru: noop,
      }),
    );
    expect(htmlPilihan3.match(/dibuat AI/g)?.length).toBe(3);
    expect(htmlPilihan3).toContain("Pakai bayam yang kurang segar");
    expect(htmlPilihan3).toContain("Kurang kaldu bubuk, pakai pengganti");
    expect(htmlPilihan3).toContain("Mirip menu minggu ini");
    expect(htmlPilihan3).toContain("1 resep tidak ditampilkan karena memakai microwave");
    expect(htmlPilihan3).not.toContain("—");

    const htmlPilihanKurang = renderToStaticMarkup(
      createElement(TampilanLayarPilihan, {
        status: "hasil",
        tahap: "Meracik resep",
        pesanGalat: null,
        belumYakin: 0,
        hasilRacik: { ...racik, resep: racik.resep.slice(0, 1) },
        onCobaLagi: noop,
        onMulaiRacikBaru: noop,
      }),
    );
    expect(htmlPilihanKurang).toContain("Hanya 1 menu yang cocok");

    const htmlPilihanKosong = renderToStaticMarkup(
      createElement(TampilanLayarPilihan, {
        status: "hasil",
        tahap: "Meracik resep",
        pesanGalat: null,
        belumYakin: 0,
        hasilRacik: { ...racik, resep: [] },
        onCobaLagi: noop,
        onMulaiRacikBaru: noop,
      }),
    );
    expect(htmlPilihanKosong).toContain("Belum ada menu yang cocok");

    // 5. Layar 4 Detail resep: membaca, memberi rating, sudah tersimpan
    const resepDenganPengganti = racik.resep[1];
    const htmlDetailMembaca = renderToStaticMarkup(
      createElement(TampilanLayarDetailResep, {
        sesiSiap: true,
        resep: resepDenganPengganti,
        statusMasak: "membaca",
        ratingDipilih: null,
        pesanGalat: null,
        sudahAdaSebelumnya: false,
        onPilihRating: noop,
        onBukaFormRating: noop,
        onBatalRating: noop,
        onSimpanDenganRating: noop,
        onLewatiRating: noop,
        onMulaiRacikLagi: noop,
      }),
    );
    expect(htmlDetailMembaca).toContain("dibuat AI");
    expect(htmlDetailMembaca).toContain("Pengganti untuk kaldu bubuk");
    expect(htmlDetailMembaca).toContain("Lolos cek pantangan: Seafood");
    expect(htmlDetailMembaca).toContain("Selesai masak");

    const htmlDetailRating = renderToStaticMarkup(
      createElement(TampilanLayarDetailResep, {
        sesiSiap: true,
        resep: { ...resepDenganPengganti, pantangan_dicek: [] },
        statusMasak: "rating",
        ratingDipilih: 4,
        pesanGalat: null,
        sudahAdaSebelumnya: false,
        onPilihRating: noop,
        onBukaFormRating: noop,
        onBatalRating: noop,
        onSimpanDenganRating: noop,
        onLewatiRating: noop,
        onMulaiRacikLagi: noop,
      }),
    );
    expect(htmlDetailRating).toContain("Profil tanpa pantangan");
    expect(htmlDetailRating).toContain("4 (Enak)");
    expect(htmlDetailRating).toContain("Lewati rating, simpan ke riwayat");

    const htmlDetailTersimpan = renderToStaticMarkup(
      createElement(TampilanLayarDetailResep, {
        sesiSiap: true,
        resep: resepDenganPengganti,
        statusMasak: "tersimpan",
        ratingDipilih: 4,
        pesanGalat: null,
        sudahAdaSebelumnya: true,
        onPilihRating: noop,
        onBukaFormRating: noop,
        onBatalRating: noop,
        onSimpanDenganRating: noop,
        onLewatiRating: noop,
        onMulaiRacikLagi: noop,
      }),
    );
    expect(htmlDetailTersimpan).toContain("Masakan ini sudah tersimpan di riwayat.");
  });

  it("mencakup keadaan C6.6 untuk Riwayat (kosong, satu, banyak) dan Tab Profil (konfirmasi hapus, terhapus)", () => {
    const htmlRiwayatKosong = renderToStaticMarkup(
      createElement(TampilanLayarRiwayat, {
        status: "siap",
        daftar: [],
        pesanGalat: null,
        onCobaLagi: noop,
      }),
    );
    expect(htmlRiwayatKosong).toContain("Belum ada riwayat masak");
    expect(htmlRiwayatKosong).toContain("Masak menu pertamamu dari bahan yang kamu punya.");
    expect(htmlRiwayatKosong).toContain("Mulai racik");

    const contohBaris = {
      id: "11111111-1111-4111-8111-111111111111",
      sesi_id: null,
      dimasak_pada: "2026-12-07T08:00:00.000Z",
      nama_menu: "Telur dadar bayam",
      bahan_utama: "telur",
      jenis_masakan: "goreng" as const,
      hampir_busuk_terpakai: ["bayam"],
      rating: 5,
    };

    const htmlRiwayatBanyak = renderToStaticMarkup(
      createElement(TampilanLayarRiwayat, {
        status: "siap",
        daftar: [
          contohBaris,
          { ...contohBaris, id: "22222222-2222-4222-8222-222222222222", nama_menu: "Nasi telur", rating: null },
        ],
        pesanGalat: null,
        onCobaLagi: noop,
      }),
    );
    expect(htmlRiwayatBanyak).toContain("Telur dadar bayam");
    expect(htmlRiwayatBanyak).toContain("Rating: 5 dari 5");
    expect(htmlRiwayatBanyak).toContain("Tanpa rating");

    const toko = buatTokoSesiRacik(buatStoragePalsu());
    const htmlKonfirmasiHapus = renderToStaticMarkup(
      createElement(
        ProviderSesiRacik,
        { toko },
        createElement(TampilanLayarProfil, {
          statusMuat: "siap",
          profil: {
            alat: ["kompor"],
            alat_lain: [],
            pantangan: [],
            pantangan_lain: [],
            bahan_dasar: ["garam"],
          },
          galatMuat: null,
          statusHapus: "konfirmasi",
          galatHapus: null,
          onCobaMuatUlang: noop,
          onProfilTersimpan: noop,
          onBukaKonfirmasiHapus: noop,
          onBatalHapus: noop,
          onKonfirmasiHapus: noop,
        }),
      ),
    );
    expect(htmlKonfirmasiHapus).toContain("Ya, hapus semua data saya");
    expect(htmlKonfirmasiHapus).toContain("/privasi");
    expect(htmlKonfirmasiHapus).toContain("Keluar");

    const htmlTerhapus = renderToStaticMarkup(
      createElement(TampilanLayarProfil, {
        statusMuat: "siap",
        profil: null,
        galatMuat: null,
        statusHapus: "terhapus",
        galatHapus: null,
        onCobaMuatUlang: noop,
        onProfilTersimpan: noop,
        onBukaKonfirmasiHapus: noop,
        onBatalHapus: noop,
        onKonfirmasiHapus: noop,
      }),
    );
    expect(htmlTerhapus).toContain("Data kamu sudah dihapus");
    expect(htmlTerhapus).toContain("Isi profil lagi");
  });
});
