"use client";

// Proses meracik dan Layar 3: Pilihan menu (PRD C3.6, C3.7, C6.6, DESIGN.md).
// Layar tunggu hanya menampilkan satu tahap aktif dari hook tanpa centang tahap selesai.
import Link from "next/link";
import {
  ringkasanAlatResep,
  ringkasanStatusBahan,
  teksDitolak,
  teksHampirBusuk,
} from "../lib/klien/label";
import { useLayarPilihan, type StatusLayarPilihan } from "../lib/klien/use-layar-pilihan";
import type { JawabanRacik, ResepTampil } from "../lib/kontrak";
import { IkonPanahKanan } from "./ikon";
import { IlustrasiBahan, IlustrasiWajan } from "./ilustrasi";
import gaya from "./tampilan.module.css";

export type PropertiTampilanLayarPilihan = {
  status: StatusLayarPilihan;
  tahap: string;
  pesanGalat: string | null;
  belumYakin: number;
  hasilRacik: JawabanRacik | null;
  onCobaLagi: () => void;
  onMulaiRacikBaru: () => void;
};

function pilihBahanGambar(resep: ResepTampil): string[] {
  const bahanAda = resep.bahan.filter((b) => b.sumber === "ada").map((b) => b.nama);
  const unik = Array.from(new Set(bahanAda));
  if (unik.length > 0) return unik.slice(0, 3);
  return [resep.bahan_utama];
}

export function TampilanLayarPilihan({
  status,
  tahap,
  pesanGalat,
  belumYakin,
  hasilRacik,
  onCobaLagi,
  onMulaiRacikBaru,
}: PropertiTampilanLayarPilihan) {
  if (status === "menunggu_sesi") {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <h1 className={gaya.judulHalaman}>Pilihan menu</h1>
        </header>
        <p className={gaya.pesanRedup} role="status">
          Memuat sesi...
        </p>
      </main>
    );
  }

  if (status === "bahan_belum_siap") {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <h1 className={gaya.judulHalaman}>Pilihan menu</h1>
        </header>
        <section className={gaya.kartuStatus}>
          <p className={gaya.pesanRedup}>
            {belumYakin > 0
              ? `Masih ada ${belumYakin} bahan bertanda Benar? yang belum dicek.`
              : "Tambahkan minimal 1 bahan dulu sebelum mencari menu."}
          </p>
          <Link href="/racik/cek" className={`${gaya.tombolUtama} ${gaya.penuh}`}>
            Kembali ke cek bahan
          </Link>
        </section>
      </main>
    );
  }

  if (status === "memproses") {
    return (
      <main className={gaya.halaman}>
        <div className={gaya.layarTunggu}>
          <IlustrasiWajan className={gaya.ilustrasiWajan} />
          <div className={gaya.tumpukAksi}>
            <h1 className={gaya.judulHalaman}>Sebentar, lagi diracik</h1>
            <p className={gaya.pesanRedup}>
              Paling lama 90 detik. Daftar bahanmu tidak hilang.
            </p>
          </div>

          <div className={gaya.statusTahapAktif} role="status" aria-live="polite">
            <span className={gaya.pemutarOranye} aria-hidden="true" />
            <p className={gaya.teksTahapAktif}>{tahap}</p>
          </div>

          <Link href="/racik/cek" className={gaya.tautanAksi}>
            Kembali ke cek bahan
          </Link>
        </div>
      </main>
    );
  }

  if (status === "sesi_habis") {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <h1 className={gaya.judulHalaman}>Sesi masuk habis</h1>
        </header>
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>
            {pesanGalat ?? "Sesi masukmu sudah habis. Masuk lagi untuk melanjutkan."}
          </p>
          <Link href="/masuk" className={`${gaya.tombolUtama} ${gaya.penuh}`}>
            Masuk lagi
          </Link>
        </div>
      </main>
    );
  }

  if (status === "galat" || !hasilRacik) {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <h1 className={gaya.judulHalaman}>Belum bisa meracik resep</h1>
        </header>
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>
            {pesanGalat ?? "Gagal meracik resep. Coba lagi sebentar lagi."}
          </p>
        </div>
        <div className={gaya.tumpukAksi}>
          <button
            type="button"
            className={`${gaya.tombolUtama} ${gaya.penuh}`}
            onClick={onCobaLagi}
          >
            Coba lagi
          </button>
          <Link href="/racik/cek" className={gaya.tautanAksi}>
            Kembali ke cek bahan
          </Link>
        </div>
      </main>
    );
  }

  const catatanDitolak = teksDitolak(hasilRacik.ditolak);
  const jumlahResep = hasilRacik.resep.length;

  return (
    <main className={gaya.halaman}>
      <header className={gaya.kepalaAtas}>
        <h1 className={gaya.judulHalaman}>Pilihan menu</h1>
        <span className={gaya.penghitung}>{jumlahResep} resep</span>
      </header>

      {jumlahResep > 0 && jumlahResep < 3 ? (
        <p className={gaya.pesanRedup} role="status">
          Hanya {jumlahResep} menu yang cocok dari bahan ini. Tambah bahan untuk pilihan lain.
        </p>
      ) : null}

      {jumlahResep === 0 ? (
        <section className={gaya.kartuStatus}>
          <p className={gaya.pesanRedup}>
            Belum ada menu yang cocok dari bahan ini. Coba tambah bahan lain, ganti pilihan
            masakan, atau cek alat masak di profilmu.
          </p>
          <div className={gaya.tumpukAksi}>
            <Link href="/racik/cek" className={`${gaya.tombolUtama} ${gaya.penuh}`}>
              Ubah daftar bahan
            </Link>
            <Link href="/profil" className={`${gaya.tombolSekunder} ${gaya.penuh}`}>
              Cek profil
            </Link>
          </div>
        </section>
      ) : (
        <ul className={gaya.daftarKartuResep}>
          {hasilRacik.resep.map((resep, indeks) => {
            const catatanBusuk = teksHampirBusuk(resep);
            const alatTeks = ringkasanAlatResep(resep.alat, resep.alat_lain_dipakai);
            const statusBahan = ringkasanStatusBahan(resep);
            const gambarBahan = pilihBahanGambar(resep);

            return (
              <li key={`${indeks}-${resep.nama_menu}`}>
                <Link href={`/racik/${indeks + 1}`} className={gaya.kartuResep}>
                  <div className={gaya.kartuResepAtas}>
                    <div className={gaya.kartuResepJudulGrup}>
                      <h2 className={gaya.judulResepKartu}>{resep.nama_menu}</h2>
                      <span className={gaya.waktuResepKartu}>{resep.waktu_menit} menit</span>
                    </div>
                    <div className={gaya.barisGambarResep} aria-hidden="true">
                      {gambarBahan.map((nama) => (
                        <span key={nama} className={gaya.slotGambarResep}>
                          <IlustrasiBahan nama={nama} className={gaya.gambarResepKecil} />
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className={gaya.metaResepKartu}>
                    {alatTeks} · {statusBahan}
                  </p>

                  {catatanBusuk ? (
                    <p className={gaya.prioritasResepKartu}>{catatanBusuk}</p>
                  ) : null}

                  {resep.mirip_minggu_ini ? (
                    <p className={gaya.metaResepKartu}>Mirip menu minggu ini</p>
                  ) : null}

                  <div className={gaya.kakiKartuResep}>
                    <span className={gaya.labelAiPolos}>dibuat AI</span>
                    <IkonPanahKanan className={gaya.ikonKecil} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {catatanDitolak.length > 0 ? (
        <ul className={gaya.catatanPemeriksa} aria-label="Catatan pengecekan resep">
          {catatanDitolak.map((teks) => (
            <li key={teks}>{teks}.</li>
          ))}
        </ul>
      ) : null}

      <div className={gaya.tumpukAksi}>
        <Link href="/racik/cek" className={`${gaya.tombolSekunder} ${gaya.penuh}`}>
          Ubah daftar bahan
        </Link>
        <button type="button" className={gaya.tautanAksi} onClick={onMulaiRacikBaru}>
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
