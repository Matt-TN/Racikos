"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { pesanAkun } from "@/lib/klien/pesan-akun";
import { buatKlienBrowser } from "@/lib/supabase/browser";

export function FormulirAkun({ daftar }: { daftar: boolean }) {
  const [pesan, setPesan] = useState("");
  const [memproses, setMemproses] = useState(false);

  async function kirim(acara: FormEvent<HTMLFormElement>) {
    acara.preventDefault();
    const isi = new FormData(acara.currentTarget);
    const email = String(isi.get("email")).trim();
    const password = String(isi.get("sandi"));

    if (!email || !password) return setPesan("Isi email dan kata sandi dulu.");
    if (daftar && password.length < 8) return setPesan(pesanAkun({ code: "weak_password" }));
    if (daftar && !isi.get("setuju")) return setPesan("Baca dan centang pemberitahuan privasi dulu.");
    if (daftar && !isi.get("umur")) return setPesan("Racikos hanya untuk umur 18 tahun ke atas. Centang konfirmasi umur dulu.");

    setPesan("");
    setMemproses(true);
    const { auth } = buatKlienBrowser();
    const { data, error } = daftar
      ? await auth.signUp({ email, password, options: { data: { setuju_privasi_pada: new Date().toISOString() } } })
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
    <form method="post" noValidate onSubmit={kirim}>
      <p>
        <label htmlFor="email">Email</label>
        <br />
        <input id="email" name="email" type="email" autoComplete="email" />
      </p>
      <p>
        <label htmlFor="sandi">Kata sandi{daftar && " (minimal 8 karakter)"}</label>
        <br />
        <input
          id="sandi"
          name="sandi"
          type="password"
          autoComplete={daftar ? "new-password" : "current-password"}
        />
      </p>
      {daftar && (
        <>
          <p>
            <input id="setuju" name="setuju" type="checkbox" />{" "}
            <label htmlFor="setuju">Saya sudah membaca pemberitahuan privasi</label>{" "}
            <Link href="/privasi" target="_blank">
              Baca pemberitahuan privasi
            </Link>
          </p>
          {/* Syarat kuota gratis Gemini (C3.2) */}
          <p>
            <input id="umur" name="umur" type="checkbox" />{" "}
            <label htmlFor="umur">Saya berumur 18 tahun ke atas</label>
          </p>
        </>
      )}
      <p role="alert">{pesan}</p>
      <button type="submit" disabled={memproses}>
        {memproses ? "Memproses..." : daftar ? "Daftar" : "Masuk"}
      </button>
    </form>
  );
}
