"use client";

// Logika Layar 1: pilih 1 sampai 5 foto dari kamera/galeri, perkecil, kirim ke /api/kenali-bahan,
// lepas semua foto dari memori, atau pilih jalur "Ketik bahan saja" (PRD C3.4, C5, C6.6).
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GalatApi, panggilKenaliBahan, type KodeGalatApi } from "./api";
import { catatDaftarTampil, catatJalurFoto, catatJalurKetik, catatMulaiSesi } from "./catatan-uji";
import {
  MAKS_FOTO,
  lepasPratinjauFoto,
  siapkanFotoUntukApi,
  type FotoGagal,
} from "./gambar";
import { buatId, perluSesiBaru, useSesiRacik } from "./sesi-racik";

export type FotoDipilih = {
  id: string;
  berkas: File;
  nama: string;
  urlPratinjau: string;
};

export function useLayarFoto(bahanDasarProfil: readonly string[]) {
  const router = useRouter();
  const { sesi, mulaiSesiBaru, aturJalur, setHasilKenali, aturBahanDasar } = useSesiRacik();

  const [daftarFoto, setDaftarFoto] = useState<FotoDipilih[]>([]);
  const [sedangMengenali, setSedangMengenali] = useState(false);
  const [fotoGagal, setFotoGagal] = useState<FotoGagal[]>([]);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [kodeGalat, setKodeGalat] = useState<KodeGalatApi | null>(null);
  const [peringatanBatas, setPeringatanBatas] = useState<string | null>(null);

  const refUrlAktif = useRef<string[]>([]);
  const refSesiTercatat = useRef<string>("");
  const refDibukaPada = useRef<string | undefined>(undefined);
  const refBatal = useRef<AbortController | null>(null);

  // Simpan daftar URL pratinjau aktif agar bisa dilepas penuh saat halaman ditinggalkan.
  useEffect(() => {
    refUrlAktif.current = daftarFoto.map((item) => item.urlPratinjau);
  }, [daftarFoto]);

  useEffect(() => {
    refDibukaPada.current = new Date().toISOString();
    return () => {
      // Jawaban yang datang setelah layar ditinggalkan tidak boleh menimpa daftar atau memindahkan halaman
      refBatal.current?.abort();
      lepasPratinjauFoto(refUrlAktif.current);
      refUrlAktif.current = [];
    };
  }, []);

  // Catat mulai_pada sekali untuk sesi baru saat Layar 1 dibuka di browser (PRD C5).
  useEffect(() => {
    if (!sesi.sesiId) return;
    if (sesi.jalur !== null) return;
    if (refSesiTercatat.current === sesi.sesiId) return;
    refSesiTercatat.current = sesi.sesiId;
    void catatMulaiSesi(sesi.sesiId);
  }, [sesi.sesiId, sesi.jalur]);

  function lepasSemuaFoto() {
    lepasPratinjauFoto(refUrlAktif.current);
    refUrlAktif.current = [];
    setDaftarFoto([]);
  }

  function siapkanIdSesiUntukAksi(): string {
    if (perluSesiBaru(sesi)) {
      const idBaru = mulaiSesiBaru([...bahanDasarProfil]);
      refSesiTercatat.current = idBaru;
      // mulai_pada adalah saat Layar 1 dibuka, bukan saat tombol ditekan (A10)
      void catatMulaiSesi(idBaru, undefined, refDibukaPada.current);
      return idBaru;
    }
    return sesi.sesiId;
  }

  function tambahFoto(daftarBerkas: FileList | null) {
    if (!daftarBerkas || daftarBerkas.length === 0) return;

    setPesanGalat(null);
    setKodeGalat(null);
    setFotoGagal([]);
    setPeringatanBatas(null);

    const sisa = MAKS_FOTO - daftarFoto.length;
    if (sisa <= 0) {
      setPeringatanBatas(`Maksimal ${MAKS_FOTO} foto sekali kirim.`);
      return;
    }

    const dipilih = Array.from(daftarBerkas).slice(0, sisa);
    if (daftarBerkas.length > sisa) {
      setPeringatanBatas(`Maksimal ${MAKS_FOTO} foto sekali kirim. Foto selebihnya dilewati.`);
    }

    const tambahan: FotoDipilih[] = dipilih.map((berkas) => ({
      id: buatId(),
      berkas,
      nama: berkas.name || "foto",
      urlPratinjau: URL.createObjectURL(berkas),
    }));

    setDaftarFoto((lama) => [...lama, ...tambahan]);
  }

  function hapusFoto(id: string) {
    setPeringatanBatas(null);
    setPesanGalat(null);
    setKodeGalat(null);
    setDaftarFoto((lama) => {
      const target = lama.find((item) => item.id === id);
      if (target) {
        lepasPratinjauFoto([target.urlPratinjau]);
      }
      return lama.filter((item) => item.id !== id);
    });
  }

  async function kenaliBahan() {
    if (daftarFoto.length === 0 || sedangMengenali) return;

    setSedangMengenali(true);
    setPesanGalat(null);
    setKodeGalat(null);
    setFotoGagal([]);
    setPeringatanBatas(null);
    const { signal } = (refBatal.current = new AbortController());

    try {
      const hasilFoto = await siapkanFotoUntukApi(daftarFoto.map((item) => item.berkas));
      if (signal.aborted) return;
      if (hasilFoto.gagal.length > 0) {
        setFotoGagal(hasilFoto.gagal);
      }

      if (hasilFoto.foto.length === 0) {
        setPesanGalat("Tidak ada foto yang bisa dibaca. Coba ambil foto dengan kamera.");
        setSedangMengenali(false);
        return;
      }

      if (hasilFoto.melebihiBatas) {
        setPesanGalat(
          hasilFoto.pesanBatas ??
            "Total ukuran foto melebihi 4 MB. Kurangi jumlah foto lalu coba lagi.",
        );
        setSedangMengenali(false);
        return;
      }

      const sesiId = siapkanIdSesiUntukAksi();
      aturJalur("foto");
      void catatJalurFoto(sesiId, hasilFoto.foto.length);

      const mulai = performance.now();
      const jawaban = await panggilKenaliBahan({ foto: hasilFoto.foto }, { signal });
      if (signal.aborted) return;
      const msKenali = performance.now() - mulai;

      setHasilKenali(jawaban.bahan);
      aturBahanDasar([...bahanDasarProfil]);
      void catatDaftarTampil(sesiId, {
        bahanDikenali: jawaban.bahan.length,
        msKenali,
      });

      // Lepas semua foto dan URL pratinjau dari memori browser sebelum pindah ke Layar 2 (PRD C3.4).
      lepasSemuaFoto();
      router.push("/racik/cek");
    } catch (err) {
      if (signal.aborted) return;
      if (err instanceof GalatApi) {
        if (err.kode === "BELUM_MASUK") {
          router.replace("/masuk");
          return;
        }
        setKodeGalat(err.kode);
        setPesanGalat(err.message);
      } else {
        setKodeGalat("GALAT_SERVER");
        setPesanGalat("Gagal mengenali bahan. Coba lagi sebentar lagi.");
      }
      setSedangMengenali(false);
    }
  }

  function ketikBahanSaja() {
    if (sedangMengenali) return;
    const sesiId = siapkanIdSesiUntukAksi();
    lepasSemuaFoto();
    aturJalur("ketik");
    aturBahanDasar([...bahanDasarProfil]);
    void catatJalurKetik(sesiId);
    router.push("/racik/cek");
  }

  const adaDaftarBerjalan = sesi.bahanCek.length > 0;
  const adaHasilResep = sesi.hasilRacik !== null;

  return {
    daftarFoto,
    sedangMengenali,
    fotoGagal,
    pesanGalat,
    kodeGalat,
    peringatanBatas,
    adaDaftarBerjalan,
    adaHasilResep,
    tambahFoto,
    hapusFoto,
    kenaliBahan,
    ketikBahanSaja,
  };
}
