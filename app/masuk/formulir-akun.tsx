"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import gayaKomponen from "@/komponen/tampilan.module.css";
import { pesanAkun } from "@/lib/klien/pesan-akun";
import { buatKlienBrowser } from "@/lib/supabase/browser";
import gaya from "./masuk.module.css";

export function FormulirAkun({ daftar }: { daftar: boolean }) {
  const [pesan, setPesan] = useState("");
  const [memproses, setMemproses] = useState(false);
  const [lihatSandi, setLihatSandi] = useState(false);

  async function kirim(acara: FormEvent<HTMLFormElement>) {
    acara.preventDefault();
    const isi = new FormData(acara.currentTarget);
    const email = String(isi.get("email")).trim();
    const password = String(isi.get("sandi"));

    if (!email || !password) return setPesan("Isi email dan kata sandi dulu.");
    if (daftar && password.length < 8) return setPesan(pesanAkun({ code: "weak_password" }));
    if (daftar && !isi.get("setuju")) return setPesan("Baca dan centang pemberitahuan privasi dulu.");
    if (daftar && !isi.get("umur")) {
      return setPesan("Racikos hanya untuk umur 18 tahun ke atas. Centang konfirmasi umur dulu.");
    }

    setPesan("");
    setMemproses(true);
    const { auth } = buatKlienBrowser();
    const { data, error } = daftar
      ? await auth.signUp({
          email,
          password,
          options: { data: { setuju_privasi_pada: new Date().toISOString() } },
        })
      : await auth.signInWithPassword({ email, password });

    if (data.session) {
      // Muat halaman penuh, supaya server membaca cookie sesi yang baru
      location.assign(daftar ? "/profil-awal" : "/racik");
      return;
    }
    // Tanpa galat dan tanpa sesi: konfirmasi email di Supabase masih menyala (A10)
    setPesan(error ? pesanAkun(error) : "Akun belum bisa dipakai. Hubungi tim Racikos.");
    setMemproses(false);
  }

  // method="post": kalau dikirim sebelum JavaScript siap, kata sandi tidak masuk ke alamat halaman
  return (
    <form className={gaya.formulir} method="post" noValidate onSubmit={kirim}>
      <div className={gaya.grupIsian}>
        <label className={gaya.labelIsian} htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          className={gayaKomponen.inputTeks}
          type="email"
          placeholder="nama@contoh.com"
          autoComplete="email"
        />
      </div>

      <div className={gaya.grupIsian}>
        <label className={gaya.labelIsian} htmlFor="sandi">
          Kata sandi{daftar ? " (minimal 8 karakter)" : ""}
        </label>
        <div className={gaya.barisSandi}>
          <input
            id="sandi"
            name="sandi"
            className={gayaKomponen.inputTeks}
            type={lihatSandi ? "text" : "password"}
            placeholder="Minimal 8 karakter"
            autoComplete={daftar ? "new-password" : "current-password"}
          />
          <button
            type="button"
            className={gaya.tombolLihatSandi}
            aria-pressed={lihatSandi}
            onClick={() => setLihatSandi((lama) => !lama)}
          >
            {lihatSandi ? "Tutup" : "Lihat"}
          </button>
        </div>
      </div>

      {daftar ? (
        <div className={gaya.tumpukCentang}>
          <div className={gaya.barisCentang}>
            <input
              id="setuju"
              name="setuju"
              className={gayaKomponen.kotakCentangAsli}
              type="checkbox"
            />
            <span>
              <label htmlFor="setuju">Saya sudah membaca </label>
              <Link href="/privasi" target="_blank" className={gaya.tautanDalamTeks}>
                pemberitahuan privasi
              </Link>
            </span>
          </div>
          {/* Syarat kuota gratis Gemini (C3.2) */}
          <label className={gaya.barisCentang} htmlFor="umur">
            <input
              id="umur"
              name="umur"
              className={gayaKomponen.kotakCentangAsli}
              type="checkbox"
            />
            <span>Saya berumur 18 tahun ke atas</span>
          </label>
        </div>
      ) : null}

      {pesan ? (
        <p className={gayaKomponen.pesanGalat} role="alert">
          {pesan}
        </p>
      ) : null}

      <button
        type="submit"
        className={`${gayaKomponen.tombolUtama} ${gayaKomponen.penuh}`}
        disabled={memproses}
      >
        {memproses ? "Memproses..." : daftar ? "Daftar" : "Masuk"}
      </button>
    </form>
  );
}
