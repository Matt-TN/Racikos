"use client";

// Tab Profil: ubah alat/pantangan/bahan dasar, baca privasi, keluar, dan hapus semua data (PRD C3.10, C6.6, DESIGN.md).
import Link from "next/link";
import {
  useLayarProfil,
  type StatusHapusData,
  type StatusMuatProfil,
} from "../lib/klien/use-layar-profil";
import type { Profil } from "../lib/kontrak";
import { FormulirProfil } from "./formulir-profil";
import { IkonHapus, IkonPanahKanan } from "./ikon";
import { LembarBawah } from "./lembar-bawah";
import { TombolKeluar } from "./tombol-keluar";
import gaya from "./tampilan.module.css";

export type PropertiTampilanLayarProfil = {
  statusMuat: StatusMuatProfil;
  profil: Profil | null;
  galatMuat: string | null;
  statusHapus: StatusHapusData;
  galatHapus: string | null;
  onCobaMuatUlang: () => void;
  onProfilTersimpan: (profil: Profil) => void;
  onBukaKonfirmasiHapus: () => void;
  onBatalHapus: () => void;
  onKonfirmasiHapus: () => void;
};

export function TampilanLayarProfil({
  statusMuat,
  profil,
  galatMuat,
  statusHapus,
  galatHapus,
  onCobaMuatUlang,
  onProfilTersimpan,
  onBukaKonfirmasiHapus,
  onBatalHapus,
  onKonfirmasiHapus,
}: PropertiTampilanLayarProfil) {
  const lembarHapusTerbuka = statusHapus === "konfirmasi" || statusHapus === "menghapus";

  return (
    <main className={gaya.halaman}>
      <header className={gaya.kepalaAtas}>
        <h1 className={gaya.judulHalaman}>Profil dapur</h1>
        {statusMuat === "siap" && profil ? (
          <span className={gaya.penghitung}>
            {profil.alat.length + profil.alat_lain.length} alat
          </span>
        ) : null}
      </header>

      {statusHapus === "terhapus" ? (
        <section className={gaya.kartuStatus} role="status">
          <h2 className={gaya.judulSeksi}>Data kamu sudah dihapus</h2>
          <p className={gaya.pesanRedup}>
            Profil, riwayat masak, dan catatan uji sudah dihapus. Akun email tetap ada sampai
            dihapus tim Racikos atas permintaanmu.
          </p>
          <Link href="/profil-awal" className={`${gaya.tombolUtama} ${gaya.penuh}`}>
            Isi profil lagi
          </Link>
        </section>
      ) : null}

      {statusMuat === "memuat" ? (
        <p className={gaya.pesanRedup} role="status">
          Memuat profil...
        </p>
      ) : null}

      {statusMuat === "galat" ? (
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>{galatMuat ?? "Gagal membaca profil."}</p>
          <button
            type="button"
            className={`${gaya.tombolSekunder} ${gaya.penuh}`}
            onClick={onCobaMuatUlang}
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {statusMuat === "siap" && statusHapus !== "terhapus" ? (
        profil ? (
          <FormulirProfil profilAwal={profil} mode="ubah" setelahSimpan={onProfilTersimpan} />
        ) : (
          <section className={gaya.kartuStatus}>
            <p className={gaya.pesanRedup}>Profil dapurmu belum diisi.</p>
            <Link href="/profil-awal" className={`${gaya.tombolUtama} ${gaya.penuh}`}>
              Isi profil sekarang
            </Link>
          </section>
        )
      ) : null}

      <section className={gaya.daftarTautanAkun} aria-label="Pengaturan akun dan data">
        <Link href="/privasi" className={gaya.barisAkun}>
          <span>Pemberitahuan privasi</span>
          <IkonPanahKanan className={gaya.ikonTombol} />
        </Link>

        <TombolKeluar />

        {statusHapus !== "terhapus" ? (
          <button
            type="button"
            className={`${gaya.barisAkun} ${gaya.barisAkunBahaya}`}
            onClick={onBukaKonfirmasiHapus}
          >
            <span>Hapus data saya</span>
            <IkonPanahKanan className={gaya.ikonTombol} />
          </button>
        ) : null}
      </section>

      <LembarBawah
        terbuka={lembarHapusTerbuka}
        judul="Hapus semua data?"
        subjudul="Profil, riwayat masak, dan catatan uji akan dihapus permanen."
        labelTutup="Batal hapus data"
        onTutup={statusHapus === "menghapus" ? () => {} : onBatalHapus}
      >
        {galatHapus ? (
          <p className={gaya.pesanGalat} role="alert">
            {galatHapus}
          </p>
        ) : null}
        <div className={gaya.daftarAksiLembar}>
          <button
            type="button"
            className={`${gaya.tombolAksiLembar} ${gaya.tombolAksiBahaya}`}
            disabled={statusHapus === "menghapus"}
            onClick={onKonfirmasiHapus}
          >
            <IkonHapus className={gaya.ikonTombol} />
            <span>{statusHapus === "menghapus" ? "Menghapus..." : "Ya, hapus semua data saya"}</span>
          </button>
          <button
            type="button"
            className={gaya.tombolAksiLembar}
            disabled={statusHapus === "menghapus"}
            onClick={onBatalHapus}
          >
            <span>Batal</span>
          </button>
        </div>
      </LembarBawah>
    </main>
  );
}

export function LayarProfil() {
  const state = useLayarProfil();
  return (
    <TampilanLayarProfil
      statusMuat={state.statusMuat}
      profil={state.profil}
      galatMuat={state.galatMuat}
      statusHapus={state.statusHapus}
      galatHapus={state.galatHapus}
      onCobaMuatUlang={() => void state.muatProfil()}
      onProfilTersimpan={state.setProfil}
      onBukaKonfirmasiHapus={state.bukaKonfirmasiHapus}
      onBatalHapus={state.batalHapus}
      onKonfirmasiHapus={() => void state.konfirmasiHapusData()}
    />
  );
}
