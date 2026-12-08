"use client";

// Logika Proses meracik dan Layar 3: Pilihan menu (PRD C3.6, C3.7, C5, C6.6).
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GalatApi, panggilRacikResep } from "./api";
import { catatResepTampil } from "./catatan-uji";
import { useSesiRacik } from "./sesi-racik";

export type StatusLayarPilihan =
  | "menunggu_sesi"
  | "bahan_belum_siap"
  | "memproses"
  | "hasil"
  | "galat"
  | "sesi_habis";

export function useLayarPilihan() {
  const router = useRouter();
  const { sesi, bahanFinal, belumYakin, setHasilRacik, mulaiSesiBaru } = useSesiRacik();

  const [tahap, setTahap] = useState("Meracik resep");
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [sesiHabis, setSesiHabis] = useState(false);
  const [percobaanUlang, setPercobaanUlang] = useState(0);
  const [pindah, setPindah] = useState(false);

  // Sesi baru masih kosong, jadi tampilkan "memuat" sampai Layar 1 terbuka
  const sesiSiap = Boolean(sesi.sesiId) && !pindah;
  const bahanSiap = bahanFinal.length > 0 && belumYakin === 0;
  const perluPanggil =
    sesiSiap && bahanSiap && sesi.hasilRacik === null && !pesanGalat && !sesiHabis;

  useEffect(() => {
    if (!perluPanggil) return;

    const controller = new AbortController();
    const timerTahap = setTimeout(() => {
      setTahap("Mengecek alat dan pantangan");
    }, 2500);

    const mulai = performance.now();

    // Selalu kirim bahan_dasar dari sesi.bahanDasarDipakai (CATATAN.md).
    panggilRacikResep(
      {
        bahan: bahanFinal,
        bahan_dasar: sesi.bahanDasarDipakai,
        selera: sesi.selera,
      },
      { signal: controller.signal },
    )
      .then((jawaban) => {
        if (controller.signal.aborted) return;
        const msRacik = performance.now() - mulai;
        setPesanGalat(null);
        setSesiHabis(false);
        setHasilRacik(jawaban);
        void catatResepTampil(sesi.sesiId, { jawaban, msRacik });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof GalatApi && err.kode === "BELUM_MASUK") {
          setSesiHabis(true);
          setPesanGalat(err.message);
          router.replace("/masuk");
          return;
        }
        setPesanGalat(
          err instanceof Error ? err.message : "Gagal meracik resep. Coba lagi sebentar lagi.",
        );
      })
      .finally(() => {
        clearTimeout(timerTahap);
      });

    return () => {
      controller.abort();
      clearTimeout(timerTahap);
    };
  }, [
    perluPanggil,
    percobaanUlang,
    bahanFinal,
    sesi.bahanDasarDipakai,
    sesi.selera,
    sesi.sesiId,
    setHasilRacik,
    router,
  ]);

  let status: StatusLayarPilihan;
  if (!sesiSiap) {
    status = "menunggu_sesi";
  } else if (sesi.hasilRacik !== null) {
    status = "hasil";
  } else if (!bahanSiap) {
    status = "bahan_belum_siap";
  } else if (sesiHabis) {
    status = "sesi_habis";
  } else if (pesanGalat) {
    status = "galat";
  } else {
    status = "memproses";
  }

  function cobaLagi() {
    setTahap("Meracik resep");
    setPesanGalat(null);
    setSesiHabis(false);
    setHasilRacik(null);
    setPercobaanUlang((n) => n + 1);
  }

  function mulaiRacikBaru() {
    setPindah(true);
    mulaiSesiBaru();
    router.push("/racik");
  }

  return {
    status,
    tahap,
    pesanGalat,
    belumYakin,
    hasilRacik: sesi.hasilRacik,
    cobaLagi,
    mulaiRacikBaru,
  };
}
