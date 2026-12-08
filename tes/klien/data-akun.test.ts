import { describe, expect, it, vi } from "vitest";
import {
  BAHAN_DASAR_BAWAAN,
  bacaProfil,
  bacaRiwayat,
  hapusDataSaya,
  simpanProfil,
  tambahRiwayat,
  type KlienDataAkun,
  type KlienHapusData,
  type MasukanRiwayat,
} from "../../lib/klien/data-akun";

type ResponsPalsu = {
  maybeSingle?: { data: unknown; error: { code?: string; message?: string } | null };
  limit?: { data: unknown[] | null; error: { code?: string; message?: string } | null };
  upsert?: { error: { code?: string; message?: string } | null };
  insert?: { error: { code?: string; message?: string } | null };
};

function buatKlienPalsu(respons: ResponsPalsu = {}) {
  const catatan = {
    tabel: [] as string[],
    upsert: [] as { nilai: Record<string, unknown>; opsi?: { onConflict?: string } }[],
    insert: [] as Record<string, unknown>[],
    order: [] as { kolom: string; ascending?: boolean }[],
    limit: [] as number[],
  };

  const klien: KlienDataAkun = {
    from: (tabel) => {
      catatan.tabel.push(tabel);
      return {
        select: () => ({
          maybeSingle: async () => respons.maybeSingle ?? { data: null, error: null },
          order: (kolom, opsi) => {
            catatan.order.push({ kolom, ascending: opsi?.ascending });
            return {
              limit: async (jumlah) => {
                catatan.limit.push(jumlah);
                return respons.limit ?? { data: [], error: null };
              },
            };
          },
        }),
        upsert: async (nilai, opsi) => {
          catatan.upsert.push({ nilai, opsi });
          return respons.upsert ?? { error: null };
        },
        insert: async (nilai) => {
          catatan.insert.push(nilai);
          return respons.insert ?? { error: null };
        },
      };
    },
  };

  return { klien, catatan };
}

const masukanRiwayatSah: MasukanRiwayat = {
  id: "11111111-1111-4111-8111-111111111111",
  sesi_id: "22222222-2222-4222-8222-222222222222",
  nama_menu: "Telur Orak Arik Sawi",
  bahan_utama: "telur",
  jenis_masakan: "tumis",
  hampir_busuk_terpakai: ["sawi"],
  rating: 4,
};

describe("lib/klien/data-akun", () => {
  it("membaca profil yang sah, mengembalikan null bila kosong, dan melempar saat galat", async () => {
    const ada = buatKlienPalsu({
      maybeSingle: {
        data: {
          alat: ["rice_cooker"],
          pantangan: ["babi"],
          bahan_dasar: [...BAHAN_DASAR_BAWAAN],
        },
        error: null,
      },
    });
    expect(await bacaProfil(ada.klien)).toEqual({
      alat: ["rice_cooker"],
      alat_lain: [],
      pantangan: ["babi"],
      pantangan_lain: [],
      bahan_dasar: [...BAHAN_DASAR_BAWAAN],
    });
    expect(ada.catatan.tabel).toEqual(["profil"]);

    const kosong = buatKlienPalsu({ maybeSingle: { data: null, error: null } });
    expect(await bacaProfil(kosong.klien)).toBeNull();

    const rusak = buatKlienPalsu({ maybeSingle: { data: { alat: [] }, error: null } });
    expect(await bacaProfil(rusak.klien)).toBeNull();

    const galat = buatKlienPalsu({
      maybeSingle: { data: null, error: { message: "network" } },
    });
    await expect(bacaProfil(galat.klien)).rejects.toThrow(/Gagal membaca profil/);
  });

  it("memvalidasi dan menyimpan profil dengan upsert onConflict user_id", async () => {
    const { klien, catatan } = buatKlienPalsu();
    const profil = {
      alat: ["kompor", "teflon"] as ("kompor" | "teflon")[],
      pantangan: ["seafood"] as ("seafood")[],
      bahan_dasar: ["garam", "minyak goreng"],
    };

    const tersimpan = await simpanProfil(profil, klien);
    expect(tersimpan).toEqual({ ...profil, alat_lain: [], pantangan_lain: [] });
    expect(catatan.upsert).toHaveLength(1);
    expect(catatan.upsert[0].opsi).toEqual({ onConflict: "user_id" });
    expect(catatan.upsert[0].nilai).toMatchObject({
      alat: ["kompor", "teflon"],
      alat_lain: [],
      pantangan: ["seafood"],
      pantangan_lain: [],
      bahan_dasar: ["garam", "minyak goreng"],
    });
    expect(typeof catatan.upsert[0].nilai.diubah_pada).toBe("string");

    // Alat kosong ditolak sebelum menyentuh Supabase.
    const fromSpy = vi.fn();
    await expect(
      simpanProfil({ alat: [], pantangan: [], bahan_dasar: [] }, { from: fromSpy } as unknown as KlienDataAkun),
    ).rejects.toThrow(/minimal satu alat masak/);
    expect(fromSpy).not.toHaveBeenCalled();

    const gagal = buatKlienPalsu({ upsert: { error: { message: "rls" } } });
    await expect(simpanProfil(profil, gagal.klien)).rejects.toThrow(/Gagal menyimpan profil/);
  });

  it("membaca riwayat urut terbaru di atas dan melewati baris yang rusak", async () => {
    const { klien, catatan } = buatKlienPalsu({
      limit: {
        data: [
          {
            id: "11111111-1111-4111-8111-111111111111",
            sesi_id: null,
            dimasak_pada: "2026-12-07T01:00:00.000Z",
            nama_menu: "Nasi Telur Kecap",
            bahan_utama: "telur",
            jenis_masakan: "kukus",
            hampir_busuk_terpakai: [],
            rating: 5,
          },
          { id: "baris-rusak", rating: 99 },
        ],
        error: null,
      },
    });

    const daftar = await bacaRiwayat(klien, 20);
    expect(daftar).toHaveLength(1);
    expect(daftar[0].nama_menu).toBe("Nasi Telur Kecap");
    expect(catatan.order).toEqual([{ kolom: "dimasak_pada", ascending: false }]);
    expect(catatan.limit).toEqual([20]);

    const galat = buatKlienPalsu({ limit: { data: null, error: { message: "err" } } });
    await expect(bacaRiwayat(galat.klien)).rejects.toThrow(/Gagal membaca riwayat/);
  });

  it("menambah riwayat dan menganggap id duplikat (23505) sudah tersimpan", async () => {
    const baru = buatKlienPalsu({ insert: { error: null } });
    expect(await tambahRiwayat(masukanRiwayatSah, baru.klien)).toEqual({ status: "tersimpan" });
    expect(baru.catatan.insert[0]).toMatchObject({
      id: masukanRiwayatSah.id,
      nama_menu: "Telur Orak Arik Sawi",
      rating: 4,
    });

    const duplikat = buatKlienPalsu({
      insert: { error: { code: "23505", message: "duplicate key value violates unique constraint" } },
    });
    expect(await tambahRiwayat(masukanRiwayatSah, duplikat.klien)).toEqual({
      status: "sudah_tersimpan",
    });

    const galatLain = buatKlienPalsu({
      insert: { error: { code: "42501", message: "permission denied" } },
    });
    await expect(tambahRiwayat(masukanRiwayatSah, galatLain.klien)).rejects.toThrow(
      /Gagal menyimpan riwayat/,
    );

    const fromSpy = vi.fn();
    await expect(
      tambahRiwayat(
        { ...masukanRiwayatSah, rating: 6 },
        { from: fromSpy } as unknown as KlienDataAkun,
      ),
    ).rejects.toThrow(/tidak valid/);
    expect(fromSpy).not.toHaveBeenCalled();
  });

  it("menghapus riwayat, sesi_racik, dan profil milik pengguna saat hapusDataSaya dipanggil", async () => {
    const dihapus: { tabel: string; kolom: string; nilai: string }[] = [];
    const klien: KlienHapusData = {
      auth: {
        getUser: async () => ({ data: { user: { id: "user-123" } }, error: null }),
      },
      from: (tabel) => ({
        delete: () => ({
          eq: async (kolom, nilai) => {
            dihapus.push({ tabel, kolom, nilai });
            return { error: null };
          },
        }),
      }),
    };

    await hapusDataSaya(klien);
    expect(dihapus).toEqual([
      { tabel: "riwayat", kolom: "user_id", nilai: "user-123" },
      { tabel: "sesi_racik", kolom: "user_id", nilai: "user-123" },
      { tabel: "profil", kolom: "user_id", nilai: "user-123" },
    ]);

    const tanpaSesi: KlienHapusData = {
      auth: {
        getUser: async () => ({ data: { user: null }, error: null }),
      },
      from: () => ({
        delete: () => ({
          eq: async () => ({ error: null }),
        }),
      }),
    };
    await expect(hapusDataSaya(tanpaSesi)).rejects.toThrow(/Sesi masukmu sudah habis/);

    const gagalHapus: KlienHapusData = {
      auth: {
        getUser: async () => ({ data: { user: { id: "user-123" } }, error: null }),
      },
      from: (tabel) => ({
        delete: () => ({
          eq: async () => ({ error: tabel === "sesi_racik" ? { message: "err" } : null }),
        }),
      }),
    };
    await expect(hapusDataSaya(gagalHapus)).rejects.toThrow(/Gagal menghapus data/);
  });
});
