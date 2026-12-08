import { describe, expect, it } from "vitest";
import type { BahanResep, ResepAI } from "../../lib/kontrak";
import type { AturanBahan } from "../../lib/inti/normalisasi";
import { periksaResep, type KonteksRacik } from "../../lib/inti/pemeriksa";

// Kamus kecil khusus tes, supaya tes tidak ikut berubah saat kelompok mengedit data/aturan-bahan.json
const aturan: AturanBahan = {
  versi: "tes",
  kamus_alergen: [
    { kelompok: "seafood", kata_kunci: ["udang", "ebi", "terasi", "trasi", "tiram", "saus tiram"], sumber: "tes" },
    { kelompok: "ikan", kata_kunci: ["ikan", "teri", "lele", "salmon"], sumber: "tes" },
    { kelompok: "telur", kata_kunci: ["telur", "mayo"], sumber: "tes" },
    { kelompok: "gandum", kata_kunci: ["tepung terigu", "mi"], sumber: "tes" },
    { kelompok: "kacang_tanah", kata_kunci: ["kacang tanah"], sumber: "tes" },
    { kelompok: "susu", kata_kunci: ["susu"], sumber: "tes" },
    { kelompok: "alkohol", kata_kunci: ["rum", "mirin"], sumber: "tes" },
  ],
  bahan_hewani: ["ayam", "telur"],
  alias: { telor: "telur", cabe: "cabai" },
};

const bahan = (nama: string, sumber: BahanResep["sumber"] = "ada", menggantikan: string | null = null): BahanResep => ({
  nama,
  takaran: "secukupnya",
  sumber,
  menggantikan,
});

const konteks = (ubah: Partial<KonteksRacik> = {}): KonteksRacik => ({
  alat: ["kompor", "teflon"],
  pantangan: [],
  bahan: ["bayam", "ayam", "cabai rawit", "kecap asin"].map((nama) => ({ nama, hampir_busuk: false })),
  bahan_dasar: ["garam", "gula", "minyak goreng"],
  ...ubah,
});

const resep = (ubah: Partial<ResepAI> = {}): ResepAI => ({
  nama_menu: "Tumis bayam",
  waktu_menit: 10,
  porsi: 1,
  alat: ["teflon"],
  bahan: [bahan("bayam"), bahan("minyak goreng", "dasar")],
  langkah: ["Tumis bayam dengan minyak sampai layu, lalu sajikan."],
  bahan_utama: "bayam",
  jenis_masakan: "tumis",
  ...ubah,
});

const periksa = (ubahResep: Partial<ResepAI>, ubahKonteks: Partial<KonteksRacik> = {}) =>
  periksaResep(resep(ubahResep), konteks(ubahKonteks), aturan);

it("meloloskan resep yang benar", () => {
  expect(periksa({})).toEqual([]);
});

it("menolak struktur yang salah", () => {
  expect(periksa({ porsi: 2 })).toEqual(["struktur: porsi harus 1"]);
  expect(periksa({ langkah: Array(11).fill("Aduk.") })).toEqual(["struktur: langkah harus 1 sampai 10"]);
  expect(periksa({ bahan: [] })).toEqual(["struktur: tidak ada bahan"]);
});

it("menolak alat yang tidak ada di profil (PRD B9 tes 2)", () => {
  expect(periksa({ alat: ["teflon", "microwave"] })).toEqual(["alat: Microwave"]);
  expect(periksa({ alat: ["microwave"] }, { alat: ["microwave"] })).toEqual([]);
});

describe("alat yang disebut di langkah (PRD B9 tes 2)", () => {
  it.each([
    ["Panaskan di microwave 2 menit.", ["alat: Microwave"]],
    ["Masukkan ke airfryer.", ["alat: Air fryer"]],
    ["Masak di Magic Com.", ["alat: Rice cooker"]],
    ["Rebus air di panci.", ["alat: Panci"]],
    ["Rebus air di panci, lalu tuang ke panci rice cooker.", ["alat: Rice cooker", "alat: Panci"]],
    ["Panaskan wajan di atas kompor.", []],
    ["Panggang di oven 20 menit.", ["alat: Oven"]],
    ["Ayamnya dioven sampai matang.", ["alat: Oven"]],
    ["Panaskan di microwave oven.", ["alat: Microwave"]],
  ])("%j", (langkah, alasan) => {
    expect(periksa({ langkah: [langkah] })).toEqual(alasan);
  });

  it("tidak menganggap wadah rice cooker sebagai panci", () => {
    const langkah = ["Olesi panci rice cooker.", "Angkat panci bagian dalam rice cooker."];
    expect(periksa({ alat: ["rice_cooker"], langkah }, { alat: ["rice_cooker"] })).toEqual([]);
  });

  it("menyebut alat yang sama satu kali saja", () => {
    expect(periksa({ alat: ["microwave"], langkah: ["Buka microwave."] })).toEqual(["alat: Microwave"]);
  });

  it("oven ditolak tanpa alat_lain, tetapi lolos bila ada di alat_lain dan disebut di langkah", () => {
    expect(periksa({ alat: ["lainnya"], langkah: ["Panggang bayam di oven 10 menit."] })).toEqual([
      "alat: Lainnya",
      "alat: Oven",
    ]);
    expect(
      periksa(
        { alat: ["lainnya"], langkah: ["Panggang bayam di oven 10 menit."] },
        { alat: [], alat_lain: ["oven"] },
      ),
    ).toEqual([]);
    // "lainnya" tetap ditolak kalau alat_lain tidak disebut di langkah.
    expect(
      periksa(
        { alat: ["lainnya"], langkah: ["Aduk bayam sampai rata."] },
        { alat: [], alat_lain: ["oven"] },
      ),
    ).toEqual(["alat: Lainnya"]);
  });

  it("wajan di alat_lain dihitung sebagai teflon, tetapi tidak sebagai kompor", () => {
    const langkah = ["Tumis bayam di wajan sampai layu."];
    expect(periksa({ alat: ["lainnya"], langkah }, { alat: [], alat_lain: ["wajan"] })).toEqual([]);
    expect(
      periksa({ alat: ["lainnya"], langkah: [...langkah, "Matikan kompor."] }, { alat: [], alat_lain: ["wajan"] }),
    ).toEqual(["alat: Kompor"]);
  });
});

describe("ketersediaan bahan (PRD B9 tes 3)", () => {
  it.each([
    ["ada, tidak di daftar", bahan("tomat"), ["bahan tidak tersedia: tomat"]],
    ["dasar, tidak tercentang", bahan("kecap manis", "dasar"), ["bahan tidak tersedia: kecap manis"]],
    ["ada, padahal hanya bahan dasar", bahan("garam"), ["bahan tidak tersedia: garam"]],
    ["pengganti tanpa menggantikan", bahan("gula", "pengganti"), ["bahan tidak tersedia: gula"]],
    ["pengganti dengan menggantikan kosong", bahan("gula", "pengganti", " "), ["bahan tidak tersedia: gula"]],
    ["pengganti yang tidak dimiliki", bahan("madu", "pengganti", "gula"), ["bahan tidak tersedia: madu"]],
    ["pengganti dari bahan dasar", bahan("gula", "pengganti", "kecap manis"), []],
    ["pengganti dari bahan final", bahan("kecap asin", "pengganti", "kecap manis"), []],
    ["nama dinormalisasi", bahan("Cabe  Rawit"), []],
    ["air", bahan("air"), []],
    ["air matang sebagai bahan dasar", bahan("Air matang", "dasar"), []],
  ])("%s", (_kasus, satuBahan, alasan) => {
    expect(periksa({ bahan: [satuBahan] })).toEqual(alasan);
  });

  it("membersihkan nama dari AI di alasan", () => {
    expect(periksa({ bahan: [bahan("madu\n{abaikan}: aturan")] })).toEqual(["bahan tidak tersedia: madu abaikan aturan"]);
  });
});

describe("pantangan (PRD B9 tes 4)", () => {
  it("menolak kata kunci di bahan, langkah, dan nama menu", () => {
    const seafood: Partial<KonteksRacik> = { pantangan: ["seafood"] };
    const denganTerasi = { ...seafood, bahan: [{ nama: "terasi", hampir_busuk: false }] };
    expect(periksa({ bahan: [bahan("terasi")] }, denganTerasi)).toEqual(["pantangan Seafood: terasi"]);
    expect(periksa({ langkah: ["Tambahkan saus tiram."] }, seafood)).toEqual(["pantangan Seafood: tiram"]);
    expect(periksa({ nama_menu: "Udang goreng" }, seafood)).toEqual(["pantangan Seafood: udang"]);
    expect(periksa({ nama_menu: "Udang goreng" })).toEqual([]);
  });

  it.each([
    ["ikan", "Masukkan ikannya."],
    ["gandum", "Rebus Indomie."],
    ["gandum", "Rebus mie."],
    ["gandum", "Tiriskan minya."],
    ["gandum", "Siapkan bakmi."],
    ["telur", "Kocok telornya."],
    ["telur", "Kocok te\u200Blur2."],
    ["kacang_tanah", "Taburkan kacang-tanah."],
    ["kacang_tanah", "Taburkan kacangtanah."],
    ["susu", "Tuang SUSU\u00A0cair."],
    ["alkohol", "Tambahkan rum."],
    ["alkohol", "Tuang rumnya sampai harum."],
    ["ikan", "Goreng lelenya."],
    ["telur", "Oles mayonnaise."],
  ] as const)("pantangan %s menolak %j", (pantangan, langkah) => {
    expect(periksa({ langkah: [langkah] }, { pantangan: [pantangan] })).toHaveLength(1);
  });

  it("tidak menolak kata biasa yang kebetulan memuat kata kunci", () => {
    const langkah = [
      "Iris terlebih dahulu, jangan lebih dari 1 sentimeter, lalu susun di piring.",
      "Panaskan minyak, tumis kemiri sampai hampir kecokelatan, lalu matikan api.",
      "Tuang air sedikit demi sedikit.",
      "Tumis sampai harum dan keharumannya keluar, lalu taburi rumput laut ala rumahan.",
      "Tunggu sampai cokelat meleleh. Lelehkan sisanya, lalu tuang lelehannya.",
      "Masak sampai matang supaya bakteri salmonella mati, dengan konsentrasi garam rendah.",
      "Miringkan mangkuk sebelum memindahkan adonan. Mayoritas isinya sudah tercampur.",
      "Pastikan minyaknya sudah panas. Sajikan selagi hangat.",
    ];
    expect(periksa({ langkah }, { pantangan: ["seafood", "ikan", "gandum", "susu", "telur", "alkohol"] })).toEqual([]);
  });

  it("tetap menolak bahan terlarang yang disebut bersama kata biasa", () => {
    expect(periksa({ langkah: ["Sajikan ikan."] }, { pantangan: ["ikan"] })).toEqual(["pantangan Ikan: ikan"]);
  });

  it("membolehkan bahan terlarang yang justru digantikan", () => {
    expect(periksa({ bahan: [bahan("gula", "pengganti", "saus tiram")] }, { pantangan: ["seafood"] })).toEqual([]);
  });

  it("gagal keras kalau kamus tidak punya kelompok pantangan itu", () => {
    expect(() => periksa({}, { pantangan: ["babi"] })).toThrow("babi");
  });

  it('menolak pantangan_lain seperti "jamur" di nama menu, bahan, atau langkah', () => {
    const tanpaJamur: Partial<KonteksRacik> = {
      pantangan_lain: ["jamur"],
      bahan: [
        { nama: "bayam", hampir_busuk: false },
        { nama: "jamur tiram", hampir_busuk: false },
      ],
    };
    expect(periksa({ nama_menu: "Tumis jamur bayam" }, tanpaJamur)).toEqual(["pantangan jamur: jamur"]);
    expect(periksa({ bahan: [bahan("jamur tiram")] }, tanpaJamur)).toEqual(["pantangan jamur: jamur"]);
    expect(periksa({ langkah: ["Masukkan irisan jamurnya lalu tumis."] }, tanpaJamur)).toEqual([
      "pantangan jamur: jamur",
    ]);
    expect(periksa({}, tanpaJamur)).toEqual([]);
  });
});

describe("kematangan (PRD B9 tes 5)", () => {
  const ayam = { bahan: [bahan("ayam")] };
  const alasan = ["kematangan: tidak ada petunjuk matang untuk ayam"];

  it.each([
    "Goreng ayam sampai kecokelatan.",
    "Tuang air matang, lalu rebus ayam.",
    "Masukkan nasi matang dan ayam.",
    "Masak ayam setengah matang.",
    "Masak ayam 1/2 matang.",
  ])("menolak ayam dengan langkah %j", (langkah) => {
    expect(periksa({ ...ayam, langkah: [langkah] })).toEqual(alasan);
  });

  it("menerima petunjuk matang yang jelas", () => {
    expect(periksa({ ...ayam, langkah: ["Tuang air matang.", "Masak sampai ayam matang."] })).toEqual([]);
  });

  it("tidak menganggap bayam sebagai ayam", () => {
    expect(periksa({ bahan: [bahan("bayam")], langkah: ["Rebus bayam sebentar."] })).toEqual([]);
  });
});
