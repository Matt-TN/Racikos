"use client";

// Layar 4: Detail resep, langkah besar mudah dibaca satu tangan, dan lembar rating (PRD C3.8, C6.6, DESIGN.md).
import Link from "next/link";
import { useState } from "react";
import {
  LABEL_RATING,
  kapitalAwal,
  ringkasanAlatResep,
  teksHampirBusuk,
  teksHasilCekPantangan,
} from "../lib/klien/label";
import {
  useLayarDetailResep,
  type StatusSelesaiMasak,
} from "../lib/klien/use-layar-detail-resep";
import type { ResepTampil } from "../lib/kontrak";
import { IkonBintang, IkonCentang, IkonPanahKiri } from "./ikon";
import { IlustrasiBahan } from "./ilustrasi";
import { LembarBawah } from "./lembar-bawah";
import gaya from "./tampilan.module.css";

export type PropertiTampilanLayarDetailResep = {
  sesiSiap: boolean;
  resep: ResepTampil | null;
  statusMasak: StatusSelesaiMasak;
  ratingDipilih: number | null;
  pesanGalat: string | null;
  sudahAdaSebelumnya: boolean;
  onPilihRating: (nilai: number) => void;
  onBukaFormRating: () => void;
  onBatalRating: () => void;
  onSimpanDenganRating: () => void;
  onLewatiRating: () => void;
  onMulaiRacikLagi: () => void;
};

export function TampilanLayarDetailResep({
  sesiSiap,
  resep,
  statusMasak,
  ratingDipilih,
  pesanGalat,
  sudahAdaSebelumnya,
  onPilihRating,
  onBukaFormRating,
  onBatalRating,
  onSimpanDenganRating,
  onLewatiRating,
  onMulaiRacikLagi,
}: PropertiTampilanLayarDetailResep) {
  const [langkahSelesai, setLangkahSelesai] = useState<number[]>([]);

  if (!sesiSiap) {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <Link href="/racik/pilihan" className={gaya.tombolKembali}>
            <IkonPanahKiri className={gaya.ikonTombol} />
            <span>Pilihan</span>
          </Link>
        </header>
        <p className={gaya.pesanRedup} role="status">
          Memuat resep...
        </p>
      </main>
    );
  }

  if (!resep) {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <h1 className={gaya.judulHalaman}>Detail resep</h1>
        </header>
        <section className={gaya.kartuStatus}>
          <p className={gaya.pesanRedup}>
            Resep tidak ditemukan. Mungkin sesi racik sudah baru atau selesai.
          </p>
          <div className={gaya.tumpukAksi}>
            <Link href="/racik/pilihan" className={`${gaya.tombolSekunder} ${gaya.penuh}`}>
              Lihat pilihan menu
            </Link>
            <button
              type="button"
              className={`${gaya.tombolUtama} ${gaya.penuh}`}
              onClick={onMulaiRacikLagi}
            >
              Mulai racik baru
            </button>
          </div>
        </section>
      </main>
    );
  }

  const catatanBusuk = teksHampirBusuk(resep);
  const bahanGambar = Array.from(
    new Set(resep.bahan.filter((b) => b.sumber === "ada").map((b) => b.nama)),
  ).slice(0, 2);
  const gambarUtama = bahanGambar.length > 0 ? bahanGambar : [resep.bahan_utama];
  const labelRatingAktif = ratingDipilih
    ? LABEL_RATING.find((r) => r.nilai === ratingDipilih)?.teks ?? `${ratingDipilih} dari 5`
    : "Ketuk bintang atau lewati saja";
  const lembarRatingTerbuka = statusMasak === "rating" || statusMasak === "menyimpan";

  function tukarLangkah(indeks: number) {
    setLangkahSelesai((lama) =>
      lama.includes(indeks) ? lama.filter((i) => i !== indeks) : [...lama, indeks],
    );
  }

  return (
    <main className={gaya.halaman}>
      <header className={gaya.kepalaAtas}>
        <Link href="/racik/pilihan" className={gaya.tombolKembali}>
          <IkonPanahKiri className={gaya.ikonTombol} />
          <span>Pilihan</span>
        </Link>
        <span className={gaya.penghitung}>dibuat AI</span>
      </header>

      <div className={gaya.kepalaDetail}>
        <div className={gaya.barisJudulDetail}>
          <div className={gaya.kepalaDetail}>
            <h1 className={gaya.judulDetail}>{resep.nama_menu}</h1>
            <p className={gaya.metaDetail}>
              {resep.waktu_menit} menit · {resep.porsi} porsi ·{" "}
              {ringkasanAlatResep(resep.alat, resep.alat_lain_dipakai)}
            </p>
          </div>
          <div className={gaya.barisGambarResep} aria-hidden="true">
            {gambarUtama.map((nama) => (
              <span key={nama} className={gaya.slotGambarResep}>
                <IlustrasiBahan nama={nama} className={gaya.gambarResepKecil} />
              </span>
            ))}
          </div>
        </div>

        <p className={gaya.barisCekPantangan}>
          <IkonCentang className={gaya.ikonKecil} strokeWidth={2.6} />
          <span>{teksHasilCekPantangan(resep.pantangan_dicek, resep.pantangan_lain_dicek)}</span>
        </p>

        {catatanBusuk ? <p className={gaya.prioritasResepKartu}>{catatanBusuk}</p> : null}
      </div>

      <section className={gaya.seksi} aria-labelledby="judul-bahan-resep">
        <h2 id="judul-bahan-resep" className={gaya.judulSeksi}>
          Bahan
        </h2>
        <ul className={gaya.tabelBahan}>
          {resep.bahan.map((item, indeks) => (
            <li key={`${indeks}-${item.nama}`} className={gaya.itemBahanResep}>
              <div>
                <span className={gaya.namaBahanResep}>{kapitalAwal(item.nama)}</span>
                {item.sumber === "pengganti" && item.menggantikan ? (
                  <span className={gaya.penggantiBahanResep}>
                    Pengganti untuk {item.menggantikan}
                  </span>
                ) : null}
              </div>
              <span className={gaya.takaranBahanResep}>{item.takaran}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={gaya.seksi} aria-labelledby="judul-langkah-masak">
        <div className={gaya.kepalaSeksi}>
          <h2 id="judul-langkah-masak" className={gaya.judulSeksi}>
            Langkah masak
          </h2>
          <span className={gaya.petunjukSeksi}>Ketuk kalau selesai</span>
        </div>
        <ol className={gaya.daftarLangkah}>
          {resep.langkah.map((langkah, indeks) => {
            const selesai = langkahSelesai.includes(indeks);
            return (
              <li key={`${indeks}-${langkah}`}>
                <button
                  type="button"
                  className={gaya.tombolLangkah}
                  aria-pressed={selesai}
                  onClick={() => tukarLangkah(indeks)}
                >
                  <span className={gaya.nomorLangkah}>{indeks + 1}</span>
                  <span className={gaya.teksLangkah}>{langkah}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {statusMasak === "tersimpan" ? (
        <section className={gaya.kartuStatus} role="status">
          <p className={gaya.pesanSukses}>
            {sudahAdaSebelumnya
              ? "Masakan ini sudah tersimpan di riwayat."
              : "Riwayat masak tersimpan."}
          </p>
          <div className={gaya.aksiTersimpan}>
            <Link href="/riwayat" className={`${gaya.tombolUtama} ${gaya.penuh}`}>
              Lihat riwayat
            </Link>
            <Link href="/racik/pilihan" className={`${gaya.tombolSekunder} ${gaya.penuh}`}>
              Kembali ke pilihan menu
            </Link>
            <button type="button" className={gaya.tautanAksi} onClick={onMulaiRacikLagi}>
              Racik lagi
            </button>
          </div>
        </section>
      ) : (
        <div className={gaya.barCtaBawah}>
          <button
            type="button"
            className={`${gaya.tombolUtama} ${gaya.penuh}`}
            onClick={onBukaFormRating}
          >
            Selesai masak
          </button>
        </div>
      )}

      <LembarBawah
        terbuka={lembarRatingTerbuka}
        judul="Gimana hasilnya?"
        subjudul={resep.nama_menu}
        labelTutup="Tutup rating"
        onTutup={statusMasak === "menyimpan" ? () => {} : onBatalRating}
      >
        <div className={gaya.barisBintang} role="group" aria-label="Pilih rating 1 sampai 5">
          {LABEL_RATING.map((item) => {
            const terisi = ratingDipilih !== null && item.nilai <= ratingDipilih;
            return (
              <button
                key={item.nilai}
                type="button"
                className={gaya.tombolBintang}
                aria-pressed={terisi}
                aria-label={item.teks}
                disabled={statusMasak === "menyimpan"}
                onClick={() => onPilihRating(item.nilai)}
              >
                <IkonBintang className={gaya.ikonBintangBesar} terisi={terisi} />
              </button>
            );
          })}
        </div>

        <p className={gaya.keteranganRating}>{labelRatingAktif}</p>

        {pesanGalat ? (
          <p className={gaya.pesanGalat} role="alert">
            {pesanGalat}
          </p>
        ) : null}

        <div className={gaya.tumpukAksi}>
          <button
            type="button"
            className={`${gaya.tombolUtama} ${gaya.penuh}`}
            disabled={ratingDipilih === null || statusMasak === "menyimpan"}
            onClick={onSimpanDenganRating}
          >
            {statusMasak === "menyimpan" ? "Menyimpan..." : "Simpan ke riwayat"}
          </button>
          <button
            type="button"
            className={gaya.tautanAksi}
            disabled={statusMasak === "menyimpan"}
            onClick={onLewatiRating}
          >
            Lewati rating, simpan ke riwayat
          </button>
        </div>
      </LembarBawah>
    </main>
  );
}

export function LayarDetailResep({ nomorResep }: { nomorResep: number | null }) {
  const state = useLayarDetailResep(nomorResep);
  return (
    <TampilanLayarDetailResep
      sesiSiap={state.sesiSiap}
      resep={state.resep}
      statusMasak={state.statusMasak}
      ratingDipilih={state.ratingDipilih}
      pesanGalat={state.pesanGalat}
      sudahAdaSebelumnya={state.sudahAdaSebelumnya}
      onPilihRating={state.setRatingDipilih}
      onBukaFormRating={state.bukaFormRating}
      onBatalRating={state.batalRating}
      onSimpanDenganRating={() => void state.simpanSelesaiMasak(state.ratingDipilih)}
      onLewatiRating={() => void state.simpanSelesaiMasak(null)}
      onMulaiRacikLagi={state.mulaiRacikLagi}
    />
  );
}
