"use client";

import { useState } from "react";
import { hapusSesiDariStorage } from "@/lib/klien/sesi-racik";
import { buatKlienBrowser } from "@/lib/supabase/browser";

export function TombolKeluar() {
  const [gagal, setGagal] = useState(false);

  async function keluar() {
    // "local": hanya perangkat ini yang keluar, HP lain tetap masuk
    const { error } = await buatKlienBrowser().auth.signOut({ scope: "local" });
    if (error) return setGagal(true);
    // Bahan dan resep pengguna ini tidak boleh terlihat pengguna berikutnya di tab yang sama
    hapusSesiDariStorage(sessionStorage);
    // Muat ulang penuh supaya data di memori hilang; proxy.ts lalu mengarahkan ke /masuk
    location.reload();
  }

  return (
    <>
      <button type="button" onClick={keluar}>
        Keluar
      </button>
      <span role="alert">{gagal && " Gagal keluar. Cek koneksimu, lalu coba lagi."}</span>
    </>
  );
}
