"use client";

// Layar 1: Foto bahan (PRD C3.4, C6.6, DESIGN.md).
// Bergaya kamera-first: 1 tombol kamera besar + galeri kecil saat kosong; pratinjau penuh + "Kenali bahan" saat ada foto.
import Link from "next/link";
import { useRef, useState } from "react";
import type { KodeGalatApi } from "../lib/klien/api";
import { MAKS_FOTO, type FotoGagal } from "../lib/klien/gambar";
import { useLayarFoto, type FotoDipilih } from "../lib/klien/use-layar-foto";
import { IkonGaleri, IkonKamera, IkonSilang } from "./ikon";
import { IlustrasiPiringBahan } from "./ilustrasi";
import gaya from "./tampilan.module.css";

export type PropertiTampilanLayarFoto = {
  daftarFoto: ReadonlyArray<Pick<FotoDipilih, "id" | "nama" | "urlPratinjau">>;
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
}: PropertiTampilanLayarFoto) {
  const refKamera = useRef<HTMLInputElement | null>(null);
  const refGaleri = useRef<HTMLInputElement | null>(null);
  const [indeksDipilih, setIndeksDipilih] = useState(0);

  const jumlah = daftarFoto.length;
  const sudahPenuh = jumlah >= MAKS_FOTO;
  const indeksAktif = jumlah > 0 ? Math.min(indeksDipilih, jumlah - 1) : 0;
  const fotoAktif = jumlah > 0 ? daftarFoto[indeksAktif] : null;

  function tanganiPilihFoto(berkas: FileList | null) {
    if (berkas && berkas.length > 0) {
      const jumlahBaru = Math.min(MAKS_FOTO, jumlah + berkas.length);
      setIndeksDipilih(Math.max(0, jumlahBaru - 1));
    }
    onTambahFoto(berkas);
  }

  return (
    <main className={gaya.halamanKamera}>
      <header className={gaya.kepalaAtas}>
        <h1 className={gaya.judulHalaman}>Foto bahan yang kamu punya</h1>
        <span className={gaya.penghitung}>
          {jumlah}/{MAKS_FOTO} foto
        </span>
      </header>

      <input
        ref={refKamera}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label="Ambil foto dari kamera"
        disabled={sedangMengenali || sudahPenuh}
        onChange={(acara) => {
          tanganiPilihFoto(acara.target.files);
          acara.target.value = "";
        }}
      />

      <input
        ref={refGaleri}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        aria-label="Pilih foto dari galeri"
        disabled={sedangMengenali || sudahPenuh}
        onChange={(acara) => {
          tanganiPilihFoto(acara.target.files);
          acara.target.value = "";
        }}
      />

      {fotoAktif ? (
        <>
          <div className={`${gaya.panggungFoto} ${gaya.panggungAdaFoto}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fotoAktif.urlPratinjau}
              alt={`Foto bahan ${indeksAktif + 1}: ${fotoAktif.nama}`}
              className={gaya.pratinjauUtama}
            />
            <button
              type="button"
              className={gaya.tombolHapusFoto}
              aria-label={`Hapus foto ${indeksAktif + 1}`}
              disabled={sedangMengenali}
              onClick={() => onHapusFoto(fotoAktif.id)}
            >
              <span className={gaya.lingkarHapusFoto} aria-hidden="true">
                <IkonSilang className={gaya.ikonKecil} strokeWidth={2.5} />
              </span>
            </button>
          </div>

          <div className={gaya.jalurMiniatur} role="list" aria-label="Daftar foto terpilih">
            {daftarFoto.map((foto, indeks) => (
              <button
                key={foto.id}
                type="button"
                role="listitem"
                className={gaya.tombolMiniatur}
                aria-current={indeks === indeksAktif ? "true" : undefined}
                aria-label={`Pilih foto ${indeks + 1}`}
                disabled={sedangMengenali}
                onClick={() => setIndeksDipilih(indeks)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={foto.urlPratinjau}
                  alt={`Miniatur foto ${indeks + 1}`}
                  className={gaya.gambarMiniatur}
                />
              </button>
            ))}

            <div className={gaya.grupTambahFoto}>
              <button
                type="button"
                className={gaya.tombolTambahMini}
                aria-label="Ambil foto lagi dengan kamera"
                disabled={sedangMengenali || sudahPenuh}
                onClick={() => refKamera.current?.click()}
              >
                <IkonKamera className={gaya.ikonKecil} strokeWidth={2.2} />
                <span>Kamera</span>
              </button>
              <button
                type="button"
                className={gaya.tombolTambahMini}
                aria-label="Tambah foto dari galeri"
                disabled={sedangMengenali || sudahPenuh}
                onClick={() => refGaleri.current?.click()}
              >
                <IkonGaleri className={gaya.ikonKecil} strokeWidth={2.2} />
                <span>Galeri</span>
              </button>
            </div>
          </div>

          <p className={gaya.barisPrivasi}>
            Foto diproses Google untuk kenali bahan, tidak disimpan Racikos.
          </p>
        </>
      ) : (
        <div className={gaya.panggungFoto}>
          <div className={gaya.bingkaiKosong}>
            <span className={`${gaya.sudutBingkai} ${gaya.sudutKA}`} aria-hidden="true" />
            <span className={`${gaya.sudutBingkai} ${gaya.sudutKB}`} aria-hidden="true" />
            <span className={`${gaya.sudutBingkai} ${gaya.sudutBA}`} aria-hidden="true" />
            <span className={`${gaya.sudutBingkai} ${gaya.sudutBB}`} aria-hidden="true" />
            <IlustrasiPiringBahan className={gaya.ilustrasiKosong} />
            <p className={gaya.judulKosong}>Belum ada foto dipilih</p>
            <p className={gaya.subKosong}>
              Bisa sampai {MAKS_FOTO} foto. Foto diproses Google untuk kenali bahan, tidak disimpan
              Racikos.
            </p>
          </div>
        </div>
      )}

      {peringatanBatas ? (
        <p className={gaya.pesanPeringatan} role="status">
          {peringatanBatas}
        </p>
      ) : null}

      {fotoGagal.length > 0 ? (
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>Sebagian foto tidak bisa dibaca:</p>
          <ul className={gaya.daftarGagal}>
            {fotoGagal.map((item) => (
              <li key={`${item.nama}-${item.pesan}`}>
                {item.nama}: {item.pesan}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {sedangMengenali ? (
        <p className={gaya.pesanPeringatan} role="status">
          Sedang mengenali bahan dari foto...
        </p>
      ) : null}

      {pesanGalat ? (
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>{pesanGalat}</p>
          {kodeGalat === "KUOTA_HABIS" ? (
            <p className={gaya.pesanRedup}>
              Kuota AI gratis sedang penuh. Kamu tetap bisa lanjut dengan mengetik bahan.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className={gaya.kakiKamera}>
        {fotoAktif ? (
          <button
            type="button"
            className={`${gaya.tombolUtama} ${gaya.penuh}`}
            disabled={sedangMengenali}
            onClick={onKenaliBahan}
          >
            {sedangMengenali ? "Sedang mengenali..." : "Kenali bahan"}
          </button>
        ) : (
          <div className={gaya.dekKamera}>
            <button
              type="button"
              className={gaya.tombolGaleriKecil}
              disabled={sedangMengenali}
              onClick={() => refGaleri.current?.click()}
            >
              <IkonGaleri className={gaya.ikonTombol} />
              <span>Galeri</span>
            </button>
            <button
              type="button"
              className={`${gaya.tombolUtama} ${gaya.tombolKameraBesar}`}
              disabled={sedangMengenali}
              onClick={() => refKamera.current?.click()}
            >
              <IkonKamera className={gaya.ikonTombol} strokeWidth={2.2} />
              <span>Ambil foto</span>
            </button>
          </div>
        )}

        <button
          type="button"
          className={gaya.tautanAksi}
          disabled={sedangMengenali}
          onClick={onKetikBahanSaja}
        >
          Ketik bahan saja
        </button>
      </div>

      {adaDaftarBerjalan || adaHasilResep ? (
        <section className={gaya.kartuStatus} aria-label="Sesi berjalan">
          <p className={gaya.pesanRedup}>Ada sesi racik yang masih berjalan.</p>
          <div className={gaya.tumpukAksi}>
            {adaDaftarBerjalan ? (
              <Link href="/racik/cek" className={`${gaya.tombolSekunder} ${gaya.penuh}`}>
                Lanjut cek bahan
              </Link>
            ) : null}
            {adaHasilResep ? (
              <Link href="/racik/pilihan" className={`${gaya.tombolSekunder} ${gaya.penuh}`}>
                Lihat pilihan menu terakhir
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}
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
      onKenaliBahan={() => void state.kenaliBahan()}
      onKetikBahanSaja={state.ketikBahanSaja}
    />
  );
}
