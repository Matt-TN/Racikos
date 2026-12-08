"use client";

// Formulir profil bersama untuk /profil-awal dan tab /profil (PRD C3.3, C3.10, C6.6, DESIGN.md).
import { useRouter } from "next/navigation";
import type { FormEvent, KeyboardEvent } from "react";
import { BAHAN_DASAR_BAWAAN } from "../lib/klien/data-akun";
import {
  DAFTAR_ALAT,
  DAFTAR_PANTANGAN,
  LABEL_ALAT_PENDEK,
  MAKS_ISIAN_LAINNYA,
  kapitalAwal,
} from "../lib/klien/label";
import { useFormulirProfil } from "../lib/klien/use-formulir-profil";
import type { Alat, Pantangan, Profil } from "../lib/kontrak";
import { IkonCentang, IkonSilang } from "./ikon";
import { IlustrasiAlat } from "./ilustrasi";
import gaya from "./tampilan.module.css";

const noop = () => {};

export type PropertiTampilanFormulirProfil = {
  alat: readonly Alat[];
  alatLain?: readonly string[];
  bukaAlatLain?: boolean;
  inputAlatLain?: string;
  galatAlatLain?: string | null;
  pantangan: readonly Pantangan[];
  pantanganLain?: readonly string[];
  bukaPantanganLain?: boolean;
  inputPantanganLain?: string;
  galatPantanganLain?: string | null;
  bahanDasar: readonly string[];
  sedangMenyimpan: boolean;
  pesanGalat: string | null;
  pesanSukses: string | null;
  bolehSimpan: boolean;
  alasanBelumBoleh: string | null;
  teksTombol: string;
  tanpaNav?: boolean;
  onUbahAlat: (kode: Alat) => void;
  onUbahBukaAlatLain?: () => void;
  onUbahInputAlatLain?: (nilai: string) => void;
  onTambahAlatLain?: () => void;
  onHapusAlatLain?: (nama: string) => void;
  onUbahPantangan: (kode: Pantangan) => void;
  onUbahBukaPantanganLain?: () => void;
  onUbahInputPantanganLain?: (nilai: string) => void;
  onTambahPantanganLain?: () => void;
  onHapusPantanganLain?: (nama: string) => void;
  onUbahBahanDasar: (nama: string) => void;
  onKirim: (acara: FormEvent<HTMLFormElement>) => void;
};

export function TampilanFormulirProfil({
  alat,
  alatLain = [],
  bukaAlatLain = false,
  inputAlatLain = "",
  galatAlatLain = null,
  pantangan,
  pantanganLain = [],
  bukaPantanganLain = false,
  inputPantanganLain = "",
  galatPantanganLain = null,
  bahanDasar,
  sedangMenyimpan,
  pesanGalat,
  pesanSukses,
  bolehSimpan,
  alasanBelumBoleh,
  teksTombol,
  tanpaNav = false,
  onUbahAlat,
  onUbahBukaAlatLain = noop,
  onUbahInputAlatLain = noop,
  onTambahAlatLain = noop,
  onHapusAlatLain = noop,
  onUbahPantangan,
  onUbahBukaPantanganLain = noop,
  onUbahInputPantanganLain = noop,
  onTambahPantanganLain = noop,
  onHapusPantanganLain = noop,
  onUbahBahanDasar,
  onKirim,
}: PropertiTampilanFormulirProfil) {
  const daftarBahanDasar = Array.from(new Set([...BAHAN_DASAR_BAWAAN, ...bahanDasar]));
  const alatLainAktif = bukaAlatLain || alatLain.length > 0;
  const pantanganLainAktif = bukaPantanganLain || pantanganLain.length > 0;

  function enterTambah(acara: KeyboardEvent<HTMLInputElement>, aksi: () => void) {
    if (acara.key === "Enter") {
      acara.preventDefault();
      aksi();
    }
  }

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

          <button
            type="button"
            className={gaya.kartuAlat}
            aria-pressed={alatLainAktif}
            aria-label="Alat masak lainnya"
            onClick={onUbahBukaAlatLain}
          >
            {alatLainAktif ? (
              <span className={gaya.lencanaCentangAlat} aria-hidden="true">
                <IkonCentang className={gaya.ikonCentangMini} strokeWidth={3.4} />
              </span>
            ) : null}
            <IlustrasiAlat kode="lainnya" className={gaya.gambarAlat} />
            <span className={gaya.labelAlat}>Lainnya</span>
          </button>
        </div>

        {alatLainAktif ? (
          <div className={gaya.blokLainnya}>
            <label htmlFor="input-alat-lain" className="sr-only">
              Tambah alat masak lainnya
            </label>
            <div className={gaya.barisTambah}>
              <input
                id="input-alat-lain"
                type="text"
                className={gaya.inputTeks}
                value={inputAlatLain}
                maxLength={45}
                placeholder="Misalnya oven atau blender"
                autoComplete="off"
                disabled={alatLain.length >= MAKS_ISIAN_LAINNYA}
                onChange={(acara) => onUbahInputAlatLain(acara.target.value)}
                onKeyDown={(acara) => enterTambah(acara, onTambahAlatLain)}
              />
              <button
                type="button"
                className={gaya.tombolSekunder}
                disabled={alatLain.length >= MAKS_ISIAN_LAINNYA}
                onClick={onTambahAlatLain}
              >
                Tambah
              </button>
            </div>

            {galatAlatLain ? (
              <p className={gaya.pesanGalat} role="alert">
                {galatAlatLain}
              </p>
            ) : null}

            {alatLain.length > 0 ? (
              <ul className={gaya.daftarIsianLain} aria-label="Daftar alat masak lainnya">
                {alatLain.map((nama) => (
                  <li key={nama}>
                    <button
                      type="button"
                      className={gaya.tombolHapusIsian}
                      aria-label={`Hapus alat ${nama}`}
                      onClick={() => onHapusAlatLain(nama)}
                    >
                      <span>{kapitalAwal(nama)}</span>
                      <IkonSilang className={gaya.ikonKecil} strokeWidth={2.4} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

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

          <label
            className={`${gaya.labelCentang} ${pantanganLainAktif ? gaya.labelCentangAktif : ""}`}
          >
            <input
              type="checkbox"
              className={gaya.kotakCentangAsli}
              checked={pantanganLainAktif}
              onChange={onUbahBukaPantanganLain}
            />
            <span>Lainnya</span>
          </label>
        </div>

        {pantanganLainAktif ? (
          <div className={gaya.blokLainnya}>
            <label htmlFor="input-pantangan-lain" className="sr-only">
              Tambah pantangan lainnya
            </label>
            <div className={gaya.barisTambah}>
              <input
                id="input-pantangan-lain"
                type="text"
                className={gaya.inputTeks}
                value={inputPantanganLain}
                maxLength={45}
                placeholder="Tulis singkat, misalnya jamur atau pedas"
                autoComplete="off"
                disabled={pantanganLain.length >= MAKS_ISIAN_LAINNYA}
                onChange={(acara) => onUbahInputPantanganLain(acara.target.value)}
                onKeyDown={(acara) => enterTambah(acara, onTambahPantanganLain)}
              />
              <button
                type="button"
                className={gaya.tombolSekunder}
                disabled={pantanganLain.length >= MAKS_ISIAN_LAINNYA}
                onClick={onTambahPantanganLain}
              >
                Tambah
              </button>
            </div>

            <p className={gaya.pesanRedup}>
              Dicek AI dan bisa salah. Kalau alergi, tetap baca bahannya.
            </p>

            {galatPantanganLain ? (
              <p className={gaya.pesanGalat} role="alert">
                {galatPantanganLain}
              </p>
            ) : null}

            {pantanganLain.length > 0 ? (
              <ul className={gaya.daftarIsianLain} aria-label="Daftar pantangan lainnya">
                {pantanganLain.map((nama) => (
                  <li key={nama}>
                    <button
                      type="button"
                      className={gaya.tombolHapusIsian}
                      aria-label={`Hapus pantangan ${nama}`}
                      onClick={() => onHapusPantanganLain(nama)}
                    >
                      <span>{kapitalAwal(nama)}</span>
                      <IkonSilang className={gaya.ikonKecil} strokeWidth={2.4} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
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
      alatLain={state.alatLain}
      bukaAlatLain={state.bukaAlatLain}
      inputAlatLain={state.inputAlatLain}
      galatAlatLain={state.galatAlatLain}
      pantangan={state.pantangan}
      pantanganLain={state.pantanganLain}
      bukaPantanganLain={state.bukaPantanganLain}
      inputPantanganLain={state.inputPantanganLain}
      galatPantanganLain={state.galatPantanganLain}
      bahanDasar={state.bahanDasar}
      sedangMenyimpan={state.sedangMenyimpan}
      pesanGalat={state.pesanGalat}
      pesanSukses={state.pesanSukses}
      bolehSimpan={state.bolehSimpan}
      alasanBelumBoleh={state.alasanBelumBoleh}
      teksTombol={mode === "awal" ? "Simpan dan mulai racik" : "Simpan profil"}
      tanpaNav={mode === "awal"}
      onUbahAlat={state.ubahAlat}
      onUbahBukaAlatLain={state.ubahBukaAlatLain}
      onUbahInputAlatLain={state.ubahInputAlatLain}
      onTambahAlatLain={state.tambahAlatLain}
      onHapusAlatLain={state.hapusAlatLain}
      onUbahPantangan={state.ubahPantangan}
      onUbahBukaPantanganLain={state.ubahBukaPantanganLain}
      onUbahInputPantanganLain={state.ubahInputPantanganLain}
      onTambahPantanganLain={state.tambahPantanganLain}
      onHapusPantanganLain={state.hapusPantanganLain}
      onUbahBahanDasar={state.ubahBahanDasar}
      onKirim={state.kirim}
    />
  );
}
