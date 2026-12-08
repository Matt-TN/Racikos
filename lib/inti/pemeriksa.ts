// Pemeriksa resep dengan aturan pasti, tanpa AI (B4).
import { ALAT, type Alat, type Pantangan, type PermintaanRacik, type Profil, type ResepAI } from "../kontrak";
import { bersihkanTeks, normalisasiNama, type AturanBahan } from "./normalisasi";

// Label A9 tanpa keterangan dalam kurung, seperti "alat: Microwave" di Lampiran 1
export const LABEL_ALAT: Record<Alat, string> = {
  rice_cooker: "Rice cooker",
  kompor: "Kompor",
  teflon: "Teflon atau wajan",
  panci: "Panci",
  air_fryer: "Air fryer",
  microwave: "Microwave",
};
export const LABEL_PANTANGAN: Record<Pantangan, string> = {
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

// Alat dan pantangan dari profil (termasuk isian lainnya), bahan dan bahan dasar yang tercentang dari permintaan
export type KonteksRacik = {
  alat: Profil["alat"];
  alat_lain?: Profil["alat_lain"];
  pantangan: Profil["pantangan"];
  pantangan_lain?: Profil["pantangan_lain"];
} & PermintaanRacik;

// Kata kunci dicari juga di dalam kata lain, supaya "ikannya", "bakmi", dan "Indomie" tertangkap.
// Akibatnya kata biasa ikut kena ("ikan" ada di "sajikan"). Hanya kata di daftar ini yang dibebaskan,
// dan hanya untuk kata kuncinya sendiri. Kata yang tidak terdaftar tetap ditolak, karena itu yang aman.
const KATA_AMAN: Record<string, string> = {
  ayam: "bayam",
  ebi: "lebih berlebih berlebihan kelebihan melebihi selebih terlebih lebihkan sebiji sebisa kebiruan kebiasaan",
  ham: "hampir hambar hamparkan champignon",
  ikan:
    "sajikan disajikan menyajikan matikan dimatikan mematikan pastikan dipastikan memastikan " +
    "gantikan digantikan menggantikan jadikan dijadikan menjadikan berikan diberikan memberikan " +
    "bagikan dibagikan hentikan dihentikan perhatikan diperhatikan memperhatikan rapikan dirapikan " +
    "sesuaikan disesuaikan menyesuaikan selesaikan kembalikan dikembalikan isikan diisikan " +
    "percikan balikan naikan",
  kemiri: "kemiringan",
  lele: "leleh meleleh lelehan lelehkan dilelehkan melelehkan pelelehan",
  mayo: "mayoritas",
  mete: "meter sentimeter milimeter diameter",
  mi:
    "minyak berminyak diminyaki tumis tumisan ditumis menumis microwave mikrowave kemiri cumi gurami " +
    "minimal minimum minum minuman diminum mineral micin mint mini miring miringkan dimiringkan " +
    "memiringkan mirin mirip amis alami semi umami kismis misal kami demi demikian minggu seminggu " +
    "mili mililiter milimeter aluminium alumunium premium vitamin memisahkan memiliki memilih minta mixer samin " +
    "memindahkan memipihkan memijat memilah memisah meminum penumisan permintaan kemiringan dominan ekonomis " +
    "seminimal meminimalkan",
  mirin: "miring miringkan dimiringkan memiringkan kemiringan",
  rum:
    "harum haruman keharuman mengharumkan harumkan rumput rumah rumahan serumah rumit serumpun " +
    "breadcrumb breadcrumbs drumstick",
  salmon: "salmonella",
  susu: "susun disusun menyusun susunan tersusun susut menyusut",
  tahu: "tahun tahunan setahun diketahui mengetahui",
  tempe: "tempel tempelkan menempel temperatur",
  teri: "terigu teriris terisi terima terik bakteri materi",
  trasi: "konsentrasi ilustrasi",
  tuna: "tunas",
};

// Huruf kecil tanpa aksen dan tanpa karakter tak terlihat; selain huruf menjadi spasi
function sederhanakan(teks: string): string {
  return teks
    .normalize("NFKD")
    .replace(/[\p{M}\p{Cf}]/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}]+/gu, " ")
    .trim();
}

function memuatKata(teks: string, kata: string): boolean {
  const kunci = sederhanakan(kata);
  // Kata kunci majemuk dicari tanpa spasi, jadi "kacangtanah" dan "saus-tiram" juga kena
  if (kunci.includes(" ")) return teks.replaceAll(" ", "").includes(kunci.replaceAll(" ", ""));
  const aman = KATA_AMAN[kunci]?.split(" ") ?? [];
  return teks
    .split(" ")
    .some((token) => token.includes(kunci) && !aman.includes(token) && !aman.includes(token.replace(/(nya|lah)$/, "")));
}

// Kata kunci pertama yang muncul di teks. Teks asli dan teks dengan alias sama-sama dicek,
// jadi "telornya" tertangkap dan alias tidak bisa menghilangkan kata terlarang.
function temukanKata(teks: string, kataKunci: string[], alias: AturanBahan["alias"]): string | undefined {
  const asli = sederhanakan(teks);
  const denganAlias = Object.entries(alias).reduce((hasil, [dari, ke]) => hasil.replaceAll(dari, ke), asli);
  return kataKunci.find((kata) => memuatKata(asli, kata) || memuatKata(denganAlias, kata));
}

function cekStruktur(resep: ResepAI): string[] {
  const alasan: string[] = [];
  if (resep.porsi !== 1) alasan.push("struktur: porsi harus 1");
  if (resep.langkah.length < 1 || resep.langkah.length > 10) alasan.push("struktur: langkah harus 1 sampai 10");
  if (resep.bahan.length < 1) alasan.push("struktur: tidak ada bahan");
  return alasan;
}

// Sebutan alat di langkah. Hanya nama yang jelas; "goreng" atau "api sedang" tidak dihitung.
const SEBUTAN_ALAT: Record<Alat, string[]> = {
  rice_cooker: ["rice cooker", "magic com"],
  kompor: ["kompor"],
  teflon: ["teflon", "wajan"],
  panci: ["panci"],
  air_fryer: ["air fryer"],
  microwave: ["microwave", "mikrowave"],
};

// Mengembalikan nama alat dari alat_lain yang benar-benar disebut di langkah resep.
export function alatLainDiLangkah(langkah: readonly string[], alatLain: readonly string[]): string[] {
  if (alatLain.length === 0) return [];
  const langkahBersih = langkah.map((teks) => sederhanakan(teks));
  return alatLain.filter((namaAlat) => {
    const kunci = sederhanakan(namaAlat);
    if (!kunci) return false;
    return langkahBersih.some((teks) => {
      const target =
        kunci === "oven" ? teks.replace(/mi[ck]rowave oven|oven mi[ck]rowave/g, "") : teks;
      return memuatKata(target, namaAlat);
    });
  });
}

function cekAlat(resep: ResepAI, konteks: KonteksRacik): string[] {
  const alatLain = konteks.alat_lain ?? [];
  // Wadah di dalam rice cooker bukan panci, jadi "panci rice cooker" dibaca sebagai "rice cooker"
  const langkah = resep.langkah.map((teks) =>
    sederhanakan(teks).replace(/panci (bagian )?(dalam )?(?=rice ?cooker|magic ?com)/g, ""),
  );
  // "wajan" atau "kompor portable" di alat_lain berarti teflon atau kompor dimiliki
  const dimiliki = (alat: Alat) =>
    konteks.alat.includes(alat) ||
    alatLain.some((nama) => SEBUTAN_ALAT[alat].some((sebutan) => memuatKata(sederhanakan(nama), sebutan)));
  const alasan = ALAT.filter(
    (alat) =>
      !dimiliki(alat) &&
      (resep.alat.includes(alat) ||
        langkah.some((teks) => SEBUTAN_ALAT[alat].some((sebutan) => memuatKata(teks, sebutan)))),
  ).map((alat) => `alat: ${LABEL_ALAT[alat]}`);

  // Nilai "lainnya" hanya sah kalau profil punya alat_lain dan alatnya disebut di langkah.
  if (resep.alat.includes("lainnya") && alatLainDiLangkah(resep.langkah, alatLain).length === 0) {
    alasan.push("alat: Lainnya");
  }

  // Oven dilarang kecuali ada di alat_lain profil. "Microwave oven" adalah microwave.
  const punyaOven = alatLain.some((nama) => memuatKata(sederhanakan(nama), "oven"));
  const pakaiOven =
    !punyaOven &&
    langkah.some((teks) => teks.replace(/mi[ck]rowave oven|oven mi[ck]rowave/g, "").includes("oven"));
  return pakaiOven ? [...alasan, "alat: Oven"] : alasan;
}

function cekKetersediaan(resep: ResepAI, konteks: KonteksRacik, alias: AturanBahan["alias"]): string[] {
  const air = ["air", "air matang"]; // selalu tersedia
  const ada = konteks.bahan.map((bahan) => normalisasiNama(bahan.nama, alias));
  const dasar = konteks.bahan_dasar.map((nama) => normalisasiNama(nama, alias));
  const tersedia = {
    ada: [...air, ...ada],
    dasar: [...air, ...dasar],
    pengganti: [...air, ...ada, ...dasar],
  };
  return resep.bahan
    .filter(
      (bahan) =>
        !tersedia[bahan.sumber].includes(normalisasiNama(bahan.nama, alias)) ||
        (bahan.sumber === "pengganti" && !bahan.menggantikan?.trim()),
    )
    // Nama dari AI dibersihkan, karena alasan dikirim lagi ke AI saat membuat ulang (B7)
    .map((bahan) => `bahan tidak tersedia: ${bersihkanTeks(bahan.nama, 40)}`);
}

function cekPantangan(resep: ResepAI, konteks: KonteksRacik, aturan: AturanBahan): string[] {
  // "menggantikan" sengaja tidak dicek: isinya bahan yang justru tidak dipakai
  const semuaTeks = [
    resep.nama_menu,
    resep.bahan_utama,
    ...resep.bahan.flatMap((bahan) => [bahan.nama, bahan.takaran]),
    ...resep.langkah,
  ];
  const alasanBawaan = konteks.pantangan.flatMap((pantangan) => {
    const kataKunci = aturan.kamus_alergen
      .filter((entri) => entri.kelompok === pantangan)
      .flatMap((entri) => entri.kata_kunci);
    // Tanpa kata kunci, semua resep akan lolos. Lebih baik gagal daripada mengaku sudah dicek.
    if (kataKunci.length === 0) throw new Error(`Kamus alergen tidak punya kata kunci untuk ${pantangan}`);
    for (const teks of semuaTeks) {
      const kata = temukanKata(teks, kataKunci, aturan.alias);
      if (kata) return [`pantangan ${LABEL_PANTANGAN[pantangan]}: ${kata}`];
    }
    return [];
  });

  // Aturan pasti untuk pantangan_lain: tolak kalau kata itu muncul di nama menu, bahan, atau langkah.
  const alasanLain = (konteks.pantangan_lain ?? []).flatMap((pantangan) => {
    for (const teks of semuaTeks) {
      const kata = temukanKata(teks, [pantangan], aturan.alias);
      if (kata) {
        const rapi = bersihkanTeks(pantangan, 40);
        return [`pantangan ${rapi}: ${bersihkanTeks(kata, 40)}`];
      }
    }
    return [];
  });

  return [...alasanBawaan, ...alasanLain];
}

// "Matang" di frasa ini bukan petunjuk bahwa bahan hewaninya sudah matang
const BUKAN_PETUNJUK_MATANG = /(air|nasi|setengah|hampir|terlalu|kurang|belum|tidak|½|\d\/\d)[\s-]+matang/g;

function cekKematangan(resep: ResepAI, aturan: AturanBahan): string[] {
  const hewani = resep.bahan.find((bahan) => temukanKata(bahan.nama, aturan.bahan_hewani, aturan.alias));
  // shortcut: "tomat matang" masih dihitung sebagai petunjuk, perketat kalau muncul di uji M3
  const adaPetunjuk = resep.langkah.some((langkah) =>
    langkah.toLowerCase().replace(BUKAN_PETUNJUK_MATANG, "").includes("matang"),
  );
  if (!hewani || adaPetunjuk) return [];
  return [`kematangan: tidak ada petunjuk matang untuk ${bersihkanTeks(hewani.nama, 40)}`];
}

// Mengembalikan semua alasan penolakan. Daftar kosong berarti resep lolos.
export function periksaResep(resep: ResepAI, konteks: KonteksRacik, aturan: AturanBahan): string[] {
  return [
    ...cekStruktur(resep),
    ...cekAlat(resep, konteks),
    ...cekKetersediaan(resep, konteks, aturan.alias),
    ...cekPantangan(resep, konteks, aturan),
    ...cekKematangan(resep, aturan),
  ];
}
