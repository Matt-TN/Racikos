"use client";

// Logika Layar 2: Cek bahan (HITL) sesuai PRD C3.5, C5, C6.6, dan catatan CATATAN.md.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { catatCariMenu } from "./catatan-uji";
import { cekBolehCariMenu, validasiTambahBahan } from "./label";
import { useSesiRacik } from "./sesi-racik";

export function useLayarCekBahan(bahanDasarProfil: readonly string[]) {
  const router = useRouter();
  const {
    sesi,
    konfirmasiBahan,
    ubahHampirBusuk,
    tambahBahan,
    hapusBahan,
    aturBahanDasar,
    aturSelera,
    setHasilRacik,
  } = useSesiRacik();

  const [inputNama, setInputNama] = useState("");
  const [tandaBusukBaru, setTandaBusukBaru] = useState(false);
  const [galatInput, setGalatInput] = useState<string | null>(null);
  const sudahInisialisasiDasar = useRef(false);

  // Jika pengguna membuka /racik/cek langsung di sesi baru, isi centang bahan dasar dari profil.
  useEffect(() => {
    if (sudahInisialisasiDasar.current) return;
    if (!sesi.sesiId) return;
    sudahInisialisasiDasar.current = true;
    if (sesi.jalur === null && sesi.bahanDasarDipakai.length === 0 && bahanDasarProfil.length > 0) {
      aturBahanDasar([...bahanDasarProfil]);
    }
  }, [sesi.sesiId, sesi.jalur, sesi.bahanDasarDipakai.length, bahanDasarProfil, aturBahanDasar]);

  const daftarBahanDasar = Array.from(new Set([...bahanDasarProfil, ...sesi.bahanDasarDipakai]));
  const statusCari = cekBolehCariMenu(sesi.bahanCek, daftarBahanDasar);

  function ubahInputNama(nilai: string) {
    setInputNama(nilai);
    if (galatInput) setGalatInput(null);
  }

  function kirimTambahBahan(acara: FormEvent<HTMLFormElement>) {
    acara.preventDefault();
    const cek = validasiTambahBahan(inputNama, sesi.bahanCek.length, sesi.bahanCek);
    if (!cek.sah) {
      setGalatInput(cek.pesan);
      return;
    }

    tambahBahan(cek.nama, tandaBusukBaru);
    setInputNama("");
    setTandaBusukBaru(false);
    setGalatInput(null);
  }

  function ubahCentangBahanDasar(nama: string) {
    const ada = sesi.bahanDasarDipakai.includes(nama);
    const berikut = ada
      ? sesi.bahanDasarDipakai.filter((item) => item !== nama)
      : [...sesi.bahanDasarDipakai, nama];
    aturBahanDasar(berikut);
  }

  function mulaiCariMenu() {
    if (!statusCari.boleh) return;
    // Hapus hasil resep lama dulu supaya /racik/pilihan selalu memanggil resep baru (CATATAN.md).
    setHasilRacik(null);
    void catatCariMenu(sesi.sesiId, {
      bahanDihapus: sesi.bahanDihapus,
      bahanDitambah: sesi.bahanDitambah,
      tandaBusukDiubah: sesi.tandaBusukDiubah,
    });
    router.push("/racik/pilihan");
  }

  return {
    sesiSiap: Boolean(sesi.sesiId),
    bahanCek: sesi.bahanCek,
    daftarBahanDasar,
    bahanDasarDipakai: sesi.bahanDasarDipakai,
    inputNama,
    tandaBusukBaru,
    galatInput,
    statusCari,
    ubahInputNama,
    setTandaBusukBaru,
    kirimTambahBahan,
    konfirmasiBahan,
    ubahHampirBusuk,
    hapusBahan,
    ubahCentangBahanDasar,
    selera: sesi.selera,
    aturSelera,
    mulaiCariMenu,
  };
}
