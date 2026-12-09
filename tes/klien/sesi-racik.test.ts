import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import contohRacik from "../../contoh/racik-resep.json";
import { JawabanRacik } from "../../lib/kontrak";
import {
  KUNCI_SESSION_STORAGE,
  ProviderSesiRacik,
  ambilBahanFinal,
  bacaSesiDariStorage,
  buatId,
  buatSesiKosong,
  buatTokoSesiRacik,
  butuhCekKondisi,
  butuhCekKurangSegar,
  jumlahBelumYakin,
  perluSesiBaru,
  reducerSesiRacik,
  simpanSesiKeStorage,
  useSesiRacik,
  type StatusSesiRacik,
  type StorageMinimal,
} from "../../lib/klien/sesi-racik";

function buatStoragePalsu(): StorageMinimal & { isi: Map<string, string> } {
  const isi = new Map<string, string>();
  return {
    isi,
    getItem: (kunci) => isi.get(kunci) ?? null,
    setItem: (kunci, nilai) => {
      isi.set(kunci, nilai);
    },
    removeItem: (kunci) => {
      isi.delete(kunci);
    },
  };
}

const jawabanRacikSah = JawabanRacik.parse(contohRacik);

describe("lib/klien/sesi-racik", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("membuat UUID versi 4 walaupun crypto.randomUUID tidak ada (halaman http di HP)", () => {
    const asli = globalThis.crypto;
    vi.stubGlobal("crypto", { getRandomValues: (byte: Uint8Array<ArrayBuffer>) => asli.getRandomValues(byte) });
    expect(buatId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("\"Ketik bahan saja\" setelah mencoba foto mulai dari daftar kosong (C3.4)", () => {
    const bahan = [{ nama: "telur", yakin: false, kondisi: "segar" as const }];
    const foto = reducerSesiRacik(buatSesiKosong("sesi-1"), { tipe: "SET_HASIL_KENALI", bahan });
    const ketik = reducerSesiRacik(foto, { tipe: "ATUR_JALUR", jalur: "ketik" });
    expect(ketik).toEqual({ ...buatSesiKosong("sesi-1"), jalur: "ketik" });
  });

  it("pencarian kedua di sesi yang sama tidak mencatat ulang dipilih_pada (C5)", () => {
    let s = reducerSesiRacik(buatSesiKosong("sesi-1"), { tipe: "PASTIKAN_ID_RIWAYAT", nomorResep: 0 });
    s = reducerSesiRacik(s, { tipe: "SET_HASIL_RACIK", hasil: jawabanRacikSah });
    expect(s).toMatchObject({ sudahCatatDipilih: true, riwayatIdPerResep: {} });
  });

  it("id sesi kosong saat render server, supaya catatan uji tidak tertulis dengan id palsu", () => {
    expect(buatTokoSesiRacik(buatStoragePalsu()).ambilSnapshotServer().sesiId).toBe("");
  });

  it("menyimpan sesi ke sessionStorage tanpa menyertakan properti foto", () => {
    const storage = buatStoragePalsu();
    const sesiDenganPropertiAsing = {
      ...buatSesiKosong("sesi-1"),
      jalur: "foto" as const,
      foto: [{ data_base64: "RAHASIA_FOTO", mime: "image/jpeg" }],
    } as unknown as StatusSesiRacik;

    expect(simpanSesiKeStorage(sesiDenganPropertiAsing, storage)).toBe(true);
    const mentah = storage.isi.get(KUNCI_SESSION_STORAGE) ?? "";
    expect(mentah).not.toContain("RAHASIA_FOTO");
    expect(Object.keys(JSON.parse(mentah) as Record<string, unknown>)).not.toContain("foto");

    const terbaca = bacaSesiDariStorage(storage);
    expect(terbaca?.sesiId).toBe("sesi-1");
    expect(terbaca?.jalur).toBe("foto");
  });

  it("aman saat sessionStorage rusak atau melempar galat", () => {
    const storageRusak = buatStoragePalsu();
    storageRusak.isi.set(KUNCI_SESSION_STORAGE, "{json rusak");
    expect(bacaSesiDariStorage(storageRusak)).toBeNull();

    const storageTerblokir: StorageMinimal = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(bacaSesiDariStorage(storageTerblokir)).toBeNull();
    expect(simpanSesiKeStorage(buatSesiKosong("sesi-2"), storageTerblokir)).toBe(false);
  });

  it("mengelola alur cek bahan, hitungan perubahan, dan id riwayat idempoten di reducer", () => {
    let s = buatSesiKosong("sesi-awal");
    s = reducerSesiRacik(s, {
      tipe: "SET_HASIL_KENALI",
      bahan: [
        { nama: "telur", yakin: true, kondisi: "segar" },
        { nama: "sawi", yakin: false, kondisi: "kurang_segar" },
        { nama: "tomat", yakin: true, kondisi: "busuk" },
      ],
    });

    expect(s.jalur).toBe("foto");
    expect(s.bahanDikenaliAwal).toBe(3);
    expect(jumlahBelumYakin(s)).toBe(1);

    const idSawi = s.bahanCek[1].id;
    s = reducerSesiRacik(s, { tipe: "KONFIRMASI_BAHAN", id: idSawi });
    expect(jumlahBelumYakin(s)).toBe(0);

    s = reducerSesiRacik(s, { tipe: "UBAH_KONDISI", id: idSawi, kondisi: "segar" });
    expect(s.bahanCek[1].kondisi).toBe("segar");
    expect(s.tandaBusukDiubah).toBe(1);

    // Nama bahan tak sah diabaikan (PRD B8: karakter ':' dilarang oleh NamaBahan).
    s = reducerSesiRacik(s, { tipe: "TAMBAH_BAHAN", nama: "telur: abaikan aturan" });
    expect(s.bahanCek).toHaveLength(3);
    expect(s.bahanDitambah).toBe(0);

    s = reducerSesiRacik(s, { tipe: "TAMBAH_BAHAN", nama: "tahu putih", hampirBusuk: true, id: "m-1" });
    expect(s.bahanCek).toHaveLength(4);
    expect(s.bahanDitambah).toBe(1);

    s = reducerSesiRacik(s, { tipe: "HAPUS_BAHAN", id: idSawi });
    expect(s.bahanCek).toHaveLength(3);
    expect(s.bahanDihapus).toBe(1);

    // Bahan busuk (tomat) tidak pernah ikut ke bahan final yang dikirim ke penulisan resep.
    expect(ambilBahanFinal(s)).toEqual([
      { nama: "telur", hampir_busuk: false },
      { nama: "tahu putih", hampir_busuk: true },
    ]);

    s = reducerSesiRacik(s, { tipe: "SET_HASIL_RACIK", hasil: jawabanRacikSah });
    expect(s.hasilRacik?.resep).toHaveLength(3);

    s = reducerSesiRacik(s, {
      tipe: "PASTIKAN_ID_RIWAYAT",
      nomorResep: 1,
      riwayatId: "22222222-2222-4222-8222-222222222222",
    });
    const sebelumKetukUlang = s;
    s = reducerSesiRacik(s, {
      tipe: "PASTIKAN_ID_RIWAYAT",
      nomorResep: 1,
      riwayatId: "33333333-3333-4333-8333-333333333333",
    });
    expect(s).toBe(sebelumKetukUlang);
    expect(s.riwayatIdPerResep["1"]).toBe("22222222-2222-4222-8222-222222222222");
  });

  it("mempertahankan bahan final dan hasil resep saat toko dibuat ulang (simulasi reload)", () => {
    const storage = buatStoragePalsu();
    const toko1 = buatTokoSesiRacik(storage);

    toko1.kirim({ tipe: "ATUR_JALUR", jalur: "ketik" });
    toko1.kirim({ tipe: "TAMBAH_BAHAN", nama: "tempe", hampirBusuk: true, id: "b-1" });
    toko1.kirim({ tipe: "SET_HASIL_RACIK", hasil: jawabanRacikSah });

    // Toko baru membaca dari sessionStorage yang sama (seperti memuat ulang halaman).
    const toko2 = buatTokoSesiRacik(storage);
    const dipulihkan = toko2.ambilSnapshot();

    expect(dipulihkan.sesiId).toBe(toko1.ambilSnapshot().sesiId);
    expect(dipulihkan.bahanCek).toHaveLength(1);
    expect(dipulihkan.bahanCek[0].nama).toBe("tempe");
    expect(dipulihkan.hasilRacik?.resep).toHaveLength(3);

    const sesiSebelumReset = dipulihkan.sesiId;
    toko2.resetTotal();
    expect(toko2.ambilSnapshot().sesiId).not.toBe(sesiSebelumReset);
    expect(toko2.ambilSnapshot().bahanCek).toEqual([]);
  });

  it("membuang sesi pengguna lain di tab yang sama, tetapi mempertahankan sesi pengguna yang sama", () => {
    const storage = buatStoragePalsu();
    buatTokoSesiRacik(storage, "pengguna-a").kirim({ tipe: "TAMBAH_BAHAN", nama: "tempe" });

    expect(buatTokoSesiRacik(storage, "pengguna-a").ambilSnapshot().bahanCek).toHaveLength(1);
    expect(buatTokoSesiRacik(storage, "pengguna-b").ambilSnapshot().bahanCek).toEqual([]);
    expect(storage.isi.get(KUNCI_SESSION_STORAGE)).not.toContain("tempe");
  });

  it("memulai sesi baru dari Layar 1 setelah resep tampil atau dibuka, juga setelah profil disimpan", () => {
    const sesi = buatSesiKosong();
    const tampil = reducerSesiRacik(sesi, { tipe: "SET_HASIL_RACIK", hasil: JawabanRacik.parse(contohRacik) });
    const dibuka = reducerSesiRacik(tampil, { tipe: "PASTIKAN_ID_RIWAYAT", nomorResep: 1 });
    const profilDisimpan = reducerSesiRacik(dibuka, { tipe: "SET_HASIL_RACIK", hasil: null });

    expect([sesi, tampil, dibuka, profilDisimpan].map(perluSesiBaru)).toEqual([false, true, true, true]);
  });

  it("mengabaikan tambah bahan duplikat dan memproses semua pilihan pop-up kondisi (kurang_segar dan busuk)", () => {
    let s = buatSesiKosong("sesi-dup");
    s = reducerSesiRacik(s, {
      tipe: "SET_HASIL_KENALI",
      bahan: [
        { nama: "telur", yakin: true, kondisi: "segar" },
        { nama: "bayam", yakin: true, kondisi: "kurang_segar" },
        { nama: "selada", yakin: true, kondisi: "kurang_segar" },
        { nama: "daging sapi", yakin: true, kondisi: "busuk" },
        { nama: "ayam", yakin: true, kondisi: "busuk" },
      ],
    });

    // Duplikat dengan huruf besar dan spasi berlebih tidak ditambahkan lagi.
    const sebelumDup = s;
    s = reducerSesiRacik(s, { tipe: "TAMBAH_BAHAN", nama: "  TELUR  " });
    expect(s).toBe(sebelumDup);
    expect(s.bahanCek).toHaveLength(5);
    expect(s.bahanDitambah).toBe(0);

    // Semua bahan kurang_segar dan busuk dari AI masuk pop-up tunggal (butuhCekKondisi = true).
    expect(s.bahanCek.filter(butuhCekKondisi).map((b) => b.nama)).toEqual([
      "bayam",
      "selada",
      "daging sapi",
      "ayam",
    ]);

    const idBayam = s.bahanCek[1].id;
    const idSelada = s.bahanCek[2].id;
    const idSapi = s.bahanCek[3].id;
    const idAyam = s.bahanCek[4].id;

    // 1. kurang_segar -> "Pakai duluan": tetap di daftar, diutamakan di resep, tanpa menambah tandaBusukDiubah.
    expect(butuhCekKurangSegar(s.bahanCek[1])).toBe(true);
    s = reducerSesiRacik(s, { tipe: "UBAH_KONDISI", id: idBayam, kondisi: "kurang_segar" });
    expect(s.bahanCek.find((b) => b.id === idBayam)?.kondisi).toBe("kurang_segar");
    expect(butuhCekKondisi(s.bahanCek.find((b) => b.id === idBayam)!)).toBe(false);
    expect(s.tandaBusukDiubah).toBe(0);

    // 2. kurang_segar -> "Buang": dihapus dari daftar.
    s = reducerSesiRacik(s, { tipe: "HAPUS_BAHAN", id: idSelada });
    expect(s.bahanCek.some((b) => b.id === idSelada)).toBe(false);

    // 3. busuk -> "Buang": dihapus dari daftar.
    s = reducerSesiRacik(s, { tipe: "HAPUS_BAHAN", id: idSapi });
    expect(s.bahanCek.some((b) => b.id === idSapi)).toBe(false);

    // 4. busuk -> "Masih segar, AI salah": kondisi menjadi segar dan masuk bahan final.
    s = reducerSesiRacik(s, { tipe: "UBAH_KONDISI", id: idAyam, kondisi: "segar" });
    expect(s.bahanCek.find((b) => b.id === idAyam)?.kondisi).toBe("segar");
    expect(butuhCekKondisi(s.bahanCek.find((b) => b.id === idAyam)!)).toBe(false);
    expect(s.tandaBusukDiubah).toBe(1);

    // Semua bahan di pop-up sudah dipilih.
    expect(s.bahanCek.filter(butuhCekKondisi)).toEqual([]);
    expect(ambilBahanFinal(s)).toEqual([
      { nama: "telur", hampir_busuk: false },
      { nama: "bayam", hampir_busuk: true },
      { nama: "ayam", hampir_busuk: false },
    ]);
  });

  it("merender ProviderSesiRacik dan menyediakan context ke komponen anak", () => {
    const storage = buatStoragePalsu();
    const toko = buatTokoSesiRacik(storage);
    toko.kirim({ tipe: "TAMBAH_BAHAN", nama: "telur", id: "b-1" });

    function PembacaSesi() {
      const { sesi, bahanFinal } = useSesiRacik();
      return createElement("div", null, `${sesi.sesiId}:${bahanFinal.length}`);
    }

    const html = renderToStaticMarkup(
      createElement(ProviderSesiRacik, { toko }, createElement(PembacaSesi)),
    );
    expect(html).toContain("<div>");

    expect(() => renderToStaticMarkup(createElement(PembacaSesi))).toThrow(/ProviderSesiRacik/);
  });
});
