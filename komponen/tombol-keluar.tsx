"use client";

import { useState } from "react";
import { useSesiRacik } from "../lib/klien/sesi-racik";
import { buatKlienBrowser } from "../lib/supabase/browser";
import { IkonPanahKanan } from "./ikon";
import gaya from "./tampilan.module.css";

export function TombolKeluar() {
  const { resetSesi } = useSesiRacik();
  const [keluar, setKeluar] = useState(false);

  async function klik() {
    setKeluar(true);
    const { auth } = buatKlienBrowser();
    await auth.signOut();
    // Hapus data sesi racik di tab ini supaya pengguna berikutnya tidak melihat sisa sesi.
    resetSesi();
    // Muat halaman penuh setelah keluar supaya cookie sesi dan cache server bersih.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.assign("/masuk");
  }

  return (
    <button
      type="button"
      className={gaya.barisAkun}
      onClick={klik}
      disabled={keluar}
    >
      <span>{keluar ? "Sedang keluar..." : "Keluar"}</span>
      <IkonPanahKanan className={gaya.ikonTombol} />
    </button>
  );
}
