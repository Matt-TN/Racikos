"use client";

// Tampilan polos tab Profil: ubah profil, keluar, tautan privasi, dan hapus data saya (PRD C3.10, C6.6).
import Link from "next/link";
import type { Profil } from "../lib/kontrak";
import {
  useLayarProfil,
  type StatusHapusData,
  type StatusMuatProfil,
} from "../lib/klien/use-layar-profil";
import { FormulirProfil } from "./formulir-profil";
import gaya from "./layar-polos.module.css";
import { TombolKeluar } from "./tombol-keluar";

export type PropsTampilanLayarProfil = {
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
}: PropsTampilanLayarProfil) {
  if (statusHapus === "terhapus") {
    return (
      <main className={gaya.halaman}>
        <h1 className={gaya.judul}>Profil</h1>
        <section className={gaya.kotakPesan} role="status">
          <h2 className={gaya.subjudul}>Data kamu sudah dihapus</h2>
          <p>
            Semua data profil, riwayat masak, dan catatan uji milik akun ini sudah dihapus dari
            database. Untuk menghapus akun login, hubungi tim Racikos.
          </p>
        </section>
        <div className={gaya.kolomAksi}>
          <Link href="/profil-awal" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
            Isi profil lagi
          </Link>
          <div className={gaya.pembungkusTombolBawaan}>
            <TombolKeluar />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={gaya.halaman}>
      <h1 className={gaya.judul}>Profil</h1>

      {statusMuat === "memuat" && <p role="status">Memuat profil...</p>}

      {statusMuat === "galat" && (
        <section className={gaya.kotakPesan} role="alert">
          <p>{galatMuat ?? "Gagal membaca profil."}</p>
          <button type="button" className={gaya.tombol} onClick={onCobaMuatUlang}>
            Coba lagi
          </button>
        </section>
      )}

      {statusMuat === "siap" && (
        <section className={gaya.bagian} aria-labelledby="judul-ubah-profil">
          <h2 id="judul-ubah-profil" className={gaya.subjudul}>
            Alat, pantangan, dan bahan dasar
          </h2>
          {!profil && (
            <p role="status">
              Profil belum tersimpan. Pilih minimal satu alat masak lalu simpan di bawah.
            </p>
          )}
          <FormulirProfil
            profilAwal={profil}
            mode="ubah"
            setelahSimpan={onProfilTersimpan}
          />
        </section>
      )}

      <section className={gaya.bagian} aria-labelledby="judul-akun-privasi">
        <h2 id="judul-akun-privasi" className={gaya.subjudul}>
          Akun dan privasi
        </h2>
        <Link href="/privasi" className={gaya.tautanTeks}>
          Baca pemberitahuan privasi
        </Link>
        <div className={gaya.pembungkusTombolBawaan}>
          <TombolKeluar />
        </div>
      </section>

      <section className={gaya.bagian} aria-labelledby="judul-hapus-data">
        <h2 id="judul-hapus-data" className={gaya.subjudul}>
          Hapus data
        </h2>
        <p>
          Menghapus profil, riwayat masak, dan catatan uji milikmu. Akun login sendiri dihapus tim
          Racikos atas permintaan.
        </p>

        {statusHapus === "awal" && (
          <button type="button" className={gaya.tombol} onClick={onBukaKonfirmasiHapus}>
            Hapus data saya
          </button>
        )}

        {(statusHapus === "konfirmasi" || statusHapus === "menghapus") && (
          <div className={gaya.kotakPesan} role="region" aria-label="Konfirmasi hapus data">
            <p>
              Yakin mau menghapus semua profil, riwayat masak, dan catatan uji? Tindakan ini tidak
              bisa dibatalkan.
            </p>
            {galatHapus && <p role="alert">{galatHapus}</p>}
            <div className={gaya.barisAksi}>
              <button
                type="button"
                className={gaya.tombol}
                disabled={statusHapus === "menghapus"}
                onClick={onBatalHapus}
              >
                Batal
              </button>
              <button
                type="button"
                className={`${gaya.tombol} ${gaya.tombolUtama}`}
                disabled={statusHapus === "menghapus"}
                onClick={onKonfirmasiHapus}
              >
                {statusHapus === "menghapus" ? "Menghapus..." : "Ya, hapus semua data saya"}
              </button>
            </div>
          </div>
        )}
      </section>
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
      onCobaMuatUlang={() => {
        void state.muatProfil();
      }}
      onProfilTersimpan={state.setProfil}
      onBukaKonfirmasiHapus={state.bukaKonfirmasiHapus}
      onBatalHapus={state.batalHapus}
      onKonfirmasiHapus={() => {
        void state.konfirmasiHapusData();
      }}
    />
  );
}
