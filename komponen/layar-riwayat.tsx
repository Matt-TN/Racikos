"use client";

// Tampilan polos tab Riwayat: daftar menu yang pernah dimasak (PRD C3.9, C6.6).
import Link from "next/link";
import type { BarisRiwayat } from "../lib/klien/data-akun";
import { formatTanggalRiwayat } from "../lib/klien/label";
import { useLayarRiwayat, type StatusLayarRiwayat } from "../lib/klien/use-layar-riwayat";
import gaya from "./layar-polos.module.css";

export type PropsTampilanLayarRiwayat = {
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
}: PropsTampilanLayarRiwayat) {
  return (
    <main className={gaya.halaman}>
      <h1 className={gaya.judul}>Riwayat masak</h1>

      {status === "memuat" && <p role="status">Memuat riwayat masak...</p>}

      {status === "galat" && (
        <section className={gaya.kotakPesan} role="alert">
          <p>{pesanGalat ?? "Gagal membaca riwayat masak."}</p>
          <button type="button" className={gaya.tombol} onClick={onCobaLagi}>
            Coba lagi
          </button>
        </section>
      )}

      {status === "siap" && daftar.length === 0 && (
        <section className={gaya.kotakPesan}>
          <h2 className={gaya.subjudul}>Belum ada riwayat masak</h2>
          <p>
            Masak menu pertamamu dari bahan yang ada di kos, lalu ketuk Selesai masak supaya
            tercatat di sini.
          </p>
          <Link href="/racik" className={`${gaya.tautanTombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}>
            Mulai racik
          </Link>
        </section>
      )}

      {status === "siap" && daftar.length > 0 && (
        <section className={gaya.bagian} aria-label="Daftar menu yang pernah dimasak">
          <p>{daftar.length} masakan terakhir, terbaru di atas.</p>
          <ul className={gaya.daftarPolos}>
            {daftar.map((item) => (
              <li key={item.id}>
                <article className={gaya.kartu}>
                  <h2 className={gaya.subjudul}>{item.nama_menu}</h2>
                  <p>Tanggal: {formatTanggalRiwayat(item.dimasak_pada)}</p>
                  <p>
                    Rating:{" "}
                    {item.rating !== null ? `${item.rating} dari 5` : "Tanpa rating"}
                  </p>
                  {item.hampir_busuk_terpakai.length > 0 && (
                    <p>
                      Bahan hampir busuk terpakai: {item.hampir_busuk_terpakai.join(", ")}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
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
      onCobaLagi={() => {
        void state.muatUlang();
      }}
    />
  );
}
