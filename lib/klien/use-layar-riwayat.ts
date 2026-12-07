"use client";

// Logika layar Riwayat: membaca riwayat masak dari Supabase lewat lib/klien/data-akun.ts (PRD C3.9, C6.6).
import { useCallback, useEffect, useState } from "react";
import { bacaRiwayat, type BarisRiwayat } from "./data-akun";

export type StatusLayarRiwayat = "memuat" | "siap" | "galat";

export function useLayarRiwayat() {
  const [status, setStatus] = useState<StatusLayarRiwayat>("memuat");
  const [daftar, setDaftar] = useState<BarisRiwayat[]>([]);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);

  const muatUlang = useCallback(async () => {
    setStatus("memuat");
    setPesanGalat(null);
    try {
      const hasil = await bacaRiwayat();
      setDaftar(hasil);
      setStatus("siap");
    } catch (err) {
      setPesanGalat(
        err instanceof Error
          ? err.message
          : "Gagal membaca riwayat masak. Cek koneksimu lalu coba lagi.",
      );
      setStatus("galat");
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    bacaRiwayat()
      .then((hasil) => {
        if (!aktif) return;
        setDaftar(hasil);
        setStatus("siap");
      })
      .catch((err) => {
        if (!aktif) return;
        setPesanGalat(
          err instanceof Error
            ? err.message
            : "Gagal membaca riwayat masak. Cek koneksimu lalu coba lagi.",
        );
        setStatus("galat");
      });
    return () => {
      aktif = false;
    };
  }, []);

  return {
    status,
    daftar,
    pesanGalat,
    muatUlang,
  };
}
