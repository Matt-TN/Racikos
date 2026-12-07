"use client";

// Tampilan polos Proses meracik dan Layar 3: Pilihan menu (PRD C3.6, C3.7, C6.6).
import Link from "next/link";
import type { JawabanRacik } from "../lib/kontrak";
import {
  ringkasanAlatResep,
  ringkasanStatusBahan,
  teksDitolak,
  teksHampirBusuk,
} from "../lib/klien/label";
import { useLayarPilihan, type StatusLayarPilihan } from "../lib/klien/use-layar-pilihan";
import gaya from "./layar-polos.module.css";

export type PropsTampilanLayarPilihan = {
  status: StatusLayarPilihan;
  tahap: string;
  pesanGalat: string | null;
  belumYakin: number;
  hasilRacik: JawabanRacik | null;
  onCobaLagi: () => void;
  onMulaiRacikBaru: () => void;
};

export function TampilanLayarPilihan({
  status,
  tahap,
  pesanGalat,
  belumYakin,
  hasilRacik,
  onCobaLagi,
  onMulaiRacikBaru,
}: PropsTampilanLayarPilihan) {
  if (status === "menunggu_sesi") {
    return (
      <main className={gaya.halaman} aria-busy="true">
        <h1 className={gaya.judul}>Pilihan menu</h1>
        <p role="status">Memuat sesi racik...</p>
      </main>
    );
  }

  if (status === "bahan_belum_siap") {
    return (
      <main className={gaya.halaman}>
        <h1 className={gaya.judul}>Pilihan menu</h1>
        <section className={gaya.kotakPesan} role="status">
          <p>
            {belumYakin > 0
              ? `Masih ada ${belumYakin} bahan bertanda Benar? yang belum dicek.`
              : "Daftar bahan belum diisi. Cek daftar bahan dulu sebelum mencari menu."}
          </p>
        </section>
        <div className={gaya.kolomAksi}>
          <Link href="/racik/cek" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
            Kembali ke cek bahan
          </Link>
          <Link href="/racik" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
            Ke halaman foto bahan
          </Link>
        </div>
      </main>
    );
  }

  if (status === "memproses") {
    return (
      <main className={gaya.halaman} aria-busy="true">
        <h1 className={gaya.judul}>Sedang meracik menu</h1>
        <section className={gaya.kotakPesan} role="status" aria-live="polite">
          <p>
            <strong>Tahap saat ini:</strong> {tahap}
          </p>
          <p>Kami membuat resep satu porsi lalu mengeceknya dengan aturan alat dan pantangan.</p>
          <p>Mohon tunggu, batas tunggu paling lama 90 detik.</p>
        </section>
      </main>
    );
  }

  if (status === "sesi_habis") {
    return (
      <main className={gaya.halaman}>
        <h1 className={gaya.judul}>Sesi masuk habis</h1>
        <section className={gaya.kotakPesan} role="alert">
          <p>{pesanGalat ?? "Sesi masukmu sudah habis. Masuk lagi untuk melanjutkan."}</p>
        </section>
        <Link href="/masuk" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
          Masuk lagi
        </Link>
      </main>
    );
  }

  if (status === "galat") {
    return (
      <main className={gaya.halaman}>
        <h1 className={gaya.judul}>Gagal mencari menu</h1>
        <section className={gaya.kotakPesan} role="alert">
          <p>{pesanGalat ?? "Gagal meracik resep. Coba lagi sebentar lagi."}</p>
          <p>Daftar bahanmu masih tersimpan dan tidak hilang.</p>
        </section>
        <div className={gaya.kolomAksi}>
          <button
            type="button"
            className={`${gaya.tombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
            onClick={onCobaLagi}
          >
            Coba lagi
          </button>
          <Link href="/racik/cek" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
            Kembali ke cek bahan
          </Link>
        </div>
      </main>
    );
  }

  const resepList = hasilRacik?.resep ?? [];
  const catatanDitolak = hasilRacik ? teksDitolak(hasilRacik.ditolak) : [];

  return (
    <main className={gaya.halaman}>
      <header className={gaya.bagian}>
        <h1 className={gaya.judul}>Pilihan menu</h1>
        <Link href="/racik/cek" className={gaya.tautanTeks}>
          Kembali ke cek bahan
        </Link>
      </header>

      {resepList.length === 0 ? (
        <section className={gaya.kotakPesan} role="status">
          <h2 className={gaya.subjudul}>Belum ada resep yang lolos pengecekan</h2>
          <p>
            Semua resep yang dibuat AI tidak memenuhi syarat alat masak, ketersediaan bahan,
            pantangan, atau petunjuk kematangan. Coba tambahkan bahan lain atau cek profilmu.
          </p>
          <div className={gaya.kolomAksi}>
            <Link href="/racik/cek" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
              Kembali ke cek bahan
            </Link>
            <button
              type="button"
              className={`${gaya.tombol} ${gaya.tombolPenuh}`}
              onClick={onCobaLagi}
            >
              Coba cari lagi
            </button>
          </div>
        </section>
      ) : (
        <section className={gaya.bagian} aria-label="Daftar pilihan resep">
          {resepList.length < 3 && (
            <p role="status">
              Menampilkan {resepList.length} dari 3 resep yang lolos pengecekan alat, bahan, dan
              pantangan.
            </p>
          )}

          <ul className={gaya.daftarPolos}>
            {resepList.map((resep, indeks) => {
              const infoBusuk = teksHampirBusuk(resep);
              return (
                <li key={`${resep.nama_menu}-${indeks}`}>
                  <article className={gaya.kartu}>
                    <div className={gaya.barisLabel}>
                      <span className={gaya.labelStatus}>dibuat AI</span>
                      {infoBusuk && <span className={gaya.labelStatus}>{infoBusuk}</span>}
                      {resep.mirip_minggu_ini && (
                        <span className={gaya.labelStatus}>Mirip menu minggu ini</span>
                      )}
                    </div>

                    <h2 className={gaya.subjudul}>{resep.nama_menu}</h2>
                    <p>
                      Waktu masak: {resep.waktu_menit} menit, {resep.porsi} porsi
                    </p>
                    <p>Alat: {ringkasanAlatResep(resep.alat)}</p>
                    <p>Bahan: {ringkasanStatusBahan(resep)}</p>

                    <Link
                      href={`/racik/${indeks + 1}`}
                      className={`${gaya.tautanTombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
                    >
                      Lihat resep
                    </Link>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {catatanDitolak.length > 0 && (
        <section className={gaya.kotakPesan} aria-labelledby="judul-resep-ditolak">
          <h2 id="judul-resep-ditolak" className={gaya.subjudul}>
            Catatan pengecekan resep
          </h2>
          <ul className={gaya.daftarPoin}>
            {catatanDitolak.map((kalimat, idx) => (
              <li key={idx}>{kalimat}</li>
            ))}
          </ul>
        </section>
      )}

      <div className={gaya.kolomAksi}>
        <button
          type="button"
          className={`${gaya.tombol} ${gaya.tombolPenuh}`}
          onClick={onMulaiRacikBaru}
        >
          Mulai racik baru
        </button>
      </div>
    </main>
  );
}

export function LayarPilihan() {
  const state = useLayarPilihan();

  return (
    <TampilanLayarPilihan
      status={state.status}
      tahap={state.tahap}
      pesanGalat={state.pesanGalat}
      belumYakin={state.belumYakin}
      hasilRacik={state.hasilRacik}
      onCobaLagi={state.cobaLagi}
      onMulaiRacikBaru={state.mulaiRacikBaru}
    />
  );
}
