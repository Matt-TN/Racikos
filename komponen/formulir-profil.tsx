"use client";

// Formulir profil bersama untuk /profil-awal dan tab /profil (PRD C3.3, C3.10, C6.6, DESIGN.md).
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { BAHAN_DASAR_BAWAAN } from "../lib/klien/data-akun";
import {
  DAFTAR_ALAT,
  DAFTAR_PANTANGAN,
  LABEL_ALAT_PENDEK,
  kapitalAwal,
} from "../lib/klien/label";
import { useFormulirProfil } from "../lib/klien/use-formulir-profil";
import type { Alat, Pantangan, Profil } from "../lib/kontrak";
import { IkonCentang } from "./ikon";
import { IlustrasiAlat } from "./ilustrasi";
import gaya from "./tampilan.module.css";

export type PropertiTampilanFormulirProfil = {
  alat: readonly Alat[];
  pantangan: readonly Pantangan[];
  bahanDasar: readonly string[];
  sedangMenyimpan: boolean;
  pesanGalat: string | null;
  pesanSukses: string | null;
  bolehSimpan: boolean;
  alasanBelumBoleh: string | null;
  teksTombol: string;
  tanpaNav?: boolean;
  onUbahAlat: (kode: Alat) => void;
  onUbahPantangan: (kode: Pantangan) => void;
  onUbahBahanDasar: (nama: string) => void;
  onKirim: (acara: FormEvent<HTMLFormElement>) => void;
};

export function TampilanFormulirProfil({
  alat,
  pantangan,
  bahanDasar,
  sedangMenyimpan,
  pesanGalat,
  pesanSukses,
  bolehSimpan,
  alasanBelumBoleh,
  teksTombol,
  tanpaNav = false,
  onUbahAlat,
  onUbahPantangan,
  onUbahBahanDasar,
  onKirim,
}: PropertiTampilanFormulirProfil) {
  const daftarBahanDasar = Array.from(new Set([...BAHAN_DASAR_BAWAAN, ...bahanDasar]));

  return (
    <form className={gaya.tumpukAksi} onSubmit={onKirim} noValidate>
      <fieldset className={`${gaya.fieldsetBersih} ${gaya.seksi} ${gaya.seksiTanpaGaris}`}>
        <div className={gaya.kepalaSeksi}>
          <legend className={gaya.judulSeksi}>Alat masak</legend>
          <span className={gaya.petunjukSeksi}>Pilih minimal 1</span>
        </div>

        <div className={gaya.gridAlat}>
          {DAFTAR_ALAT.map((item) => {
            const dipilih = alat.includes(item.kode);
            return (
              <button
                key={item.kode}
                type="button"
                className={gaya.kartuAlat}
                aria-pressed={dipilih}
                aria-label={item.label}
                onClick={() => onUbahAlat(item.kode)}
              >
                {dipilih ? (
                  <span className={gaya.lencanaCentangAlat} aria-hidden="true">
                    <IkonCentang className={gaya.ikonCentangMini} strokeWidth={3.4} />
                  </span>
                ) : null}
                <IlustrasiAlat kode={item.kode} className={gaya.gambarAlat} />
                <span className={gaya.labelAlat}>{LABEL_ALAT_PENDEK[item.kode]}</span>
              </button>
            );
          })}
        </div>

        {alasanBelumBoleh ? (
          <p className={gaya.pesanGalat} role="alert">
            {alasanBelumBoleh}
          </p>
        ) : null}
      </fieldset>

      <fieldset className={`${gaya.fieldsetBersih} ${gaya.seksi}`}>
        <div className={gaya.kepalaSeksi}>
          <legend className={gaya.judulSeksi}>Pantangan</legend>
          <span className={gaya.petunjukSeksi}>Boleh kosong</span>
        </div>

        <div className={gaya.gridCentang}>
          {DAFTAR_PANTANGAN.map((item) => {
            const dipilih = pantangan.includes(item.kode);
            const panjang = item.label.includes("(");
            return (
              <label
                key={item.kode}
                className={`${gaya.labelCentang} ${dipilih ? gaya.labelCentangAktif : ""} ${
                  panjang ? gaya.itemCentangPenuh : ""
                }`}
              >
                <input
                  type="checkbox"
                  className={gaya.kotakCentangAsli}
                  checked={dipilih}
                  onChange={() => onUbahPantangan(item.kode)}
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={`${gaya.fieldsetBersih} ${gaya.seksi}`}>
        <div className={gaya.kepalaSeksi}>
          <legend className={gaya.judulSeksi}>Bahan dasar yang biasa kamu punya</legend>
          <span className={gaya.petunjukSeksi}>Stok rutin</span>
        </div>

        <div className={gaya.gridCentang}>
          {daftarBahanDasar.map((nama) => {
            const dipilih = bahanDasar.includes(nama);
            return (
              <label
                key={nama}
                className={`${gaya.labelCentang} ${dipilih ? gaya.labelCentangAktif : ""}`}
              >
                <input
                  type="checkbox"
                  className={gaya.kotakCentangAsli}
                  checked={dipilih}
                  onChange={() => onUbahBahanDasar(nama)}
                />
                <span className={!dipilih ? gaya.labelCoret : undefined}>{kapitalAwal(nama)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className={`${gaya.barCtaBawah} ${tanpaNav ? gaya.barCtaTanpaNav : ""}`}>
        {pesanGalat && pesanGalat !== alasanBelumBoleh ? (
          <p className={gaya.pesanGalat} role="alert">
            {pesanGalat}
          </p>
        ) : null}

        {pesanSukses ? (
          <p className={gaya.pesanSukses} role="status">
            {pesanSukses}
          </p>
        ) : null}

        <button
          type="submit"
          className={`${gaya.tombolUtama} ${gaya.penuh}`}
          disabled={!bolehSimpan}
        >
          {sedangMenyimpan ? "Menyimpan..." : teksTombol}
        </button>
      </div>
    </form>
  );
}

export function FormulirProfil({
  profilAwal,
  mode,
  setelahSimpan,
}: {
  profilAwal: Profil | null;
  mode: "awal" | "ubah";
  setelahSimpan?: (profil: Profil) => void;
}) {
  const router = useRouter();
  const state = useFormulirProfil({
    profilAwal,
    setelahSimpan: (tersimpan) => {
      setelahSimpan?.(tersimpan);
      if (mode === "awal") {
        router.replace("/racik");
      }
    },
  });

  return (
    <TampilanFormulirProfil
      alat={state.alat}
      pantangan={state.pantangan}
      bahanDasar={state.bahanDasar}
      sedangMenyimpan={state.sedangMenyimpan}
      pesanGalat={state.pesanGalat}
      pesanSukses={state.pesanSukses}
      bolehSimpan={state.bolehSimpan}
      alasanBelumBoleh={state.alasanBelumBoleh}
      teksTombol={mode === "awal" ? "Simpan dan mulai racik" : "Simpan profil"}
      tanpaNav={mode === "awal"}
      onUbahAlat={state.ubahAlat}
      onUbahPantangan={state.ubahPantangan}
      onUbahBahanDasar={state.ubahBahanDasar}
      onKirim={state.kirim}
    />
  );
}
