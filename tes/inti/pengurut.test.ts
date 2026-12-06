import { expect, it } from "vitest";
import { ResepTampil, type ResepAI, type RiwayatRingkas } from "../../lib/kontrak";
import { urutkanResep } from "../../lib/inti/pengurut";

const sekarang = new Date("2026-12-06T12:00:00Z");
const alias = { telor: "telur" };
const konteks = {
  pantangan: ["seafood" as const],
  bahan: [
    { nama: "bayam", hampir_busuk: true },
    { nama: "telor", hampir_busuk: true },
    { nama: "nasi", hampir_busuk: false },
  ],
};

const resep = (nama_menu: string, ubah: Partial<ResepAI> = {}): ResepAI => ({
  nama_menu,
  waktu_menit: 10,
  porsi: 1,
  alat: ["teflon"],
  bahan: [{ nama: "nasi", takaran: "1 piring", sumber: "ada", menggantikan: null }],
  langkah: ["Masak sampai matang."],
  bahan_utama: "nasi",
  jenis_masakan: "nasi",
  ...ubah,
});
const ada = (nama: string) => ({ nama, takaran: "1", sumber: "ada" as const, menggantikan: null });
const pengganti = (nama: string) => ({ nama, takaran: "1", sumber: "pengganti" as const, menggantikan: "kaldu" });

const masak = (ubah: Partial<RiwayatRingkas>): RiwayatRingkas => ({
  nama_menu: "Menu lama",
  bahan_utama: "tahu",
  jenis_masakan: "rebus",
  rating: null,
  tanggal: "2026-12-05T12:00:00Z",
  ...ubah,
});

const urut = (daftar: ResepAI[], riwayat: RiwayatRingkas[] = []) =>
  urutkanResep(daftar, konteks, riwayat, alias, sekarang);
const namaDanSkor = (hasil: ResepTampil[]) => hasil.map((r) => [r.nama_menu, r.skor]);

it("kasus 1: skor dari bahan hampir busuk dan pengganti (PRD B9 tes 6)", () => {
  const hasil = urut([
    resep("A", { bahan: [ada("nasi"), pengganti("gula")] }), // 0 - 1 = -1
    resep("B", { bahan: [ada("bayam"), ada("telur")] }), //     2 × 2 = 4
    resep("C", { bahan: [ada("bayam"), pengganti("gula")] }), // 2 - 1 = 1
  ]);
  expect(namaDanSkor(hasil)).toEqual([["B", 4], ["C", 1], ["A", -1]]);
  expect(hasil[0].hampir_busuk_terpakai).toEqual(["bayam", "telur"]);
  expect(hasil[1].pengganti).toEqual([{ nama: "gula", menggantikan: "kaldu" }]);
  hasil.forEach((r) => expect(ResepTampil.safeParse(r).success).toBe(true));
});

it("kasus 2: resep yang mirip menu minggu ini selalu di belakang, walaupun skornya tertinggi", () => {
  const hasil = urut(
    [
      resep("Orak-arik telur!", { bahan: [ada("bayam"), ada("telur")], bahan_utama: "telur", jenis_masakan: "goreng" }), // 4
      resep("Sup telur", { bahan: [ada("telur")], bahan_utama: "telur", jenis_masakan: "sup" }), // 2
      resep("Nasi polos"), // 0
    ],
    [
      masak({ nama_menu: "orak-arik  TELOR" }), // nama sama setelah dibersihkan dan dinormalisasi
      masak({ bahan_utama: "telor", jenis_masakan: "sup", tanggal: "2026-11-29T12:00:00Z" }), // tepat 7 hari
      masak({ bahan_utama: "nasi", jenis_masakan: "nasi", tanggal: "2026-11-29T11:59:59Z" }), // lewat 7 hari
      masak({ bahan_utama: "nasi", jenis_masakan: "goreng" }), // jenis berbeda, jadi tidak mirip
    ],
  );
  expect(namaDanSkor(hasil)).toEqual([["Nasi polos", 0], ["Orak-arik telur!", 4], ["Sup telur", 2]]);
  expect(hasil.map((r) => r.mirip_minggu_ini)).toEqual([false, true, true]);
});

it("kasus 3: skor seri diurutkan dari waktu tercepat, lalu urutan masukan", () => {
  const daftar = [resep("A", { waktu_menit: 20 }), resep("B"), resep("C"), resep("D", { waktu_menit: 5 })];
  expect(urut(daftar).map((r) => r.nama_menu)).toEqual(["D", "B", "C", "A"]);
});
