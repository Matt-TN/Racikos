"use client";

// Tab Riwayat: daftar masakan yang pernah selesai dimasak, terbaru di atas (PRD C3.9, C6.6, DESIGN.md).
import Link from "next/link";
import type { BarisRiwayat } from "../lib/klien/data-akun";
import { formatTanggalRiwayat } from "../lib/klien/label";
import { useLayarRiwayat, type StatusLayarRiwayat } from "../lib/klien/use-layar-riwayat";
import { IkonBintang } from "./ikon";
import { IlustrasiBahan } from "./ilustrasi";
import gaya from "./tampilan.module.css";

export type PropertiTampilanLayarRiwayat = {
  status: StatusLayarRiwayat;
  daftar: readonly BarisRiwayat[];
  pesanGalat: string | null;
  onCobaLagi: () => void;
};

export function TampilanLayarRiwayat({
  status,
  daftar,
  pesanGalat,
  onCobaLagi,
}: PropertiTampilanLayarRiwayat) {
  return (
    <main className={gaya.halaman}>
      <header className={gaya.kepalaAtas}>
        <h1 className={gaya.judulHalaman}>Riwayat masak</h1>
        {status === "siap" && daftar.length > 0 ? (
          <span className={gaya.penghitung}>{daftar.length} menu</span>
        ) : null}
      </header>

      {status === "memuat" ? (
        <p className={gaya.pesanRedup} role="status">
          Memuat riwayat masak...
        </p>
      ) : null}

      {status === "galat" ? (
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>{pesanGalat ?? "Gagal membaca riwayat masak."}</p>
          <button
            type="button"
            className={`${gaya.tombolSekunder} ${gaya.penuh}`}
            onClick={onCobaLagi}
          >
            Coba lagi
          </button>
        </div>
      ) : null}

      {status === "siap" && daftar.length === 0 ? (
        <section className={gaya.kosongTengah}>
          <IlustrasiBahan nama="nasi" className={gaya.gambarKosongBesar} />
          <h2 className={gaya.judulKosong}>Belum ada riwayat masak</h2>
          <p className={gaya.subKosong}>Masak menu pertamamu dari bahan yang kamu punya.</p>
          <Link href="/racik" className={gaya.tombolUtama}>
            Mulai racik
          </Link>
        </section>
      ) : null}

      {status === "siap" && daftar.length > 0 ? (
        <ul className={gaya.daftarRiwayat}>
          {daftar.map((baris) => (
            <li key={baris.id} className={gaya.barisRiwayat}>
              <span className={gaya.wadahGambarBahan} aria-hidden="true">
                <IlustrasiBahan nama={baris.bahan_utama} className={gaya.gambarBahan} />
              </span>
              <div className={gaya.teksRiwayat}>
                <span className={gaya.judulRiwayat}>{baris.nama_menu}</span>
                <span className={gaya.metaRiwayat}>
                  {formatTanggalRiwayat(baris.dimasak_pada)}
                  {baris.rating === null ? " · Tanpa rating" : ""}
                </span>
              </div>
              {baris.rating !== null ? (
                <span
                  className={gaya.ratingRiwayat}
                  aria-label={`Rating: ${baris.rating} dari 5`}
                >
                  <IkonBintang className={gaya.ikonBintangKecil} terisi />
                  <span>{baris.rating}/5</span>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </main>
  );
}

export function LayarRiwayat() {
  const state = useLayarRiwayat();
  return (
    <TampilanLayarRiwayat
      status={state.status}
      daftar={state.daftar}
      pesanGalat={state.pesanGalat}
      onCobaLagi={() => void state.muatUlang()}
    />
  );
}
