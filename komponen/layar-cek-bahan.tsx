"use client";

// Layar 2: Cek bahan (HITL) sesuai PRD C3.5, C6.6, dan DESIGN.md.
// Baris bergaya Spotify dengan gambar bahan solid, silang untuk "Benar?",
// tekan lama atau ketuk untuk membuka lembar bawah, dan tanpa bahan ganda di Bahan dasar.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { SELERA, type Selera } from "../lib/kontrak";
import {
  LABEL_SELERA,
  kapitalAwal,
  saringBahanDasarTampil,
  type StatusCariMenu,
} from "../lib/klien/label";
import { butuhCekHampirBusuk, type ItemBahanCek } from "../lib/klien/sesi-racik";
import { useLayarCekBahan } from "../lib/klien/use-layar-cek-bahan";
import {
  IkonCentang,
  IkonHapus,
  IkonJam,
  IkonLingkarCentang,
  IkonSilang,
} from "./ikon";
import { IlustrasiBahan } from "./ilustrasi";
import { LembarBawah } from "./lembar-bawah";
import gaya from "./tampilan.module.css";

export type PropertiTampilanLayarCekBahan = {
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
  onUbahHampirBusuk: (id: string, hampirBusuk?: boolean) => void;
  onHapusBahan: (id: string) => void;
  onUbahCentangBahanDasar: (nama: string) => void;
  selera?: Selera;
  onUbahSelera?: (selera?: Selera) => void;
  onMulaiCariMenu: () => void;
};

type StatusBaris = {
  teks: string;
  peringatan: boolean;
};

type ModeLembar = "konfirmasi" | "ubah";

type LembarAktif = {
  id: string;
  mode: ModeLembar;
  dariKeyboard: boolean;
};

function statusBarisBahan(item: ItemBahanCek): StatusBaris {
  const cekBusuk = butuhCekHampirBusuk(item);
  if (!item.yakin && cekBusuk) return { teks: "Benar? · Hampir busuk?", peringatan: true };
  if (!item.yakin && item.hampir_busuk) return { teks: "Benar? · Hampir busuk", peringatan: true };
  if (!item.yakin) return { teks: "Benar?", peringatan: true };
  if (cekBusuk) return { teks: "Hampir busuk?", peringatan: true };
  if (item.hampir_busuk) return { teks: "Hampir busuk", peringatan: true };
  return {
    teks: item.asal === "manual" ? "Ditambah manual" : "Dari foto",
    peringatan: false,
  };
}

export function TampilanLayarCekBahan({
  bahanCek,
  daftarBahanDasar,
  bahanDasarDipakai,
  inputNama,
  galatInput,
  statusCari,
  onUbahInputNama,
  onKirimTambahBahan,
  onKonfirmasiBahan,
  onUbahHampirBusuk,
  onHapusBahan,
  onUbahCentangBahanDasar,
  selera,
  onUbahSelera,
  onMulaiCariMenu,
}: PropertiTampilanLayarCekBahan) {
  const [lembarAktif, setLembarAktif] = useState<LembarAktif | null>(null);

  // Pelindung klik semu sesudah long press agar melepas jari tidak langsung menutup lembar
  // dan tidak sengaja menekan tombol di dalam lembar.
  const refTimerTekan = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refAwalTekan = useRef<{ x: number; y: number } | null>(null);
  const refBlokirKlik = useRef(false);

  const batalkanTimerTekan = useCallback(() => {
    if (refTimerTekan.current) {
      clearTimeout(refTimerTekan.current);
      refTimerTekan.current = null;
    }
  }, []);

  useEffect(() => {
    function bukaBlokirKlik() {
      // Sentuhan atau tombol keyboard baru yang disengaja langsung membuka kembali klik normal.
      refBlokirKlik.current = false;
    }

    function saatKlikCapture(acara: MouseEvent) {
      if (!refBlokirKlik.current) return;
      refBlokirKlik.current = false;
      acara.preventDefault();
      acara.stopPropagation();
    }

    window.addEventListener("pointerdown", bukaBlokirKlik, true);
    window.addEventListener("keydown", bukaBlokirKlik, true);
    window.addEventListener("click", saatKlikCapture, true);
    return () => {
      batalkanTimerTekan();
      window.removeEventListener("pointerdown", bukaBlokirKlik, true);
      window.removeEventListener("keydown", bukaBlokirKlik, true);
      window.removeEventListener("click", saatKlikCapture, true);
    };
  }, [batalkanTimerTekan]);

  const tutupLembar = useCallback(() => {
    setLembarAktif(null);
  }, []);

  function mulaiTekanLama(
    id: string,
    acara: React.PointerEvent<HTMLButtonElement>,
  ) {
    if (acara.pointerType === "mouse" && acara.button !== 0) return;
    refAwalTekan.current = { x: acara.clientX, y: acara.clientY };
    batalkanTimerTekan();
    refTimerTekan.current = setTimeout(() => {
      refTimerTekan.current = null;
      refBlokirKlik.current = true;
      setLembarAktif({ id, mode: "ubah", dariKeyboard: false });
    }, 450);
  }

  function gerakTekan(acara: React.PointerEvent<HTMLButtonElement>) {
    if (!refTimerTekan.current || !refAwalTekan.current) return;
    const dx = acara.clientX - refAwalTekan.current.x;
    const dy = acara.clientY - refAwalTekan.current.y;
    if (Math.hypot(dx, dy) > 10) {
      batalkanTimerTekan();
    }
  }

  const itemLembar = lembarAktif
    ? (bahanCek.find((item) => item.id === lembarAktif.id) ?? null)
    : null;
  const statusItemLembar = itemLembar ? statusBarisBahan(itemLembar) : null;
  const lembarCekBusuk = itemLembar ? butuhCekHampirBusuk(itemLembar) : false;

  // Bahan yang sudah ada di daftar utama tidak ikut ditampilkan di Bahan dasar.
  const bahanDasarTampil = saringBahanDasarTampil(daftarBahanDasar, bahanCek);

  return (
    <main className={gaya.halaman}>
      <header className={gaya.kepalaAtas}>
        <h1 className={gaya.judulHalaman}>Cek bahan dulu, yuk</h1>
        <span className={gaya.penghitung}>{bahanCek.length} bahan</span>
      </header>

      <section aria-labelledby="judul-daftar-bahan">
        <h2 id="judul-daftar-bahan" className="sr-only">
          Bahan kamu ({bahanCek.length})
        </h2>
        <p className={gaya.petunjukDaftar}>Ketuk atau tekan lama bahan untuk ubah.</p>

        {bahanCek.length === 0 ? (
          <p className={gaya.catatanKosong}>
            Daftar bahan masih kosong. Ketik bahan yang kamu punya di bawah.
          </p>
        ) : (
          <ul className={gaya.daftarBahan}>
            {bahanCek.map((item) => {
              const label = kapitalAwal(item.nama);
              const status = statusBarisBahan(item);
              const ariaKanan = item.yakin
                ? `${label} sudah dikonfirmasi. Ketuk untuk ubah.`
                : `Jawab Benar? untuk ${item.nama}`;

              return (
                <li
                  key={item.id}
                  className={gaya.barisBahan}
                  onContextMenu={(acara) => acara.preventDefault()}
                >
                  <button
                    type="button"
                    className={gaya.tombolBarisBahan}
                    aria-label={`${label}, ${status.teks}. Ketuk atau tekan lama untuk ubah.`}
                    onPointerDown={(acara) => mulaiTekanLama(item.id, acara)}
                    onPointerMove={gerakTekan}
                    onPointerUp={batalkanTimerTekan}
                    onPointerCancel={batalkanTimerTekan}
                    onClick={(acara) => {
                      batalkanTimerTekan();
                      setLembarAktif({
                        id: item.id,
                        mode: "ubah",
                        dariKeyboard: acara.detail === 0,
                      });
                    }}
                  >
                    <span className={gaya.wadahGambarBahan} aria-hidden="true">
                      <IlustrasiBahan nama={item.nama} className={gaya.gambarBahan} />
                    </span>
                    <span className={gaya.teksBarisBahan}>
                      <span className={gaya.namaBahan}>{label}</span>
                      <span
                        className={`${gaya.statusBahan} ${
                          status.peringatan ? gaya.statusBahanPeringatan : ""
                        }`}
                      >
                        {status.teks}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={gaya.tombolCentangBaris}
                    aria-label={ariaKanan}
                    onClick={(acara) =>
                      setLembarAktif({
                        id: item.id,
                        mode: item.yakin ? "ubah" : "konfirmasi",
                        dariKeyboard: acara.detail === 0,
                      })
                    }
                  >
                    <span
                      className={`${gaya.lingkarStatus} ${
                        item.yakin ? gaya.lingkarYakin : gaya.lingkarBelumYakin
                      }`}
                      aria-hidden="true"
                    >
                      {item.yakin ? (
                        <IkonCentang className={gaya.ikonStatusBaris} strokeWidth={3} />
                      ) : (
                        <IkonSilang className={gaya.ikonStatusBaris} strokeWidth={2.8} />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <form className={gaya.formTambah} onSubmit={onKirimTambahBahan} noValidate>
        <label htmlFor="tambah-bahan" className="sr-only">
          Tambah bahan lain
        </label>
        <div className={gaya.barisTambah}>
          <input
            id="tambah-bahan"
            type="text"
            className={gaya.inputTeks}
            value={inputNama}
            maxLength={45}
            placeholder="Tambah bahan (mis. tahu)"
            autoComplete="off"
            onChange={(acara) => onUbahInputNama(acara.target.value)}
          />
          <button type="submit" className={gaya.tombolSekunder}>
            Tambah
          </button>
        </div>

        {galatInput ? (
          <p className={gaya.pesanGalat} role="alert">
            {galatInput}
          </p>
        ) : null}
      </form>

      {bahanDasarTampil.length > 0 ? (
        <section className={gaya.seksi} aria-labelledby="judul-bahan-dasar">
          <div className={gaya.kepalaSeksi}>
            <h2 id="judul-bahan-dasar" className={gaya.judulSeksi}>
              Bahan dasar yang biasa kamu punya
            </h2>
            <span className={gaya.petunjukSeksi}>Ketuk kalau habis</span>
          </div>

          <div className={gaya.gridCentang}>
            {bahanDasarTampil.map((nama) => {
              const dipilih = bahanDasarDipakai.includes(nama);
              return (
                <label
                  key={nama}
                  className={`${gaya.labelCentang} ${dipilih ? gaya.labelCentangAktif : ""}`}
                >
                  <input
                    type="checkbox"
                    className={gaya.kotakCentangAsli}
                    checked={dipilih}
                    onChange={() => onUbahCentangBahanDasar(nama)}
                  />
                  <span className={!dipilih ? gaya.labelCoret : undefined}>
                    {kapitalAwal(nama)}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className={gaya.seksi}>
        <label htmlFor="pilih-selera" className={gaya.judulSeksi}>
          Lagi mau masakan apa?
        </label>
        <select
          id="pilih-selera"
          className={gaya.inputTeks}
          style={{ flex: "none" }}
          value={selera ?? ""}
          onChange={(acara) => onUbahSelera?.(SELERA.find((s) => s === acara.target.value))}
        >
          <option value="">Bebas</option>
          {SELERA.map((s) => (
            <option key={s} value={s}>
              {LABEL_SELERA[s]}
            </option>
          ))}
        </select>
      </section>

      <div className={gaya.barCtaBawah}>
        {!statusCari.boleh && statusCari.alasan ? (
          <p className={gaya.pesanPeringatan} role="status">
            {statusCari.alasan}
          </p>
        ) : null}

        <button
          type="button"
          className={`${gaya.tombolUtama} ${gaya.penuh}`}
          disabled={!statusCari.boleh}
          onClick={onMulaiCariMenu}
        >
          Cari menu
        </button>
      </div>

      <LembarBawah
        terbuka={Boolean(itemLembar && lembarAktif)}
        judul={itemLembar ? kapitalAwal(itemLembar.nama) : ""}
        subjudul={statusItemLembar?.teks}
        subjudulPeringatan={statusItemLembar?.peringatan}
        ilustrasi={
          itemLembar ? (
            <span className={gaya.wadahGambarBahan} aria-hidden="true">
              <IlustrasiBahan nama={itemLembar.nama} className={gaya.gambarBahan} />
            </span>
          ) : null
        }
        labelTutup="Tutup pilihan bahan"
        fokusDariKeyboard={lembarAktif?.dariKeyboard ?? false}
        onTutup={tutupLembar}
      >
        {itemLembar && lembarAktif ? (
          <div className={gaya.daftarAksiLembar}>
            {lembarAktif.mode === "konfirmasi" ? (
              <>
                <button
                  type="button"
                  className={gaya.tombolAksiLembar}
                  onClick={() => {
                    onKonfirmasiBahan(itemLembar.id);
                    tutupLembar();
                  }}
                >
                  <IkonLingkarCentang className={gaya.ikonTombol} />
                  <span>Ya, benar</span>
                </button>
                <button
                  type="button"
                  className={`${gaya.tombolAksiLembar} ${gaya.tombolAksiBahaya}`}
                  onClick={() => {
                    onHapusBahan(itemLembar.id);
                    tutupLembar();
                  }}
                >
                  <IkonHapus className={gaya.ikonTombol} />
                  <span>Hapus</span>
                </button>
              </>
            ) : lembarCekBusuk ? (
              <>
                <button
                  type="button"
                  className={gaya.tombolAksiLembar}
                  onClick={() => {
                    onUbahHampirBusuk(itemLembar.id, true);
                    tutupLembar();
                  }}
                >
                  <IkonLingkarCentang className={gaya.ikonTombol} />
                  <span>Ya, hampir busuk</span>
                </button>
                <button
                  type="button"
                  className={gaya.tombolAksiLembar}
                  onClick={() => {
                    onUbahHampirBusuk(itemLembar.id, false);
                    tutupLembar();
                  }}
                >
                  <IkonJam className={gaya.ikonTombol} />
                  <span>Hapus tanda</span>
                </button>
                <button
                  type="button"
                  className={`${gaya.tombolAksiLembar} ${gaya.tombolAksiBahaya}`}
                  onClick={() => {
                    onHapusBahan(itemLembar.id);
                    tutupLembar();
                  }}
                >
                  <IkonHapus className={gaya.ikonTombol} />
                  <span>Hapus</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={gaya.tombolAksiLembar}
                  onClick={() => {
                    onUbahHampirBusuk(itemLembar.id, !itemLembar.hampir_busuk);
                    tutupLembar();
                  }}
                >
                  <IkonJam className={gaya.ikonTombol} />
                  <span>
                    {itemLembar.hampir_busuk ? "Hapus tanda hampir busuk" : "Tandai hampir busuk"}
                  </span>
                </button>
                <button
                  type="button"
                  className={`${gaya.tombolAksiLembar} ${gaya.tombolAksiBahaya}`}
                  onClick={() => {
                    onHapusBahan(itemLembar.id);
                    tutupLembar();
                  }}
                >
                  <IkonHapus className={gaya.ikonTombol} />
                  <span>Hapus</span>
                </button>
              </>
            )}
          </div>
        ) : null}
      </LembarBawah>
    </main>
  );
}

export function LayarCekBahan({ bahanDasarProfil }: { bahanDasarProfil: readonly string[] }) {
  const state = useLayarCekBahan(bahanDasarProfil);
  if (!state.sesiSiap) {
    return (
      <main className={gaya.halaman}>
        <header className={gaya.kepalaAtas}>
          <h1 className={gaya.judulHalaman}>Cek bahan dulu, yuk</h1>
        </header>
        <p className={gaya.pesanRedup} role="status">
          Memuat daftar bahan...
        </p>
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
      selera={state.selera}
      onUbahSelera={state.aturSelera}
      onMulaiCariMenu={state.mulaiCariMenu}
    />
  );
}
