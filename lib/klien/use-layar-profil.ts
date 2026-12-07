"use client";

// Logika tab Profil: memuat profil, memperbarui, dan menghapus semua data pengguna (PRD C3.10, C6.6).
import { useCallback, useEffect, useState } from "react";
import type { Profil } from "../kontrak";
import { bacaProfil, hapusDataSaya } from "./data-akun";
import { useSesiRacik } from "./sesi-racik";

export type StatusMuatProfil = "memuat" | "siap" | "galat";
export type StatusHapusData = "awal" | "konfirmasi" | "menghapus" | "terhapus";

export function useLayarProfil() {
  const { resetSesi } = useSesiRacik();
  const [statusMuat, setStatusMuat] = useState<StatusMuatProfil>("memuat");
  const [profil, setProfil] = useState<Profil | null>(null);
  const [galatMuat, setGalatMuat] = useState<string | null>(null);
  const [statusHapus, setStatusHapus] = useState<StatusHapusData>("awal");
  const [galatHapus, setGalatHapus] = useState<string | null>(null);

  const muatProfil = useCallback(async () => {
    setStatusMuat("memuat");
    setGalatMuat(null);
    try {
      const hasil = await bacaProfil();
      setProfil(hasil);
      setStatusMuat("siap");
    } catch (err) {
      setGalatMuat(
        err instanceof Error ? err.message : "Gagal membaca profil. Cek koneksimu lalu coba lagi.",
      );
      setStatusMuat("galat");
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    bacaProfil()
      .then((hasil) => {
        if (!aktif) return;
        setProfil(hasil);
        setStatusMuat("siap");
      })
      .catch((err) => {
        if (!aktif) return;
        setGalatMuat(
          err instanceof Error
            ? err.message
            : "Gagal membaca profil. Cek koneksimu lalu coba lagi.",
        );
        setStatusMuat("galat");
      });
    return () => {
      aktif = false;
    };
  }, []);

  function bukaKonfirmasiHapus() {
    setGalatHapus(null);
    setStatusHapus("konfirmasi");
  }

  function batalHapus() {
    setGalatHapus(null);
    setStatusHapus("awal");
  }

  async function konfirmasiHapusData() {
    setStatusHapus("menghapus");
    setGalatHapus(null);
    try {
      await hapusDataSaya();
      resetSesi();
      setProfil(null);
      setStatusHapus("terhapus");
    } catch (err) {
      setGalatHapus(
        err instanceof Error ? err.message : "Gagal menghapus data. Cek koneksimu lalu coba lagi.",
      );
      setStatusHapus("konfirmasi");
    }
  }

  return {
    statusMuat,
    profil,
    setProfil,
    galatMuat,
    muatProfil,
    statusHapus,
    galatHapus,
    bukaKonfirmasiHapus,
    batalHapus,
    konfirmasiHapusData,
  };
}
