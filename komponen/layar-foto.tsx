"use client";

// Tampilan polos Layar 1: Foto bahan (PRD C3.4, C6.6).
import Link from "next/link";
import { useRef } from "react";
import type { KodeGalatApi } from "../lib/klien/api";
import { MAKS_FOTO, type FotoGagal } from "../lib/klien/gambar";
import { useLayarFoto, type FotoDipilih } from "../lib/klien/use-layar-foto";
import gaya from "./layar-polos.module.css";

export type PropsTampilanLayarFoto = {
  daftarFoto: readonly Pick<FotoDipilih, "id" | "nama" | "urlPratinjau">[];
  sedangMengenali: boolean;
  fotoGagal: readonly FotoGagal[];
  pesanGalat: string | null;
  kodeGalat: KodeGalatApi | null;
  peringatanBatas: string | null;
  adaDaftarBerjalan: boolean;
  adaHasilResep: boolean;
  onTambahFoto: (berkas: FileList | null) => void;
  onHapusFoto: (id: string) => void;
  onKenaliBahan: () => void;
  onKetikBahanSaja: () => void;
};

export function TampilanLayarFoto({
  daftarFoto,
  sedangMengenali,
  fotoGagal,
  pesanGalat,
  kodeGalat,
  peringatanBatas,
  adaDaftarBerjalan,
  adaHasilResep,
  onTambahFoto,
  onHapusFoto,
  onKenaliBahan,
  onKetikBahanSaja,
}: PropsTampilanLayarFoto) {
  const refKamera = useRef<HTMLInputElement>(null);
  const refGaleri = useRef<HTMLInputElement>(null);
  const penuh = daftarFoto.length >= MAKS_FOTO;

  return (
    <main className={gaya.halaman} aria-busy={sedangMengenali}>
      <header className={gaya.bagian}>
        <h1 className={gaya.judul}>Foto bahan di kos</h1>
        <p>
          Potret bahan yang ada di kulkas atau meja kos (maksimal {MAKS_FOTO} foto). Potret bahan
          saja, jangan isi kamar atau wajah. Foto diproses Google dan tidak disimpan Racikos.
        </p>
      </header>

      {(adaDaftarBerjalan || adaHasilResep) && (
        <section className={gaya.kotakPesan} aria-label="Sesi yang sedang berjalan">
          <p>Kamu masih punya sesi racik di tab ini.</p>
          <div className={gaya.barisAksi}>
            {adaDaftarBerjalan && (
              <Link href="/racik/cek" className={gaya.tautanTombol}>
                Lanjut cek bahan
              </Link>
            )}
            {adaHasilResep && (
              <Link href="/racik/pilihan" className={gaya.tautanTombol}>
                Lihat pilihan menu
              </Link>
            )}
          </div>
        </section>
      )}

      <section className={gaya.bagian} aria-labelledby="judul-pilih-foto">
        <h2 id="judul-pilih-foto" className={gaya.subjudul}>
          Pilih foto ({daftarFoto.length} dari {MAKS_FOTO})
        </h2>

        {/* Input kamera dan galeri dipisah sesuai PRD C3.4 */}
        <input
          ref={refKamera}
          type="file"
          accept="image/*"
          capture="environment"
          tabIndex={-1}
          aria-hidden="true"
          className={gaya.inputTersembunyi}
          onChange={(e) => {
            onTambahFoto(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={refGaleri}
          type="file"
          accept="image/*"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          className={gaya.inputTersembunyi}
          onChange={(e) => {
            onTambahFoto(e.target.files);
            e.target.value = "";
          }}
        />

        <div className={gaya.kolomAksi}>
          <button
            type="button"
            disabled={sedangMengenali || penuh}
            className={`${gaya.tombol} ${gaya.tombolPenuh}`}
            onClick={() => refKamera.current?.click()}
          >
            Ambil foto
          </button>
          <button
            type="button"
            disabled={sedangMengenali || penuh}
            className={`${gaya.tombol} ${gaya.tombolPenuh}`}
            onClick={() => refGaleri.current?.click()}
          >
            Pilih dari galeri
          </button>
        </div>

        {peringatanBatas && <p role="status">{peringatanBatas}</p>}

        {daftarFoto.length === 0 ? (
          <p>Belum ada foto dipilih. Ambil foto bahanmu, atau langsung ketik bahan di bawah.</p>
        ) : (
          <ul className={gaya.gridFoto} aria-label="Daftar foto terpilih">
            {daftarFoto.map((foto, indeks) => (
              <li key={foto.id} className={gaya.itemFoto}>
                {/* URL blob sementara di memori browser (PRD C3.4), tidak bisa memakai next/image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={foto.urlPratinjau}
                  alt={`Foto bahan ${indeks + 1}: ${foto.nama}`}
                  className={gaya.pratinjauFoto}
                />
                <button
                  type="button"
                  disabled={sedangMengenali}
                  className={`${gaya.tombol} ${gaya.tombolPenuh}`}
                  aria-label={`Hapus foto ${indeks + 1}`}
                  onClick={() => onHapusFoto(foto.id)}
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {fotoGagal.length > 0 && (
        <section className={gaya.kotakPesan} role="alert" aria-label="Foto tidak bisa dibaca">
          <p>Sebagian foto tidak bisa dibaca browser:</p>
          <ul className={gaya.daftarPoin}>
            {fotoGagal.map((item, idx) => (
              <li key={`${item.nama}-${idx}`}>
                {item.nama}: {item.pesan}
              </li>
            ))}
          </ul>
        </section>
      )}

      {sedangMengenali && (
        <section className={gaya.kotakPesan} role="status" aria-live="polite">
          <p>Sedang mengenali bahan dari foto...</p>
          <p>Mohon tunggu sebentar, paling lama 90 detik.</p>
        </section>
      )}

      {pesanGalat && (
        <section className={gaya.kotakPesan} role="alert">
          <p>
            {kodeGalat === "KUOTA_HABIS"
              ? "Kuota AI gratis sedang penuh. Kamu masih bisa mengetik bahan manual atau coba lagi beberapa menit lagi."
              : pesanGalat}
          </p>
          <div className={gaya.barisAksi}>
            {daftarFoto.length > 0 && (
              <button
                type="button"
                disabled={sedangMengenali}
                className={gaya.tombol}
                onClick={onKenaliBahan}
              >
                Coba lagi
              </button>
            )}
            <button
              type="button"
              disabled={sedangMengenali}
              className={gaya.tombol}
              onClick={onKetikBahanSaja}
            >
              Ketik bahan saja
            </button>
          </div>
        </section>
      )}

      <section className={gaya.kolomAksi} aria-label="Langkah berikutnya">
        <button
          type="button"
          disabled={daftarFoto.length === 0 || sedangMengenali}
          className={`${gaya.tombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
          onClick={onKenaliBahan}
        >
          {sedangMengenali ? "Mengenali bahan..." : "Kenali bahan"}
        </button>

        <button
          type="button"
          disabled={sedangMengenali}
          className={`${gaya.tombol} ${gaya.tombolPenuh}`}
          onClick={onKetikBahanSaja}
        >
          Ketik bahan saja
        </button>
      </section>
    </main>
  );
}

export function LayarFoto({ bahanDasarProfil }: { bahanDasarProfil: readonly string[] }) {
  const state = useLayarFoto(bahanDasarProfil);

  return (
    <TampilanLayarFoto
      daftarFoto={state.daftarFoto}
      sedangMengenali={state.sedangMengenali}
      fotoGagal={state.fotoGagal}
      pesanGalat={state.pesanGalat}
      kodeGalat={state.kodeGalat}
      peringatanBatas={state.peringatanBatas}
      adaDaftarBerjalan={state.adaDaftarBerjalan}
      adaHasilResep={state.adaHasilResep}
      onTambahFoto={state.tambahFoto}
      onHapusFoto={state.hapusFoto}
      onKenaliBahan={() => {
        void state.kenaliBahan();
      }}
      onKetikBahanSaja={state.ketikBahanSaja}
    />
  );
}
