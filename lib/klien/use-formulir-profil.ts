"use client";

// Logika formulir profil untuk /profil-awal dan tab /profil (PRD C3.3, C6.6).
// Dipisah dari markup supaya tampilan bisa diganti saat DESIGN.md jadi.
import { useState, type FormEvent } from "react";
import type { Alat, Pantangan, Profil } from "../kontrak";
import { BAHAN_DASAR_BAWAAN, simpanProfil } from "./data-akun";
import { useSesiRacik } from "./sesi-racik";

export type OpsiFormulirProfil = {
  profilAwal: Profil | null;
  setelahSimpan?: (profil: Profil) => void;
};

export type HasilFormulirProfil = {
  alat: Alat[];
  pantangan: Pantangan[];
  bahanDasar: string[];
  sedangMenyimpan: boolean;
  pesanGalat: string | null;
  pesanSukses: string | null;
  bolehSimpan: boolean;
  alasanBelumBoleh: string | null;
  ubahAlat: (kode: Alat) => void;
  ubahPantangan: (kode: Pantangan) => void;
  ubahBahanDasar: (nama: string) => void;
  kirim: (acara: FormEvent<HTMLFormElement>) => Promise<void>;
};

function tukarDaftar<T>(daftar: readonly T[], nilai: T): T[] {
  return daftar.includes(nilai) ? daftar.filter((item) => item !== nilai) : [...daftar, nilai];
}

export function useFormulirProfil({
  profilAwal,
  setelahSimpan,
}: OpsiFormulirProfil): HasilFormulirProfil {
  const { setHasilRacik, aturBahanDasar } = useSesiRacik();
  const [alat, setAlat] = useState<Alat[]>(() => (profilAwal ? [...profilAwal.alat] : []));
  const [pantangan, setPantangan] = useState<Pantangan[]>(() =>
    profilAwal ? [...profilAwal.pantangan] : [],
  );
  const [bahanDasar, setBahanDasar] = useState<string[]>(() =>
    profilAwal ? [...profilAwal.bahan_dasar] : [...BAHAN_DASAR_BAWAAN],
  );
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  const alasanBelumBoleh = alat.length === 0 ? "Pilih minimal satu alat masak dulu." : null;
  const bolehSimpan = alat.length > 0 && !sedangMenyimpan;

  function ubahAlat(kode: Alat) {
    setAlat((lama) => tukarDaftar(lama, kode));
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahPantangan(kode: Pantangan) {
    setPantangan((lama) => tukarDaftar(lama, kode));
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahBahanDasar(nama: string) {
    setBahanDasar((lama) => tukarDaftar(lama, nama));
    setPesanGalat(null);
    setPesanSukses(null);
  }

  async function kirim(acara: FormEvent<HTMLFormElement>) {
    acara.preventDefault();
    if (alat.length === 0) {
      setPesanGalat("Pilih minimal satu alat masak dulu.");
      return;
    }

    setSedangMenyimpan(true);
    setPesanGalat(null);
    setPesanSukses(null);

    try {
      const tersimpan = await simpanProfil({
        alat,
        pantangan,
        bahan_dasar: bahanDasar,
      });
      // Hapus resep lama supaya perubahan alat/pantangan langsung dipakai di pencarian berikutnya (CATATAN.md).
      setHasilRacik(null);
      aturBahanDasar(tersimpan.bahan_dasar);
      setPesanSukses("Profil tersimpan.");
      setelahSimpan?.(tersimpan);
    } catch (err) {
      setPesanGalat(
        err instanceof Error ? err.message : "Gagal menyimpan profil. Cek koneksimu lalu coba lagi.",
      );
    } finally {
      setSedangMenyimpan(false);
    }
  }

  return {
    alat,
    pantangan,
    bahanDasar,
    sedangMenyimpan,
    pesanGalat,
    pesanSukses,
    bolehSimpan,
    alasanBelumBoleh,
    ubahAlat,
    ubahPantangan,
    ubahBahanDasar,
    kirim,
  };
}
