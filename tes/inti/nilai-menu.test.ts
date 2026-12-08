import { expect, it, vi } from "vitest";
import contoh from "../../contoh/racik-resep.json";
import { buatPenilaiMenu } from "../../lib/inti/nilai-menu";
import { ResepAI } from "../../lib/kontrak";

const resep = contoh.resep.map((r) => ResepAI.parse(r));
const signal = new AbortController().signal;

it("membuang resep yang dinilai tidak masuk akal", async () => {
  const panggilModel = vi.fn(async () => JSON.stringify({ penilaian: [{ nomor: 1, alasan: "", skor: 4 }, { nomor: 2, alasan: "", skor: 3 }] }));
  expect(await buatPenilaiMenu({ model: "m", panggilModel })(resep, signal)).toEqual([resep[0], ...resep.slice(2)]);
});

it("penilai gagal: semua resep tetap dipakai", async () => {
  const panggilModel = vi.fn().mockRejectedValue(Object.assign(new Error("sibuk"), { status: 503 }));
  expect(await buatPenilaiMenu({ model: "m", panggilModel })(resep, signal)).toEqual(resep);
});
