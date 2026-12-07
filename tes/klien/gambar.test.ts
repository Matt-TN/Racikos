import { afterEach, describe, expect, it, vi } from "vitest";
import {
  KUALITAS_JPEG,
  PESAN_FOTO_TIDAK_TERBACA,
  SISI_TERPANJANG_PX,
  ekstrakBase64DataUrl,
  hitungUkuranBaru,
  lepasPratinjauFoto,
  perkecilFotoKeBase64,
  siapkanFotoUntukApi,
  type KonverterFoto,
} from "../../lib/klien/gambar";

function buatBerkasPalsu(nama: string, isi = "data"): Blob {
  const blob = new Blob([isi], { type: "image/jpeg" });
  Object.defineProperty(blob, "name", { value: nama });
  return blob;
}

const documentAsli = globalThis.document;
const createImageBitmapAsli = globalThis.createImageBitmap;

afterEach(() => {
  if (documentAsli === undefined) {
    Reflect.deleteProperty(globalThis, "document");
  } else {
    Object.defineProperty(globalThis, "document", { value: documentAsli, configurable: true });
  }

  if (createImageBitmapAsli === undefined) {
    Reflect.deleteProperty(globalThis, "createImageBitmap");
  } else {
    Object.defineProperty(globalThis, "createImageBitmap", {
      value: createImageBitmapAsli,
      configurable: true,
    });
  }
});

describe("lib/klien/gambar", () => {
  it("menghitung ukuran baru dengan sisi terpanjang 1280 px tanpa memperbesar foto kecil", () => {
    expect(hitungUkuranBaru(4000, 3000)).toEqual({ lebar: 1280, tinggi: 960 });
    expect(hitungUkuranBaru(2000, 4000)).toEqual({ lebar: 640, tinggi: 1280 });
    expect(hitungUkuranBaru(800, 600)).toEqual({ lebar: 800, tinggi: 600 });
    expect(() => hitungUkuranBaru(0, 100)).toThrow();
  });

  it("mengekstrak bagian base64 dari data URL dan menolak format tidak sah", () => {
    expect(ekstrakBase64DataUrl("data:image/jpeg;base64,YWJjMTIz")).toBe("YWJjMTIz");
    expect(() => ekstrakBase64DataUrl("bukan-data-url")).toThrow();
  });

  it("melepas semua URL pratinjau dan tetap aman bila revoke melempar galat", () => {
    const dilepas: string[] = [];
    lepasPratinjauFoto(["blob:a", "", "blob:b", "blob:c"], (url) => {
      if (url === "blob:b") throw new Error("sudah dilepas");
      dilepas.push(url);
    });

    expect(dilepas).toEqual(["blob:a", "blob:c"]);
  });

  it("menolak lebih dari 5 foto sekali kirim", async () => {
    const enamFoto = Array.from({ length: 6 }, (_, i) => buatBerkasPalsu(`f${i}.jpg`));
    await expect(siapkanFotoUntukApi(enamFoto)).rejects.toThrow(/Maksimal 5 foto/);
  });

  it("melaporkan foto tidak terbaca (misal HEIC) dan tetap memproses foto lainnya", async () => {
    const fotoBagus = buatBerkasPalsu("telur.jpg", "ok");
    const fotoHeic = buatBerkasPalsu("sayur.heic", "heic");

    const konverter: KonverterFoto = vi.fn(async (berkas, opsi) => {
      expect(opsi).toEqual({ sisiTerpanjang: SISI_TERPANJANG_PX, kualitas: KUALITAS_JPEG });
      if ((berkas as { name?: string }).name === "sayur.heic") {
        throw new Error("decode gagal");
      }
      return "AAAA";
    });

    const hasil = await siapkanFotoUntukApi([fotoBagus, fotoHeic], { konverter });

    expect(hasil.foto).toEqual([{ data_base64: "AAAA", mime: "image/jpeg" }]);
    expect(hasil.gagal).toEqual([{ nama: "sayur.heic", pesan: PESAN_FOTO_TIDAK_TERBACA }]);
    expect(hasil.melebihiBatas).toBe(false);
    expect(hasil.totalByte).toBe(4);
  });

  it("menurunkan kualitas bertahap bila total base64 melewati batas 4 MB", async () => {
    const berkas = [buatBerkasPalsu("1.jpg"), buatBerkasPalsu("2.jpg")];
    const panggilanKualitas: number[] = [];

    const konverter: KonverterFoto = vi.fn(async (_berkas, opsi) => {
      panggilanKualitas.push(opsi.kualitas);
      // Di kualitas awal 0,7 hasil 700 byte per foto (total 1400 > batas 1000).
      // Di kualitas cadangan 0,55 hasil 400 byte per foto (total 800 <= 1000).
      return opsi.kualitas >= 0.7 ? "a".repeat(700) : "b".repeat(400);
    });

    const hasil = await siapkanFotoUntukApi(berkas, {
      konverter,
      batasTotalByte: 1000,
    });

    expect(hasil.melebihiBatas).toBe(false);
    expect(hasil.totalByte).toBe(800);
    expect(panggilanKualitas).toContain(0.7);
    expect(panggilanKualitas).toContain(0.55);
  });

  it("menandai melebihiBatas bila kompresi terendah masih melewati batas", async () => {
    const konverter: KonverterFoto = vi.fn(async () => "x".repeat(600));

    const hasil = await siapkanFotoUntukApi([buatBerkasPalsu("besar.jpg")], {
      konverter,
      batasTotalByte: 500,
    });

    expect(hasil.melebihiBatas).toBe(true);
    expect(hasil.pesanBatas).toBeTruthy();
    expect(hasil.pesanBatas).not.toContain("—");
  });

  it("menggambar ke canvas 1280 px kualitas 0,7 lalu melepas bitmap dan ukuran canvas", async () => {
    const closeBitmap = vi.fn();
    const fillRect = vi.fn();
    const drawImage = vi.fn();
    const toDataURL = vi.fn(() => "data:image/jpeg;base64,aGFzaWw=");

    const canvasPalsu = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({
        fillStyle: "",
        fillRect,
        drawImage,
      })),
      toDataURL,
    };

    Object.defineProperty(globalThis, "document", {
      value: { createElement: vi.fn(() => canvasPalsu) },
      configurable: true,
    });
    Object.defineProperty(globalThis, "createImageBitmap", {
      value: vi.fn(async () => ({ width: 2560, height: 1280, close: closeBitmap })),
      configurable: true,
    });

    const base64 = await perkecilFotoKeBase64(buatBerkasPalsu("rak.jpg"));

    expect(base64).toBe("aGFzaWw=");
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1280, 640);
    expect(toDataURL).toHaveBeenCalledWith("image/jpeg", 0.7);
    expect(closeBitmap).toHaveBeenCalledTimes(1);
    expect(canvasPalsu.width).toBe(0);
    expect(canvasPalsu.height).toBe(0);
  });
});
