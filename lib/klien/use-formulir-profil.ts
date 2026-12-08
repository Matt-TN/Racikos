"use client";

// Logika formulir profil untuk /profil-awal dan tab /profil (PRD C3.3, C6.6).
// Dipisah dari markup supaya tampilan bisa diganti saat DESIGN.md jadi.
import { useState, type FormEvent } from "react";
import type { Alat, Pantangan, Profil } from "../kontrak";
import { BAHAN_DASAR_BAWAAN, simpanProfil } from "./data-akun";
import { validasiIsianLainnya } from "./label";
import { useSesiRacik } from "./sesi-racik";

export type OpsiFormulirProfil = {
  profilAwal: Profil | null;
  setelahSimpan?: (profil: Profil) => void;
};

export type HasilFormulirProfil = {
  alat: Alat[];
  alatLain: string[];
  bukaAlatLain: boolean;
  inputAlatLain: string;
  galatAlatLain: string | null;
  pantangan: Pantangan[];
  pantanganLain: string[];
  bukaPantanganLain: boolean;
  inputPantanganLain: string;
  galatPantanganLain: string | null;
  bahanDasar: string[];
  sedangMenyimpan: boolean;
  pesanGalat: string | null;
  pesanSukses: string | null;
  bolehSimpan: boolean;
  alasanBelumBoleh: string | null;
  ubahAlat: (kode: Alat) => void;
  ubahBukaAlatLain: () => void;
  ubahInputAlatLain: (nilai: string) => void;
  tambahAlatLain: () => void;
  hapusAlatLain: (nama: string) => void;
  ubahPantangan: (kode: Pantangan) => void;
  ubahBukaPantanganLain: () => void;
  ubahInputPantanganLain: (nilai: string) => void;
  tambahPantanganLain: () => void;
  hapusPantanganLain: (nama: string) => void;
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
  const [alatLain, setAlatLain] = useState<string[]>(() =>
    profilAwal ? [...profilAwal.alat_lain] : [],
  );
  const [bukaAlatLain, setBukaAlatLain] = useState<boolean>(
    () => (profilAwal?.alat_lain.length ?? 0) > 0,
  );
  const [inputAlatLain, setInputAlatLain] = useState("");
  const [galatAlatLain, setGalatAlatLain] = useState<string | null>(null);

  const [pantangan, setPantangan] = useState<Pantangan[]>(() =>
    profilAwal ? [...profilAwal.pantangan] : [],
  );
  const [pantanganLain, setPantanganLain] = useState<string[]>(() =>
    profilAwal ? [...profilAwal.pantangan_lain] : [],
  );
  const [bukaPantanganLain, setBukaPantanganLain] = useState<boolean>(
    () => (profilAwal?.pantangan_lain.length ?? 0) > 0,
  );
  const [inputPantanganLain, setInputPantanganLain] = useState("");
  const [galatPantanganLain, setGalatPantanganLain] = useState<string | null>(null);

  const [bahanDasar, setBahanDasar] = useState<string[]>(() =>
    profilAwal ? [...profilAwal.bahan_dasar] : [...BAHAN_DASAR_BAWAAN],
  );
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);

  const totalAlat = alat.length + alatLain.length + (inputAlatLain.trim() ? 1 : 0);
  const alasanBelumBoleh = totalAlat === 0 ? "Pilih minimal satu alat masak dulu." : null;
  const bolehSimpan = totalAlat > 0 && !sedangMenyimpan;

  function ubahAlat(kode: Alat) {
    setAlat((lama) => tukarDaftar(lama, kode));
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahBukaAlatLain() {
    setBukaAlatLain((buka) => {
      if (buka) {
        setAlatLain([]);
        setInputAlatLain("");
        setGalatAlatLain(null);
      }
      return !buka;
    });
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahInputAlatLain(nilai: string) {
    setInputAlatLain(nilai);
    if (galatAlatLain) setGalatAlatLain(null);
  }

  function tambahAlatLain() {
    const cek = validasiIsianLainnya(inputAlatLain, alatLain, "alat");
    if (!cek.sah) {
      setGalatAlatLain(cek.pesan);
      return;
    }
    setAlatLain((lama) => [...lama, cek.nama]);
    setInputAlatLain("");
    setGalatAlatLain(null);
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function hapusAlatLain(nama: string) {
    setAlatLain((lama) => lama.filter((item) => item !== nama));
    setGalatAlatLain(null);
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahPantangan(kode: Pantangan) {
    setPantangan((lama) => tukarDaftar(lama, kode));
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahBukaPantanganLain() {
    setBukaPantanganLain((buka) => {
      if (buka) {
        setPantanganLain([]);
        setInputPantanganLain("");
        setGalatPantanganLain(null);
      }
      return !buka;
    });
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function ubahInputPantanganLain(nilai: string) {
    setInputPantanganLain(nilai);
    if (galatPantanganLain) setGalatPantanganLain(null);
  }

  function tambahPantanganLain() {
    const cek = validasiIsianLainnya(inputPantanganLain, pantanganLain, "pantangan");
    if (!cek.sah) {
      setGalatPantanganLain(cek.pesan);
      return;
    }
    setPantanganLain((lama) => [...lama, cek.nama]);
    setInputPantanganLain("");
    setGalatPantanganLain(null);
    setPesanGalat(null);
    setPesanSukses(null);
  }

  function hapusPantanganLain(nama: string) {
    setPantanganLain((lama) => lama.filter((item) => item !== nama));
    setGalatPantanganLain(null);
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
    // Isian yang sudah diketik tetapi belum ditekan Tambah ikut disimpan, supaya pantangan tidak hilang diam-diam.
    let alatLainFinal = alatLain;
    if (inputAlatLain.trim()) {
      const cek = validasiIsianLainnya(inputAlatLain, alatLain, "alat");
      if (!cek.sah) {
        setGalatAlatLain(cek.pesan);
        setPesanGalat("Cek lagi isian alat masak lainnya.");
        return;
      }
      alatLainFinal = [...alatLain, cek.nama];
    }
    let pantanganLainFinal = pantanganLain;
    if (inputPantanganLain.trim()) {
      const cek = validasiIsianLainnya(inputPantanganLain, pantanganLain, "pantangan");
      if (!cek.sah) {
        setGalatPantanganLain(cek.pesan);
        setPesanGalat("Cek lagi isian pantangan lainnya.");
        return;
      }
      pantanganLainFinal = [...pantanganLain, cek.nama];
    }
    if (alat.length + alatLainFinal.length === 0) {
      setPesanGalat("Pilih minimal satu alat masak dulu.");
      return;
    }

    setSedangMenyimpan(true);
    setPesanGalat(null);
    setPesanSukses(null);

    try {
      const tersimpan = await simpanProfil({
        alat,
        alat_lain: alatLainFinal,
        pantangan,
        pantangan_lain: pantanganLainFinal,
        bahan_dasar: bahanDasar,
      });
      // Hapus resep lama supaya perubahan alat/pantangan langsung dipakai di pencarian berikutnya (CATATAN.md).
      setHasilRacik(null);
      setAlatLain(tersimpan.alat_lain);
      setInputAlatLain("");
      setPantanganLain(tersimpan.pantangan_lain);
      setInputPantanganLain("");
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
    alatLain,
    bukaAlatLain,
    inputAlatLain,
    galatAlatLain,
    pantangan,
    pantanganLain,
    bukaPantanganLain,
    inputPantanganLain,
    galatPantanganLain,
    bahanDasar,
    sedangMenyimpan,
    pesanGalat,
    pesanSukses,
    bolehSimpan,
    alasanBelumBoleh,
    ubahAlat,
    ubahBukaAlatLain,
    ubahInputAlatLain,
    tambahAlatLain,
    hapusAlatLain,
    ubahPantangan,
    ubahBukaPantanganLain,
    ubahInputPantanganLain,
    tambahPantanganLain,
    hapusPantanganLain,
    ubahBahanDasar,
    kirim,
  };
}
