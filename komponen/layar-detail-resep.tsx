"use client";

// Tampilan polos Layar 4: Detail resep dan "Selesai masak" (PRD C3.8, C6.6).
import Link from "next/link";
import type { ResepTampil } from "../lib/kontrak";
import {
  LABEL_RATING,
  ringkasanAlatResep,
  teksHampirBusuk,
  teksHasilCekPantangan,
} from "../lib/klien/label";
import {
  useLayarDetailResep,
  type StatusSelesaiMasak,
} from "../lib/klien/use-layar-detail-resep";
import gaya from "./layar-polos.module.css";

export type PropsTampilanLayarDetailResep = {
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
}: PropsTampilanLayarDetailResep) {
  if (!sesiSiap) {
    return (
      <main className={gaya.halaman} aria-busy="true">
        <h1 className={gaya.judul}>Detail resep</h1>
        <p role="status">Memuat resep...</p>
      </main>
    );
  }

  if (!resep) {
    return (
      <main className={gaya.halaman}>
        <h1 className={gaya.judul}>Resep tidak ditemukan</h1>
        <p className={gaya.kotakPesan}>
          Resep ini tidak ada di sesi saat ini. Kembali ke pilihan menu atau mulai racik baru.
        </p>
        <div className={gaya.kolomAksi}>
          <Link href="/racik/pilihan" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
            Kembali ke pilihan menu
          </Link>
          <Link href="/racik" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
            Mulai racik
          </Link>
        </div>
      </main>
    );
  }

  const infoBusuk = teksHampirBusuk(resep);
  const hasilCekPantangan = teksHasilCekPantangan(resep.pantangan_dicek);

  return (
    <main className={gaya.halaman}>
      <header className={gaya.bagian}>
        <Link href="/racik/pilihan" className={gaya.tautanTeks}>
          Kembali ke pilihan menu
        </Link>

        <div className={gaya.barisLabel}>
          <span className={gaya.labelStatus}>dibuat AI</span>
          {infoBusuk && <span className={gaya.labelStatus}>{infoBusuk}</span>}
          {resep.mirip_minggu_ini && (
            <span className={gaya.labelStatus}>Mirip menu minggu ini</span>
          )}
        </div>

        <h1 className={gaya.judul}>{resep.nama_menu}</h1>
        <p>
          Waktu masak: {resep.waktu_menit} menit, {resep.porsi} porsi
        </p>
        <p>Alat: {ringkasanAlatResep(resep.alat)}</p>
        <p className={gaya.kotakPesan}>{hasilCekPantangan}</p>
      </header>

      <section className={gaya.bagian} aria-labelledby="judul-bahan-resep">
        <h2 id="judul-bahan-resep" className={gaya.subjudul}>
          Bahan
        </h2>
        <ul className={gaya.daftarPoin}>
          {resep.bahan.map((b, idx) => (
            <li key={`${b.nama}-${idx}`}>
              <strong>{b.nama}</strong>, {b.takaran}
              {b.sumber === "pengganti" && b.menggantikan && (
                <>
                  {" "}
                  <span className={gaya.labelStatus}>pengganti untuk {b.menggantikan}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className={gaya.bagian} aria-labelledby="judul-langkah-resep">
        <h2 id="judul-langkah-resep" className={gaya.subjudul}>
          Langkah memasak
        </h2>
        <ol className={gaya.daftarBernomor}>
          {resep.langkah.map((teks, idx) => (
            <li key={idx}>{teks}</li>
          ))}
        </ol>
      </section>

      <section className={gaya.bagian} aria-labelledby="judul-selesai-masak">
        <h2 id="judul-selesai-masak" className={gaya.subjudul}>
          Selesai masak
        </h2>

        {statusMasak === "membaca" && (
          <button
            type="button"
            className={`${gaya.tombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
            onClick={onBukaFormRating}
          >
            Selesai masak
          </button>
        )}

        {(statusMasak === "rating" || statusMasak === "menyimpan") && (
          <div className={gaya.kotakPesan} role="region" aria-label="Beri rating masakan">
            <fieldset className={gaya.fieldset}>
              <legend className={gaya.legend}>Beri rating (1 sampai 5, boleh dilewati)</legend>
              {LABEL_RATING.map((opsi) => (
                <label key={opsi.nilai} className={gaya.barisPilihan}>
                  <input
                    type="radio"
                    name="rating-masakan"
                    value={opsi.nilai}
                    checked={ratingDipilih === opsi.nilai}
                    disabled={statusMasak === "menyimpan"}
                    className={gaya.kotakCek}
                    onChange={() => onPilihRating(opsi.nilai)}
                  />
                  <span>{opsi.teks}</span>
                </label>
              ))}
            </fieldset>

            {pesanGalat && <p role="alert">{pesanGalat}</p>}

            <div className={gaya.kolomAksi}>
              <button
                type="button"
                disabled={statusMasak === "menyimpan" || ratingDipilih === null}
                className={`${gaya.tombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
                onClick={onSimpanDenganRating}
              >
                {statusMasak === "menyimpan" ? "Menyimpan..." : "Simpan rating dan riwayat"}
              </button>
              <button
                type="button"
                disabled={statusMasak === "menyimpan"}
                className={`${gaya.tombol} ${gaya.tombolPenuh}`}
                onClick={onLewatiRating}
              >
                Lewati rating, simpan ke riwayat
              </button>
              <button
                type="button"
                disabled={statusMasak === "menyimpan"}
                className={`${gaya.tombol} ${gaya.tombolPenuh}`}
                onClick={onBatalRating}
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {statusMasak === "tersimpan" && (
          <div className={gaya.kotakPesan} role="status">
            <p>
              {sudahAdaSebelumnya
                ? "Masakan ini sudah tersimpan di riwayat."
                : "Masakan tersimpan di riwayat."}
            </p>
            <div className={gaya.kolomAksi}>
              <Link href="/riwayat" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
                Lihat riwayat
              </Link>
              <Link href="/racik/pilihan" className={`${gaya.tautanTombol} ${gaya.tombolPenuh}`}>
                Kembali ke pilihan menu
              </Link>
              <button
                type="button"
                className={`${gaya.tombol} ${gaya.tombolPenuh}`}
                onClick={onMulaiRacikLagi}
              >
                Racik lagi
              </button>
            </div>
          </div>
        )}
      </section>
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
      onSimpanDenganRating={() => {
        void state.simpanSelesaiMasak(state.ratingDipilih);
      }}
      onLewatiRating={() => {
        void state.simpanSelesaiMasak(null);
      }}
      onMulaiRacikLagi={state.mulaiRacikLagi}
    />
  );
}
