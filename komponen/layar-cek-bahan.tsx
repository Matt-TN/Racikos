"use client";

// Tampilan polos Layar 2: Cek bahan (HITL) sesuai PRD C3.5 dan C6.6.
import Link from "next/link";
import type { FormEvent } from "react";
import type { StatusCariMenu } from "../lib/klien/label";
import type { ItemBahanCek } from "../lib/klien/sesi-racik";
import { useLayarCekBahan } from "../lib/klien/use-layar-cek-bahan";
import gaya from "./layar-polos.module.css";

export type PropsTampilanLayarCekBahan = {
  bahanCek: readonly ItemBahanCek[];
  daftarBahanDasar: readonly string[];
  bahanDasarDipakai: readonly string[];
  inputNama: string;
  tandaBusukBaru: boolean;
  galatInput: string | null;
  statusCari: StatusCariMenu;
  onUbahInputNama: (nilai: string) => void;
  onUbahTandaBusukBaru: (nilai: boolean) => void;
  onKirimTambahBahan: (acara: FormEvent<HTMLFormElement>) => void;
  onKonfirmasiBahan: (id: string) => void;
  onUbahHampirBusuk: (id: string) => void;
  onHapusBahan: (id: string) => void;
  onUbahCentangBahanDasar: (nama: string) => void;
  onMulaiCariMenu: () => void;
};

export function TampilanLayarCekBahan({
  bahanCek,
  daftarBahanDasar,
  bahanDasarDipakai,
  inputNama,
  tandaBusukBaru,
  galatInput,
  statusCari,
  onUbahInputNama,
  onUbahTandaBusukBaru,
  onKirimTambahBahan,
  onKonfirmasiBahan,
  onUbahHampirBusuk,
  onHapusBahan,
  onUbahCentangBahanDasar,
  onMulaiCariMenu,
}: PropsTampilanLayarCekBahan) {
  return (
    <main className={gaya.halaman}>
      <header className={gaya.bagian}>
        <h1 className={gaya.judul}>Cek daftar bahan</h1>
        <p>
          Pastikan bahan yang dikenali benar. Tandai bahan yang hampir busuk supaya diprioritaskan.
        </p>
        <Link href="/racik" className={gaya.tautanTeks}>
          Kembali ke foto bahan
        </Link>
      </header>

      <section className={gaya.bagian} aria-labelledby="judul-daftar-bahan">
        <h2 id="judul-daftar-bahan" className={gaya.subjudul}>
          Bahan kamu ({bahanCek.length})
        </h2>

        {bahanCek.length === 0 ? (
          <p className={gaya.kotakPesan}>
            Daftar bahan masih kosong. Tambahkan minimal 1 bahan selain bahan dasar di bawah.
          </p>
        ) : (
          <ul className={gaya.daftarPolos}>
            {bahanCek.map((item) => (
              <li key={item.id} className={gaya.kartu}>
                <div className={gaya.barisLabel}>
                  <strong>{item.nama}</strong>
                  {!item.yakin && <span className={gaya.labelStatus}>Benar?</span>}
                  {item.hampir_busuk && <span className={gaya.labelStatus}>hampir busuk?</span>}
                </div>

                <div className={gaya.barisAksi}>
                  {!item.yakin && (
                    <button
                      type="button"
                      className={`${gaya.tombol} ${gaya.tombolUtama}`}
                      aria-label={`Ya, ${item.nama} benar`}
                      onClick={() => onKonfirmasiBahan(item.id)}
                    >
                      Ya
                    </button>
                  )}

                  <button
                    type="button"
                    className={gaya.tombol}
                    onClick={() => onUbahHampirBusuk(item.id)}
                  >
                    {item.hampir_busuk ? "Hapus tanda hampir busuk" : "Tandai hampir busuk?"}
                  </button>

                  <button
                    type="button"
                    className={gaya.tombol}
                    aria-label={`Hapus ${item.nama}`}
                    onClick={() => onHapusBahan(item.id)}
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={gaya.bagian} aria-labelledby="judul-tambah-bahan">
        <h2 id="judul-tambah-bahan" className={gaya.subjudul}>
          Tambah bahan
        </h2>
        <form className={gaya.bagian} onSubmit={onKirimTambahBahan} noValidate>
          <div className={gaya.bagian}>
            <label htmlFor="input-tambah-bahan">Nama bahan</label>
            <input
              id="input-tambah-bahan"
              type="text"
              value={inputNama}
              placeholder="Contoh: telur, bayam, tahu"
              aria-invalid={Boolean(galatInput)}
              aria-describedby={galatInput ? "galat-tambah-bahan" : undefined}
              className={gaya.inputTeks}
              onChange={(e) => onUbahInputNama(e.target.value)}
            />
            {galatInput && (
              <p id="galat-tambah-bahan" role="alert">
                {galatInput}
              </p>
            )}
          </div>

          <label className={gaya.barisPilihan}>
            <input
              type="checkbox"
              className={gaya.kotakCek}
              checked={tandaBusukBaru}
              onChange={(e) => onUbahTandaBusukBaru(e.target.checked)}
            />
            <span>Tandai bahan ini hampir busuk?</span>
          </label>

          <button type="submit" className={gaya.tombol}>
            Tambah bahan
          </button>
        </form>
      </section>

      <section className={gaya.bagian} aria-labelledby="judul-bahan-dasar">
        <fieldset className={gaya.fieldset}>
          <legend id="judul-bahan-dasar" className={gaya.legend}>
            Bahan dasar dari profil
          </legend>
          {daftarBahanDasar.length === 0 ? (
            <p>Belum ada bahan dasar di profilmu.</p>
          ) : (
            <>
              <p>Hapus centang kalau bahannya sedang habis.</p>
              {daftarBahanDasar.map((nama) => (
                <label key={nama} className={gaya.barisPilihan}>
                  <input
                    type="checkbox"
                    className={gaya.kotakCek}
                    checked={bahanDasarDipakai.includes(nama)}
                    onChange={() => onUbahCentangBahanDasar(nama)}
                  />
                  <span>{nama}</span>
                </label>
              ))}
            </>
          )}
        </fieldset>
      </section>

      <section className={gaya.bagian} aria-label="Cari menu">
        {!statusCari.boleh && statusCari.alasan && (
          <p role="status" className={gaya.kotakPesan}>
            {statusCari.alasan}
          </p>
        )}
        <button
          type="button"
          disabled={!statusCari.boleh}
          className={`${gaya.tombol} ${gaya.tombolUtama} ${gaya.tombolPenuh}`}
          onClick={onMulaiCariMenu}
        >
          Cari menu
        </button>
      </section>
    </main>
  );
}

export function LayarCekBahan({ bahanDasarProfil }: { bahanDasarProfil: readonly string[] }) {
  const state = useLayarCekBahan(bahanDasarProfil);

  // Saat halaman dimuat ulang, daftar dibaca dulu dari sessionStorage; jangan tampil seolah kosong
  if (!state.sesiSiap) {
    return (
      <main className={gaya.halaman} aria-busy="true">
        <h1 className={gaya.judul}>Cek daftar bahan</h1>
        <p role="status">Memuat daftar bahan...</p>
      </main>
    );
  }

  return (
    <TampilanLayarCekBahan
      bahanCek={state.bahanCek}
      daftarBahanDasar={state.daftarBahanDasar}
      bahanDasarDipakai={state.bahanDasarDipakai}
      inputNama={state.inputNama}
      tandaBusukBaru={state.tandaBusukBaru}
      galatInput={state.galatInput}
      statusCari={state.statusCari}
      onUbahInputNama={state.ubahInputNama}
      onUbahTandaBusukBaru={state.setTandaBusukBaru}
      onKirimTambahBahan={state.kirimTambahBahan}
      onKonfirmasiBahan={state.konfirmasiBahan}
      onUbahHampirBusuk={state.ubahHampirBusuk}
      onHapusBahan={state.hapusBahan}
      onUbahCentangBahanDasar={state.ubahCentangBahanDasar}
      onMulaiCariMenu={state.mulaiCariMenu}
    />
  );
}
