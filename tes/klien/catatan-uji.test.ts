import { describe, expect, it, vi } from "vitest";
import contohRacik from "../../contoh/racik-resep.json";
import { JawabanRacik } from "../../lib/kontrak";
import {
  catatCariMenu,
  catatDaftarTampil,
  catatJalurFoto,
  catatJalurKetik,
  catatMulaiSesi,
  catatResepDipilih,
  catatResepTampil,
  catatSelesaiMasak,
  simpanCatatanSesi,
  type DataSesiRacik,
  type KlienCatatanUji,
} from "../../lib/klien/catatan-uji";

function buatKlienPalsu(hasil: { error: unknown } | Error = { error: null }) {
  const panggilan: { tabel: string; nilai: Record<string, unknown>; opsi?: { onConflict?: string } }[] =
    [];

  const klien: KlienCatatanUji = {
    from: (tabel) => ({
      upsert: async (nilai, opsi) => {
        panggilan.push({ tabel, nilai, opsi });
        if (hasil instanceof Error) {
          throw hasil;
        }
        return hasil;
      },
    }),
  };

  return { klien, panggilan };
}

describe("lib/klien/catatan-uji", () => {
  it("menulis ke tabel sesi_racik dengan onConflict id dan menyaring kolom terlarang", async () => {
    const { klien, panggilan } = buatKlienPalsu();

    const dataDenganFieldAsing = {
      id: "11111111-1111-4111-8111-111111111111",
      jalur: "foto",
      jumlah_foto: 2,
      foto: ["base64-rahasia"],
      nama_bahan: ["telur"],
      email: "contoh@example.com",
    } as unknown as DataSesiRacik;

    const ok = await simpanCatatanSesi(dataDenganFieldAsing, klien);

    expect(ok).toBe(true);
    expect(panggilan).toHaveLength(1);
    expect(panggilan[0]).toEqual({
      tabel: "sesi_racik",
      nilai: {
        id: "11111111-1111-4111-8111-111111111111",
        jalur: "foto",
        jumlah_foto: 2,
      },
      opsi: { onConflict: "id" },
    });
  });

  it("mengembalikan false tanpa melempar bila id kosong", async () => {
    const fromSpy = vi.fn();
    const klien = { from: fromSpy } as unknown as KlienCatatanUji;

    const ok = await simpanCatatanSesi({ id: "   " }, klien);
    expect(ok).toBe(false);
    expect(fromSpy).not.toHaveBeenCalled();
  });

  it("tidak pernah melempar galat saat Supabase mengembalikan error atau gagal jaringan", async () => {
    const gagalSupabase = buatKlienPalsu({ error: { message: "RLS ditolak" } });
    await expect(
      catatMulaiSesi("11111111-1111-4111-8111-111111111111", gagalSupabase.klien, "2026-12-07T01:00:00.000Z"),
    ).resolves.toBe(false);

    const gagalJaringan = buatKlienPalsu(new Error("offline"));
    await expect(
      catatSelesaiMasak("11111111-1111-4111-8111-111111111111", gagalJaringan.klien, "2026-12-07T01:05:00.000Z"),
    ).resolves.toBe(false);
  });

  it("helper per langkah mengirim kolom dan angka yang sesuai PRD C5", async () => {
    const { klien, panggilan } = buatKlienPalsu();
    const id = "22222222-2222-4222-8222-222222222222";
    const jawaban = JawabanRacik.parse(contohRacik);

    await catatMulaiSesi(id, klien, "2026-12-07T01:00:00.000Z");
    await catatJalurFoto(id, 3, klien);
    await catatJalurKetik(id, klien, "2026-12-07T01:00:05.000Z");
    await catatDaftarTampil(id, { bahanDikenali: 4, msKenali: 1234.6 }, klien, "2026-12-07T01:00:10.000Z");
    await catatCariMenu(
      id,
      { bahanDihapus: 1, bahanDitambah: 2, tandaBusukDiubah: 1 },
      klien,
      "2026-12-07T01:00:20.000Z",
    );
    await catatResepTampil(id, { jawaban, msRacik: 2450.2 }, klien, "2026-12-07T01:00:25.000Z");
    await catatResepDipilih(id, klien, "2026-12-07T01:00:30.000Z");
    await catatSelesaiMasak(id, klien, "2026-12-07T01:15:00.000Z");

    expect(panggilan.map((p) => p.nilai)).toEqual([
      { id, mulai_pada: "2026-12-07T01:00:00.000Z" },
      { id, jalur: "foto", jumlah_foto: 3 },
      { id, jalur: "ketik", jumlah_foto: 0, daftar_tampil_pada: "2026-12-07T01:00:05.000Z" },
      { id, bahan_dikenali: 4, ms_kenali: 1235, daftar_tampil_pada: "2026-12-07T01:00:10.000Z" },
      {
        id,
        bahan_dihapus: 1,
        bahan_ditambah: 2,
        tanda_busuk_diubah: 1,
        cari_menu_pada: "2026-12-07T01:00:20.000Z",
      },
      {
        id,
        resep_tampil_pada: "2026-12-07T01:00:25.000Z",
        resep_tampil: jawaban.resep.length,
        ditolak: jawaban.ditolak,
        percobaan: jawaban.percobaan,
        ms_racik: 2450,
        model_dipakai: jawaban.model_dipakai,
      },
      { id, dipilih_pada: "2026-12-07T01:00:30.000Z" },
      { id, selesai_masak_pada: "2026-12-07T01:15:00.000Z" },
    ]);
  });

  it("tidak mencatat nama bahan dari alasan penolakan (C5)", async () => {
    const { klien, panggilan } = buatKlienPalsu();
    const ditolak = [
      "alat: Microwave",
      "bahan tidak tersedia: kecap inggris",
      "pantangan Seafood: terasi",
      "kematangan: tidak ada petunjuk matang untuk ayam",
    ].map((alasan) => ({ alasan, jumlah: 1 }));
    await catatResepTampil("id", { jawaban: { ...JawabanRacik.parse(contohRacik), ditolak }, msRacik: 1 }, klien);

    expect(panggilan[0].nilai.ditolak).toEqual([
      { alasan: "alat: Microwave", jumlah: 1 },
      { alasan: "bahan tidak tersedia", jumlah: 1 },
      { alasan: "pantangan Seafood", jumlah: 1 },
      { alasan: "kematangan", jumlah: 1 },
    ]);
  });
});
