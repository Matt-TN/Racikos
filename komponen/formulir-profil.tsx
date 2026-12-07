"use client";

// Tampilan polos formulir profil untuk /profil-awal dan /profil (PRD C3.3, C6.6).
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import type { Alat, Pantangan, Profil } from "../lib/kontrak";
import { BAHAN_DASAR_BAWAAN } from "../lib/klien/data-akun";
import { DAFTAR_ALAT, DAFTAR_PANTANGAN } from "../lib/klien/label";
import { useFormulirProfil } from "../lib/klien/use-formulir-profil";
import gaya from "./layar-polos.module.css";

export type PropsTampilanFormulirProfil = {
  alat: readonly Alat[];
  pantangan: readonly Pantangan[];
  bahanDasar: readonly string[];
  sedangMenyimpan: boolean;
  pesanGalat: string | null;
  pesanSukses: string | null;
  bolehSimpan: boolean;
  alasanBelumBoleh: string | null;
  teksTombol: string;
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
  onUbahAlat,
  onUbahPantangan,
  onUbahBahanDasar,
  onKirim,
}: PropsTampilanFormulirProfil) {
  const daftarBahanDasar = Array.from(new Set([...BAHAN_DASAR_BAWAAN, ...bahanDasar]));

  return (
    <form className={gaya.bagian} onSubmit={onKirim} noValidate>
      <fieldset className={gaya.fieldset}>
        <legend className={gaya.legend}>Alat masak yang ada (wajib minimal 1)</legend>
        {DAFTAR_ALAT.map((item) => (
          <label key={item.kode} className={gaya.barisPilihan}>
            <input
              type="checkbox"
              className={gaya.kotakCek}
              checked={alat.includes(item.kode)}
              disabled={sedangMenyimpan}
              onChange={() => onUbahAlat(item.kode)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className={gaya.fieldset}>
        <legend className={gaya.legend}>Pantangan atau alergi (boleh kosong)</legend>
        {DAFTAR_PANTANGAN.map((item) => (
          <label key={item.kode} className={gaya.barisPilihan}>
            <input
              type="checkbox"
              className={gaya.kotakCek}
              checked={pantangan.includes(item.kode)}
              disabled={sedangMenyimpan}
              onChange={() => onUbahPantangan(item.kode)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className={gaya.fieldset}>
        <legend className={gaya.legend}>Bahan dasar yang biasa ada di kos</legend>
        <p>Centang bahan dasar yang biasanya tersedia. Kamu masih bisa mengubahnya saat cek bahan.</p>
        {daftarBahanDasar.map((nama) => (
          <label key={nama} className={gaya.barisPilihan}>
            <input
              type="checkbox"
              className={gaya.kotakCek}
              checked={bahanDasar.includes(nama)}
              disabled={sedangMenyimpan}
              onChange={() => onUbahBahanDasar(nama)}
            />
            <span>{nama}</span>
          </label>
        ))}
      </fieldset>

      {alasanBelumBoleh && <p role="status">{alasanBelumBoleh}</p>}
      {pesanGalat && (
        <p role="alert" className={gaya.kotakPesan}>
          {pesanGalat}
        </p>
      )}
      {pesanSukses && (
        <p role="status" className={gaya.kotakPesan}>
          {pesanSukses}
        </p>
      )}

      <button
        type="submit"
        disabled={!bolehSimpan}
        className={`${gaya.tombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
      >
        {sedangMenyimpan ? "Menyimpan..." : teksTombol}
      </button>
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
    setelahSimpan(profil) {
      setelahSimpan?.(profil);
      if (mode === "awal") router.push("/racik");
      // Tombol kembali browser memakai halaman dari cache; refresh supaya bahan dasar yang baru terbaca
      router.refresh();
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
      onUbahAlat={state.ubahAlat}
      onUbahPantangan={state.ubahPantangan}
      onUbahBahanDasar={state.ubahBahanDasar}
      onKirim={state.kirim}
    />
  );
}
