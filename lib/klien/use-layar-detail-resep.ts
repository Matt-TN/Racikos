"use client";

// Logika Layar 4: Detail resep, catat dipilih_pada, dan "Selesai masak" + rating (PRD C3.8, C5, C6.6).
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { catatResepDipilih, catatSelesaiMasak } from "./catatan-uji";
import { tambahRiwayat } from "./data-akun";
import { useSesiRacik } from "./sesi-racik";

export type StatusSelesaiMasak = "membaca" | "rating" | "menyimpan" | "tersimpan";

export function useLayarDetailResep(nomorResep: number | null) {
  const router = useRouter();
  const { sesi, pastikanIdRiwayat, mulaiSesiBaru } = useSesiRacik();

  const [statusMasak, setStatusMasak] = useState<StatusSelesaiMasak>("membaca");
  const [ratingDipilih, setRatingDipilih] = useState<number | null>(null);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [sudahAdaSebelumnya, setSudahAdaSebelumnya] = useState(false);
  const [pindah, setPindah] = useState(false);

  const refTercatatBuka = useRef<string>("");

  // Sesi baru masih kosong, jadi tampilkan "memuat" sampai Layar 1 terbuka
  const sesiSiap = Boolean(sesi.sesiId) && !pindah;
  const resep =
    nomorResep !== null && nomorResep >= 1 && sesi.hasilRacik
      ? (sesi.hasilRacik.resep[nomorResep - 1] ?? null)
      : null;

  // Catat dipilih_pada hanya jika belum pernah dicatat di sesi ini, SEBELUM pastikanIdRiwayat (CATATAN.md).
  useEffect(() => {
    if (!sesiSiap || !resep || nomorResep === null) return;
    const kunci = `${sesi.sesiId}-${nomorResep}`;
    if (refTercatatBuka.current === kunci) return;
    refTercatatBuka.current = kunci;

    if (!sesi.sudahCatatDipilih) {
      void catatResepDipilih(sesi.sesiId);
    }
    pastikanIdRiwayat(nomorResep);
  }, [sesiSiap, resep, nomorResep, sesi.sesiId, sesi.sudahCatatDipilih, pastikanIdRiwayat]);

  function bukaFormRating() {
    setPesanGalat(null);
    setStatusMasak("rating");
  }

  function batalRating() {
    setPesanGalat(null);
    setStatusMasak("membaca");
  }

  async function simpanSelesaiMasak(rating: number | null) {
    if (!resep || nomorResep === null || statusMasak === "menyimpan" || statusMasak === "tersimpan") {
      return;
    }

    setStatusMasak("menyimpan");
    setPesanGalat(null);

    try {
      const riwayatId =
        sesi.riwayatIdPerResep[String(nomorResep)] ?? pastikanIdRiwayat(nomorResep);

      const hasil = await tambahRiwayat({
        id: riwayatId,
        sesi_id: sesi.sesiId || null,
        nama_menu: resep.nama_menu,
        bahan_utama: resep.bahan_utama,
        jenis_masakan: resep.jenis_masakan,
        hampir_busuk_terpakai: resep.hampir_busuk_terpakai,
        rating,
      });

      void catatSelesaiMasak(sesi.sesiId);
      setSudahAdaSebelumnya(hasil.status === "sudah_tersimpan");
      setStatusMasak("tersimpan");
    } catch (err) {
      setPesanGalat(
        err instanceof Error ? err.message : "Gagal menyimpan riwayat masak. Coba lagi sebentar lagi.",
      );
      setStatusMasak("rating");
    }
  }

  function mulaiRacikLagi() {
    setPindah(true);
    mulaiSesiBaru();
    router.push("/racik");
  }

  return {
    sesiSiap,
    resep,
    statusMasak,
    ratingDipilih,
    pesanGalat,
    sudahAdaSebelumnya,
    setRatingDipilih,
    bukaFormRating,
    batalRating,
    simpanSelesaiMasak,
    mulaiRacikLagi,
  };
}
