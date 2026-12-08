import { FormulirProfil } from "@/komponen/formulir-profil";
import gaya from "@/komponen/tampilan.module.css";
import { Profil } from "@/lib/kontrak";
import { buatKlienServer } from "@/lib/supabase/server";

// Profil awal setelah daftar atau kalau profil belum diisi (PRD C3.3).
export default async function HalamanProfilAwal() {
  const supabase = await buatKlienServer();
  const { data, error } = await supabase
    .from("profil")
    .select("alat, alat_lain, pantangan, pantangan_lain, bahan_dasar")
    .maybeSingle();

  // Formulir kosong bisa menimpa pantangan yang sudah tersimpan, jadi jangan ditampilkan kalau gagal membaca
  if (error) {
    console.error("Gagal membaca profil:", error.code);
    return (
      <main className={`${gaya.halaman} ${gaya.halamanTanpaNav}`}>
        <div className={gaya.kartuGalat} role="alert">
          <p className={gaya.pesanGalat}>Profil tidak bisa dibaca. Coba lagi sebentar lagi.</p>
        </div>
      </main>
    );
  }

  const cek = data ? Profil.safeParse(data) : null;
  const profilAwal = cek?.success ? cek.data : null;

  return (
    <main className={`${gaya.halaman} ${gaya.halamanTanpaNav}`}>
      <header className={gaya.kepalaAtas}>
        <h1 className={gaya.judulHalaman}>Profil dapur</h1>
      </header>
      <p className={gaya.pengantarHalaman}>
        Pilih alat masak, pantangan, dan bahan dasar yang kamu punya supaya resep yang keluar
        sesuai dapurmu.
      </p>
      <FormulirProfil profilAwal={profilAwal} mode="awal" />
    </main>
  );
}
